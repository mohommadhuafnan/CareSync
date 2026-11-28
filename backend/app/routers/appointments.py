from typing import List, Optional, Literal
from datetime import date
from fastapi import APIRouter, HTTPException, Depends, Query, status
from app.models.schemas import (
    QuotationResponse,
    AppointmentCreateRequest,
    AppointmentObject,
    RescheduleRequest,
    QueueStatusResponse,
    DoctorRef,
    DoctorHospitalRef,
    QueueInfo
)
from app.security import get_current_user
from app.database import get_appointments_collection, get_doctors_collection, get_hospitals_collection
from app.services.booking_service import (
    book_appointment_atomic,
    cancel_appointment,
    reschedule_appointment
)
from app.services.quotation_service import calculate_quotation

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

# 3. Get Patient's Appointments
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
            )
        ))

    return results

# 4. Cancel Appointment
@router.patch("/appointments/{id}/cancel")
async def cancel_patient_appointment(
    id: str,
    current_user: dict = Depends(get_current_user)
):
    return await cancel_appointment(id, patient_id=current_user["id"])

# 5. Reschedule Appointment
@router.patch("/appointments/{id}/reschedule", response_model=AppointmentObject)
async def reschedule_patient_appointment(
    id: str,
    req: RescheduleRequest,
    current_user: dict = Depends(get_current_user)
):
    return await reschedule_appointment(id, req.new_slot_id, patient_id=current_user["id"])

# 6. Real-time Queue Status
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
