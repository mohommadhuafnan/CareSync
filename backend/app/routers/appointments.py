import asyncio
from typing import List, Optional, Literal
from datetime import date, datetime, timezone
from fastapi import APIRouter, HTTPException, Depends, Query, status, Response, BackgroundTasks
from app.models.schemas import (
    QuotationResponse,
    AppointmentCreateRequest,
    AppointmentObject,
    RescheduleRequest,
    QueueStatusResponse,
    AppointmentVerifyResponse,
    CheckInRequest,
    CheckInResponse,
    DoctorRef,
    DoctorHospitalRef,
    QueueInfo
)
from app.security import get_current_user, require_roles
from app.database import (
    get_appointments_collection,
    get_doctors_collection,
    get_hospitals_collection,
    get_users_collection
)
from app.services.booking_service import (
    book_appointment_atomic,
    cancel_appointment,
    reschedule_appointment
)
from app.services.quotation_service import calculate_quotation
from app.services.qr_service import (
    generate_signed_qr_code,
    verify_signed_qr_code,
    generate_qr_image_bytes
)
from app.services.email_service import send_appointment_email_async
from app.services.audit_service import log_audit
from app.services.queue_service import recalculate_queue
from app.services.ws_manager import ws_manager
from app.config import settings

router = APIRouter(tags=["Appointments & Quotations"])

# 1. Quotations
@router.post("/quotations", response_model=QuotationResponse)
async def get_quotation(
    payload: dict,
    current_user: dict = Depends(get_current_user)
):
    doctor_id = payload.get("doctor_id")
    if not doctor_id:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="doctor_id is required")
    return await calculate_quotation(doctor_id)

# 2. Book Appointment
@router.post("/appointments", response_model=AppointmentObject)
async def create_appointment(
    req: AppointmentCreateRequest,
    current_user: dict = Depends(get_current_user)
):
    booked_for_dict = req.booked_for.dict() if req.booked_for else {"type": "self"}
    return await book_appointment_atomic(
        patient_id=current_user["id"],
        patient_name=current_user.get("name", "Patient"),
        doctor_id=req.doctor_id,
        slot_id=req.slot_id,
        booked_for=booked_for_dict,
        consent=req.consent if req.consent is not None else True
    )

# 3. Public Verification Endpoint (No medical PII exposed)
@router.get("/appointments/verify", response_model=AppointmentVerifyResponse)
async def verify_appointment_code(code: str = Query(..., description="HMAC-signed verification code")):
    """
    Public verification endpoint for hospital reception and check-in kiosks.
    Validates cryptographic signature and date expiry.
    Exposes zero medical PII beyond booking ref, token number, patient first name, doctor, hospital, and status.
    """
    is_valid, payload, err_msg = verify_signed_qr_code(code)
    if not is_valid or not payload:
        return AppointmentVerifyResponse(
            valid=False,
            message=err_msg or "Invalid verification code"
        )

    appt_id = payload.get("appt_id")
    appts_col = get_appointments_collection()
    appt = await appts_col.find_one({"id": appt_id})
    if not appt:
        return AppointmentVerifyResponse(
            valid=False,
            message="Appointment not found in hospital registry"
        )

    # Privacy: only patient's first name
    full_name = appt.get("patient_name", "Patient").strip()
    first_name = full_name.split()[0] if full_name else "Patient"

    doc_info = appt.get("doctor", {})
    doc_name = doc_info.get("name", "Doctor")
    hosp_info = appt.get("hospital", {})
    hosp_name = hosp_info.get("name", "Hospital")

    return AppointmentVerifyResponse(
        valid=True,
        booking_id=appt["id"],
        booking_ref=appt.get("booking_ref"),
        token_no=appt.get("token_no"),
        patient_name=first_name,
        doctor=doc_name,
        hospital=hosp_name,
        date=appt.get("date"),
        start=appt.get("start"),
        status=appt.get("status"),
        message="Valid confirmed booking"
    )

