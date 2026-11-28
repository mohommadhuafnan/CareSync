import json
from datetime import date, datetime, timedelta
from typing import List, Dict, Any
from fastapi import APIRouter, HTTPException, Depends
from app.database import get_db
from app.auth import get_current_user, require_roles
from app.websocket import manager
from app.models.schemas import (
    AppointmentObject,
    DoctorSessionStateRequest,
    DoctorDelayRequest,
    DoctorAvailabilityRequest,
    DoctorRescheduleRequest,
    DoctorStatsResponse,
    WeeklyStat
)
from app.routers.patient import format_appointment_object

router = APIRouter(prefix="/doctor", tags=["Doctor"])

def get_current_doctor_id(current_user: dict) -> str:
    # If the user is a doctor, they must have doctor_id
    doc_id = current_user.get("doctor_id")
    if not doc_id:
        # Fallback check if user id maps to a doctor record
        with get_db() as conn:
            cursor = conn.cursor()
            cursor.execute("SELECT id FROM doctors WHERE id = ?", (current_user["id"],))
            d = cursor.fetchone()
            if d:
                return d["id"]
        raise HTTPException(status_code=403, detail="User is not associated with any doctor profile")
    return doc_id

@router.get("/today", response_model=List[AppointmentObject])
def get_doctor_today_appointments(current_user: dict = Depends(require_roles("doctor", "hospital_admin", "super_admin"))):
    doc_id = get_current_doctor_id(current_user)
    today_str = date.today().isoformat()
    with get_db() as conn:
        cursor = conn.cursor()
        cursor.execute(
            """SELECT * FROM appointments 
            WHERE doctor_id = ? AND date = ? AND status != 'cancelled' 
            ORDER BY token_no ASC""",
            (doc_id, today_str)
        )
        rows = cursor.fetchall()
        return [format_appointment_object(conn, r) for r in rows]

@router.patch("/appointments/{id}/start", response_model=AppointmentObject)
async def start_consultation(id: str, current_user: dict = Depends(require_roles("doctor", "hospital_admin", "super_admin"))):
    doc_id = get_current_doctor_id(current_user)
    with get_db() as conn:
        cursor = conn.cursor()
        cursor.execute("SELECT * FROM appointments WHERE id = ? AND doctor_id = ?", (id, doc_id))
        appt = cursor.fetchone()
        if not appt:
            raise HTTPException(status_code=404, detail="Appointment not found")

        cursor.execute("UPDATE appointments SET status = 'in_consultation' WHERE id = ?", (id,))
        cursor.execute("SELECT * FROM appointments WHERE id = ?", (id,))
        updated = cursor.fetchone()
        appt_obj = format_appointment_object(conn, updated)

    # Broadcast queue update & personal message
    await manager.broadcast({
        "type": "queue_update",
        "payload": {
            "doctor_id": doc_id,
            "current_token": appt["token_no"],
            "status": "in_consultation",
            "appointment_id": id
        }
    })

    return appt_obj

@router.patch("/appointments/{id}/complete", response_model=AppointmentObject)
async def complete_consultation(id: str, current_user: dict = Depends(require_roles("doctor", "hospital_admin", "super_admin"))):
    doc_id = get_current_doctor_id(current_user)
    with get_db() as conn:
        cursor = conn.cursor()
        cursor.execute("SELECT * FROM appointments WHERE id = ? AND doctor_id = ?", (id, doc_id))
        appt = cursor.fetchone()
        if not appt:
            raise HTTPException(status_code=404, detail="Appointment not found")

        cursor.execute("UPDATE appointments SET status = 'completed' WHERE id = ?", (id,))
        cursor.execute("SELECT * FROM appointments WHERE id = ?", (id,))
        updated = cursor.fetchone()
        appt_obj = format_appointment_object(conn, updated)

    await manager.broadcast({
        "type": "queue_update",
        "payload": {
            "doctor_id": doc_id,
            "completed_token": appt["token_no"],
            "appointment_id": id
        }
    })

    return appt_obj

@router.patch("/session")
async def update_session_state(
    req: DoctorSessionStateRequest,
    current_user: dict = Depends(require_roles("doctor", "hospital_admin", "super_admin"))
):
    doc_id = get_current_doctor_id(current_user)
    with get_db() as conn:
        cursor = conn.cursor()
        cursor.execute(
            """INSERT INTO doctor_sessions (doctor_id, state, updated_at) 
            VALUES (?, ?, CURRENT_TIMESTAMP)
            ON CONFLICT(doctor_id) DO UPDATE SET state = ?, updated_at = CURRENT_TIMESTAMP""",
            (doc_id, req.state, req.state)
        )

    await manager.broadcast({
        "type": "queue_update",
        "payload": {"doctor_id": doc_id, "session_state": req.state}
    })

    return {"status": "ok", "session_state": req.state}

