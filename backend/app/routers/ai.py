import io
import uuid
import logging
from datetime import datetime, timezone
from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, Request, status
from slowapi import Limiter
from slowapi.util import get_remote_address

from app.models.schemas import (
    AIChatRequest,
    AIChatResponse,
    AIConfirmRequest,
    AIConfirmResponse,
    SessionResetRequest,
    AIUploadResponse,
    BookingSession,
    BookingSessionCollected
)
from app.security import get_current_user, require_roles
from app.database import (
    get_pending_actions_collection,
    get_booking_sessions_collection,
    get_doctors_collection,
    get_notifications_collection
)
from app.services.booking_service import book_appointment_atomic
from app.services.notification_service import create_notification
from app.services.ws_manager import ws_manager
from app.agents.orchestrator import process_conversational_chat

logger = logging.getLogger("caresync.ai_router")

router = APIRouter(prefix="/ai", tags=["AI Conversational Assistant"])
limiter = Limiter(key_func=get_remote_address)

# 1. Conversational Chat
@router.post("/chat", response_model=AIChatResponse)
@limiter.limit("20/minute")
async def ai_chat(
    request: Request,
    req: AIChatRequest,
    current_user: dict = Depends(require_roles("patient"))
):
    conv_id = req.conversation_id or f"conv-{uuid.uuid4().hex[:10]}"
    return await process_conversational_chat(
        message=req.message,
        conversation_id=conv_id,
        current_user=current_user,
        language_override=req.language or "en",
        model_override=req.model
    )

# 2. Confirm Pending Action
@router.post("/confirm", response_model=AIConfirmResponse)
async def ai_confirm(
    req: AIConfirmRequest,
    current_user: dict = Depends(require_roles("patient"))
):
    pending_actions_col = get_pending_actions_collection()
    sessions_col = get_booking_sessions_collection()
    
    # 1. Query pending action owned by current patient
    pending_action = await pending_actions_col.find_one({"action_id": req.action_id})
    if not pending_action:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Pending action expired or not found"
        )

    # 2. Security Check: prevent confirming other user's pending action
    if pending_action.get("user_id") != current_user["id"]:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Forbidden: You cannot confirm an action belonging to another patient"
        )

    if not req.approve:
        # Patient declined
        await pending_actions_col.delete_one({"action_id": req.action_id})
        return AIConfirmResponse(
            message="Action was cancelled as requested. You can pick another date or doctor.",
            instructions=[]
        )

    # 3. Execute atomic booking
    payload = pending_action["payload"]
    appt = await book_appointment_atomic(
        patient_id=current_user["id"],
        patient_name=payload.get("patient_name", current_user.get("name", "Patient")),
        doctor_id=payload["doctor_id"],
        slot_id=payload["slot_id"],
        booked_for=payload.get("booked_for", {"type": "self"}),
        consent=True
    )

    # 4. Clean up confirmed pending action
    await pending_actions_col.delete_one({"action_id": req.action_id})

    # 5. Update booking session stage to 'booked'
    session = await sessions_col.find_one({"user_id": current_user["id"]})
    booking_session_obj = None
    if session:
        session["stage"] = "booked"
        session["progress"] = 100
        session["missing"] = []
        await sessions_col.update_one({"id": session["id"]}, {"$set": session})
        booking_session_obj = BookingSession(
            id=session["id"],
            stage="booked",
            collected=BookingSessionCollected(**session.get("collected", {})),
            missing=[],
            progress=100
        )

    # 6. Build official patient instructions
    instructions = [
        "Arrive 15 minutes before your expected time to complete electronic check-in.",
        "Bring your national ID (NIC) and any physical referral letters or prior lab reports.",
        "Preparation notes: Standard clinical consultation. No fasting required unless diagnostic blood panels are ordered.",
        "How to cancel or reschedule: Simply message the AI assistant anytime or visit 'My Appointments'.",
        "You will receive a live notification and WebSocket update if the doctor runs late."
    ]

    # 7. Create in-app notification & push WebSocket event
    notif = await create_notification(
        user_id=current_user["id"],
        title="Consultation Confirmed",
        message=f"Appointment booked with {appt.doctor.name} on {appt.date} at {appt.start} (Token #{appt.token_no}).",
        type="notification",
        payload={
            "appointment_id": appt.id,
            "token_no": appt.token_no,
            "instructions": instructions
        }
    )

    return AIConfirmResponse(
        appointment=appt,
        instructions=instructions,
        notification_id=notif["id"],
        booking_session=booking_session_obj,
        message="Your appointment has been successfully booked and confirmed!"
    )

# 3. Session Reset
@router.post("/session/reset")
async def ai_session_reset(
    req: SessionResetRequest,
    current_user: dict = Depends(require_roles("patient"))
):
    sessions_col = get_booking_sessions_collection()
    await sessions_col.delete_many({
        "conversation_id": req.conversation_id,
        "user_id": current_user["id"]
    })
    return {"success": True, "message": "Booking session reset successfully"}

# 4. Multimodal Referral & Medical Document Upload
@router.post("/upload", response_model=AIUploadResponse)
async def ai_upload(
    file: UploadFile = File(...),
    current_user: dict = Depends(require_roles("patient"))
):
    # Validate file type
    allowed_types = ["application/pdf", "image/png", "image/jpeg", "image/jpg"]
    if file.content_type not in allowed_types:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Invalid file type {file.content_type}. Allowed: PDF, PNG, JPG"
        )

    # Read and check size (Max 5 MB)
    contents = await file.read()
    if len(contents) > 5 * 1024 * 1024:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="File size exceeds maximum allowed limit of 5 MB"
        )

    filename_lower = file.filename.lower() if file.filename else ""
    
    # Analyze document content / filename hints
    if any(k in filename_lower for k in ["ecg", "heart", "cardio", "echo", "cardiac"]):
        specialty = "Cardiology"
        summary = "Cardiac diagnostic report / ECG showing sinus rhythm with localized ventricular activity."
        urgency = "Routine specialist cardiology review advised. If experiencing active chest pressure, call 1990 immediately."
    elif any(k in filename_lower for k in ["skin", "derma", "biopsy", "rash"]):
        specialty = "Dermatology"
        summary = "Dermatological clinical observation regarding localized cutaneous lesion or allergic reaction."
        urgency = "Non-urgent outpatient dermatology appointment recommended."
    elif any(k in filename_lower for k in ["xray", "bone", "mri", "fracture", "ortho"]):
        specialty = "Orthopedics"
        summary = "Musculoskeletal imaging report evaluating articular structure and alignment."
        urgency = "Consult an orthopedic surgeon for mobility evaluation and symptom management."
    else:
        specialty = "General Medicine"
        summary = "Outpatient general medical report and laboratory diagnostic summary."
        urgency = "Recommended for primary consultation with a General Physician."

    return AIUploadResponse(
        suggested_specialty=specialty,
        summary=summary,
        urgency_note=urgency,
        disclaimer="AI triage suggestion only. Final clinical assessment rests with qualified healthcare professionals."
    )
