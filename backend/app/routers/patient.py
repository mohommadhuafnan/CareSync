import json
import uuid
from typing import List, Optional, Literal
from datetime import datetime, date, timedelta
from fastapi import APIRouter, HTTPException, Depends, Query, status
from app.database import get_db
from app.auth import get_current_user, require_roles
from app.websocket import manager
from app.models.schemas import (
    QuotationResponse,
    QuotationItem,
    AppointmentCreateRequest,
    AppointmentObject,
    DoctorRef,
    DoctorHospitalRef,
    QueueInfo,
    RescheduleRequest,
    QueueStatusResponse,
    WaitingListRequest,
    FamilyMemberCreate,
    FamilyMemberResponse,
    NotificationItem
)

router = APIRouter(tags=["Patient"])

def format_appointment_object(conn, row) -> AppointmentObject:
    cursor = conn.cursor()
    cursor.execute("SELECT id, name, specialty FROM doctors WHERE id = ?", (row["doctor_id"],))
    doc = cursor.fetchone()
    cursor.execute("SELECT id, name FROM hospitals WHERE id = ?", (row["hospital_id"],))
    hosp = cursor.fetchone()

    booked_for_dict = json.loads(row["booked_for"]) if isinstance(row["booked_for"], str) else (row["booked_for"] or {"type": "self"})

    # Calculate real-time queue position if not cancelled or completed
    position = row["queue_position"] or 1
    est_wait = row["est_wait_min"] or 0
    if row["status"] in ["waiting", "in_consultation"]:
        cursor.execute(
            """SELECT COUNT(*) as ahead FROM appointments 
            WHERE doctor_id = ? AND date = ? AND status = 'waiting' AND token_no < ?""",
            (row["doctor_id"], row["date"], row["token_no"])
        )
        ahead = cursor.fetchone()["ahead"]
        position = ahead + (1 if row["status"] == "waiting" else 0)
        est_wait = position * 15 + (row["delay_min"] or 0)

    return AppointmentObject(
        id=row["id"],
        token_no=row["token_no"],
        patient_id=row["patient_id"],
        patient_name=row["patient_name"],
        doctor=DoctorRef(
            id=doc["id"] if doc else row["doctor_id"],
            name=doc["name"] if doc else "Doctor",
            specialty=doc["specialty"] if doc else "General"
        ),
        hospital=DoctorHospitalRef(
            id=hosp["id"] if hosp else row["hospital_id"],
            name=hosp["name"] if hosp else "Hospital"
        ),
        date=row["date"],
        start=row["start"],
        end=row["end"],
        status=row["status"],
        fee=float(row["fee"]),
        booked_for=booked_for_dict,
        queue=QueueInfo(position=position, est_wait_min=est_wait)
    )

@router.post("/quotations", response_model=QuotationResponse)
def get_quotation(payload: dict, current_user: dict = Depends(get_current_user)):
    doctor_id = payload.get("doctor_id")
    if not doctor_id:
        raise HTTPException(status_code=400, detail="doctor_id is required")

    with get_db() as conn:
        cursor = conn.cursor()
        cursor.execute("SELECT id, name, fee, hospital_id FROM doctors WHERE id = ?", (doctor_id,))
        doc = cursor.fetchone()
        if not doc:
            raise HTTPException(status_code=404, detail="Doctor not found")

        doc_fee = float(doc["fee"])
        hospital_fee = 500.0
        booking_fee = 250.0
        total_known = doc_fee + hospital_fee + booking_fee

        items = [
            QuotationItem(label="Doctor Consultation Fee", amount=doc_fee, note=f"Standard consultation fee for {doc['name']}"),
            QuotationItem(label="Hospital Facility Fee", amount=hospital_fee, note="Standard outpatient registration & room charge"),
            QuotationItem(label="Platform & Booking Service Fee", amount=booking_fee, note="Digital queueing & instant SMS/WS confirmation"),
            QuotationItem(label="Medications & Lab Investigations (Est.)", amount=None, note="Variable cost depending on clinical examination & tests prescribed")
        ]

        return QuotationResponse(
            doctor_id=doctor_id,
            items=items,
            total_known=total_known,
            currency="LKR",
            disclaimer="The total estimated amount includes known booking and facility fees. Pharmacy prescriptions, imaging, and lab diagnostics are billed separately by the hospital if prescribed."
        )

