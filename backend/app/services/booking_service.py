import uuid
import logging
import asyncio
from datetime import datetime, timezone
from typing import Dict, Any, Optional
from pymongo import ReturnDocument
from fastapi import HTTPException, status

from app.database import (
    get_slots_collection,
    get_appointments_collection,
    get_doctors_collection,
    get_hospitals_collection,
    get_waiting_list_collection
)
from app.models.schemas import (
    AppointmentObject,
    DoctorRef,
    DoctorHospitalRef,
    QueueInfo
)
from app.services.audit_service import log_audit
from app.services.notification_service import create_notification
from app.services.queue_service import recalculate_queue, get_doctor_delay
from app.services.email_service import send_appointment_email_async

logger = logging.getLogger("caresync.booking")

async def book_appointment_atomic(
    patient_id: str,
    patient_name: str,
    doctor_id: str,
    slot_id: str,
    booked_for: Optional[Dict[str, Any]] = None,
    consent: bool = True
) -> AppointmentObject:
    slots_col = get_slots_collection()
    appts_col = get_appointments_collection()
    doctors_col = get_doctors_collection()
    hospitals_col = get_hospitals_collection()

    # 1. ATOMIC SLOT RESERVATION
    # find_one_and_update on slot {id, status: "available"} -> {status: "booked"}
    updated_slot = await slots_col.find_one_and_update(
        {"id": slot_id, "status": "available"},
        {"$set": {"status": "booked", "booked_by": patient_id, "updated_at": datetime.now(timezone.utc).isoformat()}},
        return_document=ReturnDocument.AFTER
    )

    if not updated_slot:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="The requested appointment slot is no longer available. Please select another slot."
        )

    # 2. Fetch doctor and hospital details
    doctor = await doctors_col.find_one({"id": doctor_id})
    if not doctor:
        # Revert slot if doctor not found
        await slots_col.update_one({"id": slot_id}, {"$set": {"status": "available"}})
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Doctor not found")

    hosp_id = doctor.get("hospital_id", "hosp-1")
    hospital = await hospitals_col.find_one({"id": hosp_id})
    hosp_name = hospital.get("name", "Hospital") if hospital else "Hospital"

    slot_date = updated_slot["date"]
    slot_start = updated_slot["start"]
    slot_end = updated_slot["end"]

    # 3. Assign next token number for this doctor and day
    latest_appt = await appts_col.find_one(
        {"doctor_id": doctor_id, "date": slot_date},
        sort=[("token_no", -1)]
    )
    next_token = (latest_appt.get("token_no", 0) + 1) if latest_appt else 1

    # 4. Compute initial queue position & estimated wait
    delay_minutes = await get_doctor_delay(doctor_id)
    waiting_ahead = await appts_col.count_documents({
        "doctor_id": doctor_id,
        "date": slot_date,
        "status": {"$in": ["waiting", "in_consultation"]}
    })
    
    position = waiting_ahead + 1
    est_wait = max(0, int((waiting_ahead * 15.0) + delay_minutes))

    appt_id = f"appt-{uuid.uuid4().hex[:10]}"
    now_iso = datetime.now(timezone.utc).isoformat()
    booked_for_data = booked_for or {"type": "self"}

    # Generate human-friendly, unique booking_ref e.g. CS-20261128-0007
    clean_date = slot_date.replace("-", "")
    day_count = (await appts_col.count_documents({"date": slot_date})) + 1
    booking_ref = f"CS-{clean_date}-{str(day_count).zfill(4)}"

    appointment_doc = {
        "id": appt_id,
        "booking_ref": booking_ref,
        "token_no": next_token,
        "patient_id": patient_id,
        "patient_name": patient_name,
        "doctor": {
            "id": doctor["id"],
            "name": doctor["name"],
            "specialty": doctor["specialty"]
        },
        "hospital": {
            "id": hosp_id,
            "name": hosp_name
        },
        "slot_id": slot_id,
        "date": slot_date,
        "start": slot_start,
        "end": slot_end,
        "status": "waiting",
        "fee": float(doctor.get("fee", 0.0)),
        "booked_for": booked_for_data,
        "queue": {
            "position": position,
            "est_wait_min": est_wait
        },
        "queue_position": position,
        "est_wait_min": est_wait,
        "delay_min": delay_minutes,
        "expected_time": slot_start,
        "email_status": "pending",
        "created_at": now_iso
    }

    # 5. Insert appointment
    await appts_col.insert_one(appointment_doc)

    # 6. Audit Log
    await log_audit(
        actor=patient_name,
        action="BOOK_APPOINTMENT",
        details=f"Booked appointment {appt_id} ({booking_ref}) with {doctor['name']} on {slot_date} at {slot_start} (Token #{next_token})",
        target=appt_id
    )

    # 7. Patient Notification
    await create_notification(
        user_id=patient_id,
        title="Appointment Confirmed",
        message=f"Appointment confirmed with {doctor['name']} for {slot_date} at {slot_start} (Token #{next_token}).",
        type="notification",
        payload={"appointment_id": appt_id, "doctor_id": doctor_id, "token_no": next_token, "booking_ref": booking_ref}
    )

    # 8. Recalculate queue & trigger live WebSocket updates
    await recalculate_queue(doctor_id, slot_date)

    # 9. Asynchronously trigger booking confirmation email with QR code
    try:
        asyncio.create_task(send_appointment_email_async(appt_id, "confirmation"))
    except Exception as e:
        logger.warning(f"Could not enqueue confirmation email task: {e}")

    return AppointmentObject(
        id=appt_id,
        booking_ref=booking_ref,
        token_no=next_token,
        patient_id=patient_id,
        patient_name=patient_name,
        doctor=DoctorRef(id=doctor["id"], name=doctor["name"], specialty=doctor["specialty"]),
        hospital=DoctorHospitalRef(id=hosp_id, name=hosp_name),
        date=slot_date,
        start=slot_start,
        end=slot_end,
        status="waiting",
        fee=float(doctor.get("fee", 0.0)),
        booked_for=booked_for_data,
        queue=QueueInfo(position=position, est_wait_min=est_wait),
        email_status="pending"
    )