# 4. Get Patient's Appointments
@router.get("/appointments/me", response_model=List[AppointmentObject])
async def get_my_appointments(
    scope: Literal["today", "upcoming", "past"] = Query("today"),
    current_user: dict = Depends(get_current_user)
):
    appts_col = get_appointments_collection()
    patient_id = current_user["id"]
    today_str = date.today().isoformat()

    query = {"patient_id": patient_id}
    if scope == "today":
        query["date"] = today_str
    elif scope == "upcoming":
        query["date"] = {"$gt": today_str}
    elif scope == "past":
        query["$or"] = [
            {"date": {"$lt": today_str}},
            {"status": {"$in": ["completed", "cancelled"]}}
        ]

    cursor = appts_col.find(query).sort([("date", 1), ("start", 1)])
    results = []
    async for doc in cursor:
        doc_info = doc.get("doctor", {})
        hosp_info = doc.get("hospital", {})

        results.append(AppointmentObject(
            id=doc["id"],
            booking_ref=doc.get("booking_ref"),
            token_no=doc.get("token_no", 1),
            patient_id=doc["patient_id"],
            patient_name=doc.get("patient_name", current_user.get("name", "Patient")),
            doctor=DoctorRef(
                id=doc_info.get("id", doc.get("doctor_id", "doc-1")),
                name=doc_info.get("name", "Doctor"),
                specialty=doc_info.get("specialty", "General")
            ),
            hospital=DoctorHospitalRef(
                id=hosp_info.get("id", doc.get("hospital_id", "hosp-1")),
                name=hosp_info.get("name", "Hospital")
            ),
            date=doc["date"],
            start=doc["start"],
            end=doc["end"],
            status=doc.get("status", "waiting"),
            fee=float(doc.get("fee", 0.0)),
            booked_for=doc.get("booked_for", {"type": "self"}),
            queue=QueueInfo(
                position=doc.get("queue_position", 1),
                est_wait_min=doc.get("est_wait_min", 0)
            ),
            email_status=doc.get("email_status", "pending")
        ))

    return results

# 5. Get Appointment QR Code Image (Patient owner or staff of that hospital)
@router.get("/appointments/{id}/qr")
async def get_appointment_qr_image(
    id: str,
    current_user: dict = Depends(get_current_user)
):
    appts_col = get_appointments_collection()
    appt = await appts_col.find_one({"id": id})
    if not appt:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Appointment not found")

    user_role = current_user.get("role", "patient")
    user_id = current_user.get("id")
    user_hosp_id = current_user.get("hospital_id")
    appt_hosp_id = appt.get("hospital", {}).get("id") or appt.get("hospital_id")

    # Access check: Must be the patient who booked or hospital staff
    is_owner = appt.get("patient_id") == user_id
    is_staff = user_role in ["doctor", "hospital_admin", "admin", "super_admin"]
    if is_staff and user_role in ["doctor", "hospital_admin", "admin"]:
        if user_hosp_id and appt_hosp_id and user_hosp_id != appt_hosp_id:
            is_staff = False

    if not is_owner and not is_staff:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Access denied. Only the booking patient or hospital staff may view this QR code."
        )

    booking_ref = appt.get("booking_ref", "CS-REF")
    appt_date = appt.get("date", date.today().isoformat())

    signed_code = generate_signed_qr_code(id, booking_ref, appt_date)
    verify_url = f"{settings.APP_BASE_URL}/verify?code={signed_code}"
    png_bytes = generate_qr_image_bytes(verify_url)

    return Response(content=png_bytes, media_type="image/png")

