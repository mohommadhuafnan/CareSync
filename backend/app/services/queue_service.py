import logging
from datetime import datetime, date, timedelta, timezone
from typing import Dict, Any, Optional, List
from app.database import (
    get_appointments_collection,
    get_queues_collection,
    get_collection
)
from app.services.ws_manager import ws_manager
from app.services.notification_service import create_notification

logger = logging.getLogger("caresync.queue")

DEFAULT_AVG_CONSULT_MIN = 15.0

async def get_doctor_delay(doctor_id: str) -> int:
    sessions_col = get_collection("doctor_sessions")
    session = await sessions_col.find_one({"doctor_id": doctor_id})
    return session.get("delay_minutes", 0) if session else 0

async def recalculate_queue(doctor_id: str, date_str: str) -> dict:
    """
    Recomputes queue position and estimated wait time for all waiting patients:
    est_wait = (patients_ahead * avg_consult_minutes) + current_delay
    """
    appts_col = get_appointments_collection()
    queues_col = get_queues_collection()
    
    delay_minutes = await get_doctor_delay(doctor_id)
    avg_consult_minutes = DEFAULT_AVG_CONSULT_MIN
    
    # Fetch in_consultation and waiting appointments ordered by token_no ASC
    cursor = appts_col.find(
        {
            "doctor_id": doctor_id,
            "date": date_str,
            "status": {"$in": ["in_consultation", "waiting"]}
        }
    ).sort("token_no", 1)
    
    active_appts: List[dict] = []
    async for doc in cursor:
        active_appts.append(doc)
        
    in_consultation = [a for a in active_appts if a.get("status") == "in_consultation"]
    waiting = [a for a in active_appts if a.get("status") == "waiting"]
    
    current_token = in_consultation[0]["token_no"] if in_consultation else (waiting[0]["token_no"] if waiting else 0)
    in_consultation_id = in_consultation[0]["id"] if in_consultation else None
    
    # 1. Update in_consultation appointment
    now_dt = datetime.now()
    if in_consultation:
        cur_appt = in_consultation[0]
        await appts_col.update_one(
            {"id": cur_appt["id"]},
            {
                "$set": {
                    "queue_position": 1,
                    "est_wait_min": 0,
                    "delay_min": delay_minutes,
                    "expected_time": cur_appt.get("start", "Now"),
                    "queue": {"position": 1, "est_wait_min": 0}
                }
            }
        )
        
    # 2. Update all waiting appointments
    has_active_consultation = len(in_consultation) > 0
    updated_patient_events = []
    
    for idx, appt in enumerate(waiting):
        patients_ahead = idx + (1 if has_active_consultation else 0)
        est_wait = max(0, int((patients_ahead * avg_consult_minutes) + delay_minutes))
        position = patients_ahead + 1
        
        # Calculate expected appointment time
        expected_dt = now_dt + timedelta(minutes=est_wait)
        expected_time_str = expected_dt.strftime("%H:%M")
        
        await appts_col.update_one(
            {"id": appt["id"]},
            {
                "$set": {
                    "queue_position": position,
                    "est_wait_min": est_wait,
                    "delay_min": delay_minutes,
                    "expected_time": expected_time_str,
                    "queue": {"position": position, "est_wait_min": est_wait}
                }
            }
        )
        
        updated_patient_events.append({
            "user_id": appt["patient_id"],
            "appointment_id": appt["id"],
            "token_no": appt["token_no"],
            "position": position,
            "est_wait_min": est_wait,
            "expected_time": expected_time_str,
            "delay_min": delay_minutes
        })

    # 3. Update queues collection
    queue_summary = {
        "doctor_id": doctor_id,
        "date": date_str,
        "current_token": current_token,
        "in_consultation_id": in_consultation_id,
        "waiting_count": len(waiting),
        "delay_minutes": delay_minutes,
        "avg_consult_minutes": avg_consult_minutes,
        "updated_at": datetime.now(timezone.utc).isoformat()
    }
    
    await queues_col.update_one(
        {"doctor_id": doctor_id, "date": date_str},
        {"$set": queue_summary},
        upsert=True
    )
    
    # 4. Broadcast real-time WebSocket events to affected patients
    for event in updated_patient_events:
        await ws_manager.send_personal_message(
            {
                "type": "queue_update",
                "data": event
            },
            event["user_id"]
        )
        
    # 5. Broadcast general clinic queue update
    await ws_manager.broadcast(
        {
            "type": "queue_update",
            "data": queue_summary
        },
        role="hospital_admin"
    )
    
    logger.info(
        "Queue recalculated for doctor %s on %s: current_token=%s, waiting=%d, delay=%d min",
        doctor_id, date_str, current_token, len(waiting), delay_minutes
    )
    
    return queue_summary