async def cancel_appointment(appointment_id: str, patient_id: Optional[str] = None) -> dict:
    appts_col = get_appointments_collection()
    slots_col = get_slots_collection()
    waitlist_col = get_waiting_list_collection()

    filter_q = {"id": appointment_id}
    if patient_id:
        filter_q["patient_id"] = patient_id

    appt = await appts_col.find_one(filter_q)
    if not appt:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Appointment not found")

    if appt.get("status") == "cancelled":
        return {"success": True, "message": "Appointment is already cancelled"}

    # Update appointment status to cancelled
    await appts_col.update_one(
        {"id": appointment_id},
        {"$set": {"status": "cancelled", "cancelled_at": datetime.now(timezone.utc).isoformat()}}
    )

    slot_id = appt.get("slot_id")
    doctor_id = appt["doctor"]["id"] if isinstance(appt.get("doctor"), dict) else appt.get("doctor_id")
    date_str = appt.get("date")

    # Check waiting list
    first_waiting = await waitlist_col.find_one(
        {"doctor_id": doctor_id, "date": date_str, "status": "waiting"},
        sort=[("created_at", 1)]
    )

    if first_waiting:
        # Hold slot for 10 minutes and offer to waiting patient
        await waitlist_col.update_one(
            {"id": first_waiting["id"]},
            {"$set": {"status": "offered", "slot_id": slot_id, "offered_at": datetime.now(timezone.utc).isoformat()}}
        )
        await slots_col.update_one(
            {"id": slot_id},
            {"$set": {"status": "held", "held_for": first_waiting["patient_id"]}}
        )
        await create_notification(
            user_id=first_waiting["patient_id"],
            title="Slot Available!",
            message=f"A slot with your requested doctor has opened on {date_str}. Reserved for you for 10 minutes.",
            type="slot_offer",
            payload={"slot_id": slot_id, "doctor_id": doctor_id, "date": date_str}
        )
    else:
        # Release slot to available
        if slot_id:
            await slots_col.update_one(
                {"id": slot_id},
                {"$set": {"status": "available", "booked_by": None}}
            )

    # Recalculate queue
    if doctor_id and date_str:
        await recalculate_queue(doctor_id, date_str)

    # Audit log
    await log_audit(
        actor=appt.get("patient_name", "Patient"),
        action="CANCEL_APPOINTMENT",
        details=f"Cancelled appointment {appointment_id}",
        target=appointment_id
    )

    # Trigger cancellation email
    try:
        asyncio.create_task(send_appointment_email_async(appointment_id, "cancellation"))
    except Exception as e:
        logger.warning(f"Could not enqueue cancellation email task: {e}")

    return {"success": True, "message": "Appointment cancelled successfully"}