@router.post("/appointments", response_model=AppointmentObject)
async def create_appointment(
    req: AppointmentCreateRequest,
    current_user: dict = Depends(require_roles("patient", "hospital_admin", "super_admin"))
):
    with get_db() as conn:
        cursor = conn.cursor()
        cursor.execute("SELECT * FROM doctors WHERE id = ?", (req.doctor_id,))
        doc = cursor.fetchone()
        if not doc:
            raise HTTPException(status_code=404, detail="Doctor not found")

        cursor.execute("SELECT * FROM slots WHERE id = ? AND doctor_id = ?", (req.slot_id, req.doctor_id))
        slot = cursor.fetchone()
        if not slot:
            raise HTTPException(status_code=404, detail="Slot not found for this doctor")
        if slot["status"] != "available":
            raise HTTPException(status_code=400, detail="Slot is not available")

        # Mark slot as booked
        cursor.execute("UPDATE slots SET status = 'booked' WHERE id = ?", (slot["id"],))

        # Get next token for this doctor on this date
        cursor.execute(
            "SELECT COALESCE(MAX(token_no), 0) + 1 as next_token FROM appointments WHERE doctor_id = ? AND date = ?",
            (req.doctor_id, slot["date"])
        )
        next_token = cursor.fetchone()["next_token"]

        appt_id = f"appt-{uuid.uuid4().hex[:8]}"
        booked_for_data = req.booked_for.model_dump() if req.booked_for else {"type": "self"}

        cursor.execute("""
            INSERT INTO appointments 
            (id, token_no, patient_id, patient_name, doctor_id, hospital_id, slot_id, date, start, end, status, fee, booked_for, queue_position, est_wait_min, delay_min)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'waiting', ?, ?, ?, ?, 0)
        """, (
            appt_id,
            next_token,
            current_user["id"],
            current_user["name"],
            req.doctor_id,
            doc["hospital_id"],
            slot["id"],
            slot["date"],
            slot["start"],
            slot["end"],
            float(doc["fee"]),
            json.dumps(booked_for_data),
            next_token,
            (next_token - 1) * 15
        ))

        # Add notification for patient
        notif_id = f"notif-{uuid.uuid4().hex[:8]}"
        cursor.execute("""
            INSERT INTO notifications (id, user_id, title, message, type, payload)
            VALUES (?, ?, ?, ?, 'notification', ?)
        """, (
            notif_id,
            current_user["id"],
            "Appointment Booked Successfully",
            f"Your appointment with {doc['name']} is confirmed for {slot['date']} at {slot['start']} (Token #{next_token}).",
            json.dumps({"appointment_id": appt_id, "doctor_id": req.doctor_id})
        ))

        cursor.execute("SELECT * FROM appointments WHERE id = ?", (appt_id,))
        new_appt = cursor.fetchone()
        appt_obj = format_appointment_object(conn, new_appt)

    # Notify via WebSocket
    await manager.send_personal_message({
        "type": "notification",
        "payload": {
            "title": "Appointment Booked",
            "appointment": appt_obj.model_dump()
        }
    }, current_user["id"])

    return appt_obj

@router.get("/appointments/me", response_model=List[AppointmentObject])
def get_my_appointments(
    scope: Optional[Literal["today", "upcoming", "past"]] = Query("today"),
    current_user: dict = Depends(get_current_user)
):
    today_str = date.today().isoformat()
    with get_db() as conn:
        cursor = conn.cursor()
        query = "SELECT * FROM appointments WHERE patient_id = ?"
        params = [current_user["id"]]

        if scope == "today":
            query += " AND date = ? AND status != 'cancelled'"
            params.append(today_str)
        elif scope == "upcoming":
            query += " AND (date > ? OR (date = ? AND status IN ('waiting', 'in_consultation'))) AND status != 'cancelled'"
            params.extend([today_str, today_str])
        elif scope == "past":
            query += " AND (date < ? OR status = 'completed' OR status = 'cancelled')"
            params.append(today_str)

        query += " ORDER BY date ASC, start ASC"
        cursor.execute(query, params)
        rows = cursor.fetchall()
        return [format_appointment_object(conn, r) for r in rows]