@router.post("/delay")
async def report_delay(
    req: DoctorDelayRequest,
    current_user: dict = Depends(require_roles("doctor", "hospital_admin", "super_admin"))
):
    doc_id = get_current_doctor_id(current_user)
    with get_db() as conn:
        cursor = conn.cursor()
        cursor.execute(
            """INSERT INTO doctor_sessions (doctor_id, delay_minutes, delay_reason, updated_at) 
            VALUES (?, ?, ?, CURRENT_TIMESTAMP)
            ON CONFLICT(doctor_id) DO UPDATE SET delay_minutes = ?, delay_reason = ?, updated_at = CURRENT_TIMESTAMP""",
            (doc_id, req.minutes, req.reason, req.minutes, req.reason)
        )
        # Update delay_min on active appointments
        today_str = date.today().isoformat()
        cursor.execute(
            "UPDATE appointments SET delay_min = ? WHERE doctor_id = ? AND date = ? AND status = 'waiting'",
            (req.minutes, doc_id, today_str)
        )

    # Broadcast delay event via WebSocket
    await manager.broadcast({
        "type": "delay",
        "payload": {
            "doctor_id": doc_id,
            "minutes": req.minutes,
            "reason": req.reason
        }
    })

    return {"status": "ok", "delay_minutes": req.minutes, "reason": req.reason}

@router.patch("/availability")
def update_availability(
    req: DoctorAvailabilityRequest,
    current_user: dict = Depends(require_roles("doctor", "hospital_admin", "super_admin"))
):
    doc_id = get_current_doctor_id(current_user)
    with get_db() as conn:
        cursor = conn.cursor()
        cursor.execute("UPDATE doctors SET available_today = ? WHERE id = ?", (1 if req.available else 0, doc_id))
        return {"status": "ok", "available": req.available}

@router.post("/reschedule-request")
async def request_reschedule(
    req: DoctorRescheduleRequest,
    current_user: dict = Depends(require_roles("doctor", "hospital_admin", "super_admin"))
):
    doc_id = get_current_doctor_id(current_user)
    with get_db() as conn:
        cursor = conn.cursor()
        cursor.execute("SELECT * FROM appointments WHERE id = ? AND doctor_id = ?", (req.appointment_id, doc_id))
        appt = cursor.fetchone()
        if not appt:
            raise HTTPException(status_code=404, detail="Appointment not found")

        # Notify patient
        cursor.execute("""
            INSERT INTO notifications (id, user_id, title, message, type, payload)
            VALUES (?, ?, ?, ?, 'slot_offer', ?)
        """, (
            f"notif-resched-{req.appointment_id}",
            appt["patient_id"],
            "Reschedule Requested by Doctor",
            f"Your doctor has requested to reschedule your appointment: {req.reason}. Please select an alternative slot.",
            json.dumps({"appointment_id": req.appointment_id, "reason": req.reason})
        ))

    await manager.send_personal_message({
        "type": "slot_offer",
        "payload": {
            "appointment_id": req.appointment_id,
            "reason": req.reason,
            "message": "Doctor requested reschedule"
        }
    }, appt["patient_id"])

    return {"status": "ok", "message": "Reschedule request sent to patient"}

@router.get("/stats", response_model=DoctorStatsResponse)
def get_doctor_stats(current_user: dict = Depends(require_roles("doctor", "hospital_admin", "super_admin"))):
    doc_id = get_current_doctor_id(current_user)
    today_str = date.today().isoformat()
    with get_db() as conn:
        cursor = conn.cursor()
        
        # Today counts
        cursor.execute("SELECT COUNT(*) as count FROM appointments WHERE doctor_id = ? AND date = ? AND status != 'cancelled'", (doc_id, today_str))
        today_total = cursor.fetchone()["count"]

        cursor.execute("SELECT COUNT(*) as count FROM appointments WHERE doctor_id = ? AND date = ? AND status = 'completed'", (doc_id, today_str))
        completed = cursor.fetchone()["count"]

        cursor.execute("SELECT COUNT(*) as count FROM appointments WHERE doctor_id = ? AND date = ? AND status = 'waiting'", (doc_id, today_str))
        waiting = cursor.fetchone()["count"]

        # Weekly stats (last 7 days)
        weekly = []
        days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]
        today = date.today()
        for i in range(6, -1, -1):
            d = today - timedelta(days=i)
            day_name = days[d.weekday()]
            cursor.execute(
                "SELECT COUNT(*) as count FROM appointments WHERE doctor_id = ? AND date = ? AND status != 'cancelled'",
                (doc_id, d.isoformat())
            )
            c = cursor.fetchone()["count"]
            weekly.append(WeeklyStat(day=day_name, count=c))

        return DoctorStatsResponse(
            today_total=today_total,
            completed=completed,
            waiting=waiting,
            avg_consult_min=12.5,
            weekly=weekly
        )