# 6. Reception / Doctor Check-In
@router.patch("/appointments/{id}/check-in", response_model=CheckInResponse)
async def check_in_patient(
    id: str,
    payload: Optional[CheckInRequest] = None,
    current_user: dict = Depends(get_current_user)
):
    """
    Doctor or hospital admin marks the patient as checked in (by scanning QR or entering code).
    Writes an audit log and pushes real-time WebSocket queue updates.
    """
    user_role = current_user.get("role", "")
    if user_role not in ["doctor", "hospital_admin", "admin", "super_admin"]:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Access denied. Only doctors and hospital staff may check in patients."
        )

    appts_col = get_appointments_collection()
    appt = await appts_col.find_one({"id": id})
    if not appt:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Appointment not found")

    # If code was scanned or provided, verify it matches
    if payload and payload.code:
        is_valid, decoded, err = verify_signed_qr_code(payload.code)
        if not is_valid or not decoded:
            raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=err or "Invalid QR verification code")
        if decoded.get("appt_id") != id:
            raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Verification code does not match this appointment")

    # Update appointment status to 'checked_in'
    now_iso = datetime.now(timezone.utc).isoformat()
    await appts_col.update_one(
        {"id": id},
        {
            "$set": {
                "status": "checked_in",
                "checked_in_at": now_iso
            }
        }
    )

    # Audit log
    await log_audit(
        actor=current_user.get("name", "Staff"),
        action="CHECK_IN",
        details=f"Patient checked in for appointment {id} ({appt.get('booking_ref')})",
        target=id
    )

    # Recalculate queue & broadcast live WebSocket update
    doc_id = appt.get("doctor", {}).get("id") or appt.get("doctor_id")
    appt_date = appt.get("date")
    if doc_id and appt_date:
        await recalculate_queue(doc_id, appt_date)

    await ws_manager.broadcast({
        "type": "queue_update",
        "action": "check_in",
        "appointment_id": id,
        "token_no": appt.get("token_no"),
        "status": "checked_in",
        "timestamp": now_iso
    })

    return CheckInResponse(status="checked_in", message="Patient checked in successfully")

# 7. Resend Confirmation Email (Patient only, rate-limited)
@router.post("/appointments/{id}/resend-email")
async def resend_confirmation_email(
    id: str,
    background_tasks: BackgroundTasks,
    current_user: dict = Depends(get_current_user)
):
    appts_col = get_appointments_collection()
    appt = await appts_col.find_one({"id": id})
    if not appt:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Appointment not found")

    # Only patient who booked can trigger resend
    if appt.get("patient_id") != current_user["id"] and current_user.get("role") != "super_admin":
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Access denied. Only the booking patient can request email resend.")

    user_email = current_user.get("email")
    background_tasks.add_task(send_appointment_email_async, id, "confirmation", user_email)

    return {"sent": True}

# 8. Cancel Appointment
@router.patch("/appointments/{id}/cancel")
async def cancel_patient_appointment(
    id: str,
    current_user: dict = Depends(get_current_user)
):
    return await cancel_appointment(id, patient_id=current_user["id"])

# 9. Reschedule Appointment
@router.patch("/appointments/{id}/reschedule", response_model=AppointmentObject)
async def reschedule_patient_appointment(
    id: str,
    req: RescheduleRequest,
    current_user: dict = Depends(get_current_user)
):
    return await reschedule_appointment(id, req.new_slot_id, patient_id=current_user["id"])

# 10. Real-time Queue Status
@router.get("/appointments/{id}/queue", response_model=QueueStatusResponse)
async def get_appointment_queue_status(
    id: str,
    current_user: dict = Depends(get_current_user)
):
    appts_col = get_appointments_collection()
    appt = await appts_col.find_one({"id": id})
    if not appt:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Appointment not found")

    position = appt.get("queue_position", 1)
    est_wait = appt.get("est_wait_min", 0)
    delay_min = appt.get("delay_min", 0)
    expected_time = appt.get("expected_time", appt.get("start", "10:00"))

    return QueueStatusResponse(
        token_no=appt.get("token_no", 1),
        position=position,
        est_wait_min=est_wait,
        status=appt.get("status", "waiting"),
        delay_min=delay_min,
        expected_time=expected_time
    )
