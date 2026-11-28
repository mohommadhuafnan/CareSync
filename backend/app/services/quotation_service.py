from typing import Dict, Any, Optional
from fastapi import HTTPException, status
from app.database import get_doctors_collection, get_hospitals_collection
from app.models.schemas import QuotationResponse, QuotationItem

HOSPITAL_SERVICE_FEE_LKR = 1000.0
DIGITAL_BOOKING_FEE_LKR = 250.0

async def calculate_quotation(doctor_id: str) -> QuotationResponse:
    doctors_col = get_doctors_collection()
    doctor = await doctors_col.find_one({"id": doctor_id})
    if not doctor:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Doctor with ID '{doctor_id}' not found"
        )

    doc_fee = float(doctor.get("fee", 0.0))
    hosp_fee = HOSPITAL_SERVICE_FEE_LKR
    booking_fee = DIGITAL_BOOKING_FEE_LKR
    
    total_known = doc_fee + hosp_fee + booking_fee

    items = [
        QuotationItem(
            label="Doctor Consultation Fee",
            amount=doc_fee,
            note=f"Consultation fee for {doctor.get('name', 'Doctor')}"
        ),
        QuotationItem(
            label="Hospital Infrastructure & Service Fee",
            amount=hosp_fee,
            note="Hospital outpatient clinic registration & facility charges"
        ),
        QuotationItem(
            label="Digital Platform & Priority Queue Fee",
            amount=booking_fee,
            note="Live tracking, real-time SMS/WebSocket updates"
        ),
        QuotationItem(
            label="Diagnostic / Special Investigations",
            amount=None,
            note="To be confirmed at hospital"
        )
    ]

    return QuotationResponse(
        doctor_id=doctor_id,
        items=items,
        total_known=total_known,
        currency="LKR",
        disclaimer="Facility charges guaranteed. Medications and diagnostic investigations billed upon clinical evaluation at hospital."
    )
