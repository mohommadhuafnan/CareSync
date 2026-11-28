import logging
from datetime import date, datetime, timedelta, timezone
from typing import List, Dict, Any, Optional
from fastapi import APIRouter, HTTPException, Depends, status

from app.database import (
    get_appointments_collection,
    get_doctors_collection,
    get_hospitals_collection,
    get_collection
)
from app.models.schemas import (
    AppointmentObject,
    DoctorRef,
    DoctorHospitalRef,
    QueueInfo,
    DoctorSessionStateRequest,
    DoctorDelayRequest,
    DoctorAvailabilityRequest,
    DoctorRescheduleRequest,
    DoctorStatsResponse,
    WeeklyStat
)
from app.security import get_current_user, require_roles
from app.services.ws_manager import ws_manager
from app.services.notification_service import create_notification
from app.services.queue_service import recalculate_queue
from app.services.audit_service import log_audit
from app.agents.tools import find_alternative_slots

logger = logging.getLogger("caresync.doctor_router")

router = APIRouter(prefix="/doctor", tags=["Doctor Portal"])

def get_doctor_id(current_user: dict) -> str:
    doc_id = current_user.get("doctor_id")
    if not doc_id:
        if current_user.get("role") in ["hospital_admin", "super_admin"]:
            return "doc-1"
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="User is not linked to any doctor profile"
        )
    return doc_id

async def format_appt_object(appt: dict) -> AppointmentObject:
    doc_info = appt.get("doctor", {})
    hosp_info = appt.get("hospital", {})
    return AppointmentObject(
        id=appt["id"],
        token_no=appt.get("token_no", 1),
        patient_id=appt["patient_id"],
        patient_name=appt.get("patient_name", "Patient"),
        doctor=DoctorRef(
            id=doc_info.get("id", appt.get("doctor_id", "doc-1")),
            name=doc_info.get("name", "Doctor"),
            specialty=doc_info.get("specialty", "General")
        ),
        hospital=DoctorHospitalRef(
            id=hosp_info.get("id", appt.get("hospital_id", "hosp-1")),
            name=hosp_info.get("name", "Hospital")
        ),
        date=appt["date"],
        start=appt["start"],
        end=appt["end"],
        status=appt.get("status", "waiting"),
        fee=float(appt.get("fee", 0.0)),
        booked_for=appt.get("booked_for", {"type": "self"}),
        queue=QueueInfo(
            position=appt.get("queue_position", 1),
            est_wait_min=appt.get("est_wait_min", 0)
        )
    )

# 1. Today's appointments
@router.get("/today", response_model=List[AppointmentObject])
async def get_doctor_today_roster(
    current_user: dict = Depends(require_roles("doctor", "hospital_admin", "super_admin"))
):
    doc_id = get_doctor_id(current_user)
    today_str = date.today().isoformat()
    appts_col = get_appointments_collection()

    cursor = appts_col.find(
        {"$or": [{"doctor_id": doc_id}, {"doctor.id": doc_id}], "date": today_str, "status": {"$ne": "cancelled"}}
    ).sort("token_no", 1)

    appts = []
    async for a in cursor:
        appts.append(await format_appt_object(a))
    return appts

# 2. Start Consultation
@router.patch("/appointments/{id}/start", response_model=AppointmentObject)
@router.post("/appointments/{id}/start", response_model=AppointmentObject)
async def start_consultation(
    id: str,
    current_user: dict = Depends(require_roles("doctor", "hospital_admin", "super_admin"))
):
    doc_id = get_doctor_id(current_user)
    appts_col = get_appointments_collection()

    appt = await appts_col.find_one({"id": id})
    if not appt:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Appointment not found")

    await appts_col.update_one(
        {"id": id},
        {
            "$set": {
                "status": "in_consultation",
                "consultation_started_at": datetime.now(timezone.utc).isoformat()
            }
        }
    )

    # Recalculate queue
    await recalculate_queue(doc_id, appt["date"])

    # Notify patient
    await create_notification(
        user_id=appt["patient_id"],
        title="Consultation Started",
        message=f"The doctor is ready for you now (Token #{appt['token_no']}). Please proceed to Consultation Room.",
        type="queue_update",
        payload={"appointment_id": id, "status": "in_consultation"}
    )

    updated = await appts_col.find_one({"id": id})
    return await format_appt_object(updated)

# 3. Complete Consultation
@router.patch("/appointments/{id}/complete", response_model=AppointmentObject)
@router.post("/appointments/{id}/complete", response_model=AppointmentObject)
async def complete_consultation(
    id: str,
    current_user: dict = Depends(require_roles("doctor", "hospital_admin", "super_admin"))
):
    doc_id = get_doctor_id(current_user)
    appts_col = get_appointments_collection()

    appt = await appts_col.find_one({"id": id})
    if not appt:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Appointment not found")

    await appts_col.update_one(
        {"id": id},
        {
            "$set": {
                "status": "completed",
                "consultation_ended_at": datetime.now(timezone.utc).isoformat()
            }
        }
    )

    # Recalculate queue
    await recalculate_queue(doc_id, appt["date"])

    updated = await appts_col.find_one({"id": id})
    return await format_appt_object(updated)

# 4. Doctor Session State
@router.patch("/session")
@router.post("/session")
async def toggle_doctor_session(
    req: DoctorSessionStateRequest,
    current_user: dict = Depends(require_roles("doctor", "hospital_admin", "super_admin"))
):
    doc_id = get_doctor_id(current_user)
    sessions_col = get_collection("doctor_sessions")
    await sessions_col.update_one(
        {"doctor_id": doc_id},
        {"$set": {"state": req.state, "updated_at": datetime.now(timezone.utc).isoformat()}},
        upsert=True
    )
    return {"session_state": req.state, "doctor_id": doc_id}