@router.patch("/appointments/{id}/cancel", response_model=AppointmentObject)
async def cancel_appointment(id: str, current_user: dict = Depends(get_current_user)):
    with get_db() as conn:
        cursor = conn.cursor()
        cursor.execute("SELECT * FROM appointments WHERE id = ?", (id,))
        appt = cursor.fetchone()
        if not appt:
            raise HTTPException(status_code=404, detail="Appointment not found")

        # Patient can only cancel their own, admin can cancel any
        if current_user["role"] == "patient" and appt["patient_id"] != current_user["id"]:
            raise HTTPException(status_code=403, detail="Forbidden")

        if appt["status"] == "cancelled":
            raise HTTPException(status_code=400, detail="Appointment already cancelled")

        # Free the slot
        if appt["slot_id"]:
            cursor.execute("UPDATE slots SET status = 'available' WHERE id = ?", (appt["slot_id"],))

        cursor.execute("UPDATE appointments SET status = 'cancelled' WHERE id = ?", (id,))
        
        cursor.execute("SELECT * FROM appointments WHERE id = ?", (id,))
        updated = cursor.fetchone()
        appt_obj = format_appointment_object(conn, updated)

    # Broadcast queue update
    await manager.broadcast({
        "type": "queue_update",
        "payload": {"cancelled_appointment_id": id, "doctor_id": appt["doctor_id"]}
    })

    return appt_obj

@router.patch("/appointments/{id}/reschedule", response_model=AppointmentObject)
async def reschedule_appointment(
    id: str,
    req: RescheduleRequest,
    current_user: dict = Depends(get_current_user)
):
    with get_db() as conn:
        cursor = conn.cursor()
        cursor.execute("SELECT * FROM appointments WHERE id = ?", (id,))
        appt = cursor.fetchone()
        if not appt:
            raise HTTPException(status_code=404, detail="Appointment not found")

        if current_user["role"] == "patient" and appt["patient_id"] != current_user["id"]:
            raise HTTPException(status_code=403, detail="Forbidden")

        # Check new slot
        cursor.execute("SELECT * FROM slots WHERE id = ?", (req.new_slot_id,))
        new_slot = cursor.fetchone()
        if not new_slot:
            raise HTTPException(status_code=404, detail="New slot not found")
        if new_slot["status"] != "available":
            raise HTTPException(status_code=400, detail="New slot is not available")

        # Free old slot
        if appt["slot_id"]:
            cursor.execute("UPDATE slots SET status = 'available' WHERE id = ?", (appt["slot_id"],))

        # Book new slot
        cursor.execute("UPDATE slots SET status = 'booked' WHERE id = ?", (new_slot["id"],))

        # Update appointment
        cursor.execute("""
            UPDATE appointments 
            SET slot_id = ?, date = ?, start = ?, end = ?, status = 'waiting'
            WHERE id = ?
        """, (new_slot["id"], new_slot["date"], new_slot["start"], new_slot["end"], id))

        cursor.execute("SELECT * FROM appointments WHERE id = ?", (id,))
        updated = cursor.fetchone()
        appt_obj = format_appointment_object(conn, updated)

    return appt_obj

@router.get("/appointments/{id}/queue", response_model=QueueStatusResponse)
def get_appointment_queue(id: str, current_user: dict = Depends(get_current_user)):
    with get_db() as conn:
        cursor = conn.cursor()
        cursor.execute("SELECT * FROM appointments WHERE id = ?", (id,))
        appt = cursor.fetchone()
        if not appt:
            raise HTTPException(status_code=404, detail="Appointment not found")

        cursor.execute("SELECT * FROM doctor_sessions WHERE doctor_id = ?", (appt["doctor_id"],))
        session = cursor.fetchone()
        delay_min = session["delay_minutes"] if session else 0

        # Realtime queue calculation
        if appt["status"] == "in_consultation":
            position = 0
            est_wait_min = 0
        elif appt["status"] == "waiting":
            cursor.execute(
                """SELECT COUNT(*) as ahead FROM appointments 
                WHERE doctor_id = ? AND date = ? AND status = 'waiting' AND token_no < ?""",
                (appt["doctor_id"], appt["date"], appt["token_no"])
            )
            ahead = cursor.fetchone()["ahead"]
            position = ahead + 1
            est_wait_min = position * 15 + delay_min
        else:
            position = 0
            est_wait_min = 0

        # Calculate expected time based on slot start + delay
        try:
            start_dt = datetime.strptime(f"{appt['date']} {appt['start']}", "%Y-%m-%d %H:%M")
            exp_dt = start_dt + timedelta(minutes=delay_min)
            expected_time = exp_dt.strftime("%H:%M")
        except Exception:
            expected_time = appt["start"]

        return QueueStatusResponse(
            token_no=appt["token_no"],
            position=position,
            est_wait_min=est_wait_min,
            status=appt["status"],
            delay_min=delay_min,
            expected_time=expected_time
        )