async def reschedule_appointment(appointment_id: str, new_slot_id: str, patient_id: str) -> AppointmentObject:
    appts_col = get_appointments_collection()
    slots_col = get_slots_collection()

    appt = await appts_col.find_one({"id": appointment_id, "patient_id": patient_id})
    if not appt:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Appointment not found")

    # Atomically reserve new slot
    new_slot = await slots_col.find_one_and_update(
        {"id": new_slot_id, "status": "available"},
        {"$set": {"status": "booked", "booked_by": patient_id, "updated_at": datetime.now(timezone.utc).isoformat()}},
        return_document=ReturnDocument.AFTER
    )
    if not new_slot:
        raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail="New slot is not available")

    # Release old slot
    old_slot_id = appt.get("slot_id")
    if old_slot_id:
        await slots_col.update_one({"id": old_slot_id}, {"$set": {"status": "available", "booked_by": None}})

    old_date = appt.get("date")
    new_date = new_slot["date"]
    doctor_id = new_slot["doctor_id"]

    # Update appointment record
    await appts_col.update_one(
        {"id": appointment_id},
        {
            "$set": {
                "slot_id": new_slot_id,
                "date": new_date,
                "start": new_slot["start"],
                "end": new_slot["end"],
                "status": "waiting",
                "rescheduled_at": datetime.now(timezone.utc).isoformat()
            }
        }
    )

    # Recalculate queues for old and new date
    await recalculate_queue(doctor_id, new_date)
    if old_date != new_date:
        await recalculate_queue(doctor_id, old_date)

    updated_appt = await appts_col.find_one({"id": appointment_id})
    
    # Trigger reschedule confirmation email
    try:
        asyncio.create_task(send_appointment_email_async(appointment_id, "reschedule"))
    except Exception as e:
        logger.warning(f"Could not enqueue reschedule email task: {e}")

    return AppointmentObject(
        id=updated_appt["id"],
        booking_ref=updated_appt.get("booking_ref"),
        token_no=updated_appt["token_no"],
        patient_id=updated_appt["patient_id"],
        patient_name=updated_appt["patient_name"],
        doctor=DoctorRef(id=updated_appt["doctor"]["id"], name=updated_appt["doctor"]["name"], specialty=updated_appt["doctor"]["specialty"]),
        hospital=DoctorHospitalRef(id=updated_appt["hospital"]["id"], name=updated_appt["hospital"]["name"]),
        date=updated_appt["date"],
        start=updated_appt["start"],
        end=updated_appt["end"],
        status=updated_appt["status"],
        fee=float(updated_appt.get("fee", 0.0)),
        booked_for=updated_appt.get("booked_for", {"type": "self"}),
        queue=QueueInfo(position=updated_appt.get("queue_position", 1), est_wait_min=updated_appt.get("est_wait_min", 0)),
        email_status=updated_appt.get("email_status", "pending")
    )