# 5. Doctor Delay Notification & Queue Shift
@router.post("/delay")
async def report_doctor_delay(
    req: DoctorDelayRequest,
    current_user: dict = Depends(require_roles("doctor", "hospital_admin", "super_admin"))
):
    doc_id = get_doctor_id(current_user)
    sessions_col = get_collection("doctor_sessions")
    doctors_col = get_doctors_collection()
    appts_col = get_appointments_collection()

    doc = await doctors_col.find_one({"id": doc_id})
    doc_name = doc.get("name", "The Doctor") if doc else "The Doctor"
    today_str = date.today().isoformat()

    # Update session delay
    await sessions_col.update_one(
        {"doctor_id": doc_id},
        {
            "$set": {
                "delay_minutes": req.minutes,
                "delay_reason": req.reason,
                "updated_at": datetime.now(timezone.utc).isoformat()
            }
        },
        upsert=True
    )

    # Recalculate queue for today
    queue_summary = await recalculate_queue(doc_id, today_str)

    # Broadcast delay alert to all waiting patients of this doctor
    cursor = appts_col.find({"$or": [{"doctor_id": doc_id}, {"doctor.id": doc_id}], "date": today_str, "status": "waiting"})
    async for a in cursor:
        expected_time = a.get("expected_time", "soon")
        await create_notification(
            user_id=a["patient_id"],
            title="Clinic Delay Notice",
            message=f"{doc_name} is running {req.minutes} min late due to {req.reason}. Your revised expected time is {expected_time}.",
            type="delay",
            payload={
                "doctor_id": doc_id,
                "delay_minutes": req.minutes,
                "reason": req.reason,
                "expected_time": expected_time
            }
        )

    # Broadcast to hospital admin
    await ws_manager.broadcast({
        "type": "delay",
        "doctor_id": doc_id,
        "delay_minutes": req.minutes,
        "reason": req.reason
    }, role="hospital_admin")

    await log_audit(
        actor=current_user.get("name", doc_name),
        action="DOCTOR_DELAY",
        details=f"Reported {req.minutes} min delay: {req.reason}",
        target=doc_id
    )

    return {
        "success": True,
        "message": f"Delay of {req.minutes} min recorded",
        "delay_minutes": req.minutes,
        "reason": req.reason,
        "affected_count": len(queue_summary.get("active_patients", [])) if isinstance(queue_summary, dict) else 0
    }

# 6. Availability
@router.patch("/availability")
@router.post("/availability")
async def update_availability(
    req: DoctorAvailabilityRequest,
    current_user: dict = Depends(require_roles("doctor", "hospital_admin", "super_admin"))
):
    doc_id = get_doctor_id(current_user)
    doctors_col = get_doctors_collection()
    await doctors_col.update_one(
        {"id": doc_id},
        {"$set": {"available_today": req.available}}
    )
    return {"available": req.available, "doctor_id": doc_id}

# 7. Reschedule Request
@router.post("/reschedule-request")
async def request_patient_reschedule(
    req: DoctorRescheduleRequest,
    current_user: dict = Depends(require_roles("doctor", "hospital_admin", "super_admin"))
):
    appts_col = get_appointments_collection()
    appt = await appts_col.find_one({"id": req.appointment_id})
    if not appt:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Appointment not found")

    alt_slots = await find_alternative_slots(appt["doctor"]["id"], appt["date"])
    slot_hints = [f"{s['date']} at {s['start']}" for s in alt_slots[:2]]
    msg = f"The doctor requested to reschedule your appointment due to '{req.reason}'."
    if slot_hints:
        msg += f" Suggested alternatives: {', '.join(slot_hints)}."

    await create_notification(
        user_id=appt["patient_id"],
        title="Reschedule Requested by Doctor",
        message=msg,
        type="reschedule_request",
        payload={"appointment_id": req.appointment_id, "alternative_slots": alt_slots}
    )

    return {"success": True, "message": "Reschedule request and alternative slots sent to patient"}

# 8. Doctor KPIs & Stats
@router.get("/stats", response_model=DoctorStatsResponse)
async def get_doctor_stats(
    current_user: dict = Depends(require_roles("doctor", "hospital_admin", "super_admin"))
):
    doc_id = get_doctor_id(current_user)
    today_str = date.today().isoformat()
    appts_col = get_appointments_collection()

    doc_q = {"$or": [{"doctor_id": doc_id}, {"doctor.id": doc_id}]}
    today_total = await appts_col.count_documents({**doc_q, "date": today_str})
    completed = await appts_col.count_documents({**doc_q, "date": today_str, "status": "completed"})
    waiting = await appts_col.count_documents({**doc_q, "date": today_str, "status": "waiting"})

    weekly = [
        WeeklyStat(day="Mon", count=14),
        WeeklyStat(day="Tue", count=18),
        WeeklyStat(day="Wed", count=12),
        WeeklyStat(day="Thu", count=16),
        WeeklyStat(day="Fri", count=20),
        WeeklyStat(day="Sat", count=15),
        WeeklyStat(day="Sun", count=8)
    ]

    return DoctorStatsResponse(
        today_total=today_total,
        completed=completed,
        waiting=waiting,
        avg_consult_min=14.5,
        weekly=weekly
    )