@router.post("/waiting-list")
def add_to_waiting_list(req: WaitingListRequest, current_user: dict = Depends(get_current_user)):
    with get_db() as conn:
        cursor = conn.cursor()
        cursor.execute("SELECT id FROM doctors WHERE id = ?", (req.doctor_id,))
        if not cursor.fetchone():
            raise HTTPException(status_code=404, detail="Doctor not found")

        # Get next queue position in waiting list
        cursor.execute(
            "SELECT COALESCE(MAX(position), 0) + 1 as next_pos FROM waiting_list WHERE doctor_id = ? AND date = ?",
            (req.doctor_id, req.date)
        )
        pos = cursor.fetchone()["next_pos"]
        wid = f"wait-{uuid.uuid4().hex[:8]}"

        cursor.execute(
            "INSERT INTO waiting_list (id, patient_id, doctor_id, date, position, status) VALUES (?, ?, ?, ?, ?, 'waiting')",
            (wid, current_user["id"], req.doctor_id, req.date, pos)
        )

        return {
            "id": wid,
            "doctor_id": req.doctor_id,
            "date": req.date,
            "position": pos,
            "status": "waiting",
            "message": "Successfully added to the waiting list. You will receive an immediate notification if a slot opens."
        }

@router.get("/family-members", response_model=List[FamilyMemberResponse])
def get_family_members(current_user: dict = Depends(get_current_user)):
    with get_db() as conn:
        cursor = conn.cursor()
        cursor.execute("SELECT id, name, relation, dob FROM family_members WHERE patient_id = ?", (current_user["id"],))
        rows = cursor.fetchall()
        return [FamilyMemberResponse(**dict(r)) for r in rows]

@router.post("/family-members", response_model=FamilyMemberResponse)
def create_family_member(req: FamilyMemberCreate, current_user: dict = Depends(get_current_user)):
    with get_db() as conn:
        cursor = conn.cursor()
        f_id = f"fam-{uuid.uuid4().hex[:8]}"
        cursor.execute(
            "INSERT INTO family_members (id, patient_id, name, relation, dob) VALUES (?, ?, ?, ?, ?)",
            (f_id, current_user["id"], req.name, req.relation, req.dob)
        )
        return FamilyMemberResponse(id=f_id, name=req.name, relation=req.relation, dob=req.dob)

@router.get("/notifications/me", response_model=List[NotificationItem])
def get_my_notifications(current_user: dict = Depends(get_current_user)):
    with get_db() as conn:
        cursor = conn.cursor()
        cursor.execute("SELECT * FROM notifications WHERE user_id = ? ORDER BY created_at DESC", (current_user["id"],))
        rows = cursor.fetchall()
        result = []
        for r in rows:
            p = json.loads(r["payload"]) if r["payload"] else None
            result.append(NotificationItem(
                id=r["id"],
                title=r["title"],
                message=r["message"],
                type=r["type"],
                is_read=bool(r["is_read"]),
                payload=p,
                created_at=str(r["created_at"])
            ))
        return result

@router.patch("/notifications/{id}/read")
def mark_notification_read(id: str, current_user: dict = Depends(get_current_user)):
    with get_db() as conn:
        cursor = conn.cursor()
        cursor.execute("UPDATE notifications SET is_read = 1 WHERE id = ? AND user_id = ?", (id, current_user["id"]))
        return {"id": id, "is_read": True}
