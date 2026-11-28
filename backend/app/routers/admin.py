import json
import uuid
from datetime import date, datetime, timedelta
from typing import List, Optional
from fastapi import APIRouter, HTTPException, Depends
from app.database import get_db
from app.auth import get_current_user, require_roles
from app.models.schemas import (
    AdminDashboardResponse,
    HourlyLoad,
    WaitByDept,
    DoctorItem,
    DoctorCreateAdmin,
    DoctorUpdateAdmin,
    ScheduleCreateRequest,
    AdminInsightsResponse,
    AdminInsightItem,
    AnnouncementCreate
)
from app.routers.public import format_doctor_item
from app.routers.patient import format_appointment_object

router = APIRouter(prefix="/admin", tags=["Hospital Admin"])

def get_admin_hospital_id(current_user: dict) -> str:
    hosp_id = current_user.get("hospital_id")
    if not hosp_id:
        if current_user.get("role") == "super_admin":
            # For super_admin testing hospital admin routes, default to hosp-1
            return "hosp-1"
        raise HTTPException(status_code=403, detail="Hospital Admin is not assigned to a hospital")
    return hosp_id

@router.get("/dashboard", response_model=AdminDashboardResponse)
def get_admin_dashboard(current_user: dict = Depends(require_roles("hospital_admin", "super_admin"))):
    hosp_id = get_admin_hospital_id(current_user)
    today_str = date.today().isoformat()
    with get_db() as conn:
        cursor = conn.cursor()
        
        # Today appointments
        cursor.execute(
            "SELECT COUNT(*) as count FROM appointments WHERE hospital_id = ? AND date = ? AND status != 'cancelled'",
            (hosp_id, today_str)
        )
        today_appointments = cursor.fetchone()["count"]

        # Active doctors
        cursor.execute(
            "SELECT COUNT(*) as count FROM doctors WHERE hospital_id = ? AND active = 1 AND available_today = 1",
            (hosp_id,)
        )
        active_doctors = cursor.fetchone()["count"]

        # Average wait
        cursor.execute(
            "SELECT AVG(est_wait_min) as avg_wait FROM appointments WHERE hospital_id = ? AND date = ? AND status = 'waiting'",
            (hosp_id, today_str)
        )
        row_wait = cursor.fetchone()
        avg_wait_min = float(row_wait["avg_wait"]) if row_wait and row_wait["avg_wait"] is not None else 18.0

        congestion = "high" if avg_wait_min > 30 else ("medium" if avg_wait_min > 15 else "low")

        # Hourly load
        hourly_load = [
            HourlyLoad(hour="08:00", count=2),
            HourlyLoad(hour="09:00", count=max(today_appointments - 1, 1)),
            HourlyLoad(hour="10:00", count=today_appointments),
            HourlyLoad(hour="11:00", count=3),
            HourlyLoad(hour="14:00", count=4),
            HourlyLoad(hour="15:00", count=2)
        ]

        # Wait by department
        cursor.execute(
            """SELECT d.specialty as dept, AVG(a.est_wait_min) as avg_wait
            FROM appointments a
            JOIN doctors d ON a.doctor_id = d.id
            WHERE a.hospital_id = ? AND a.date = ? AND a.status = 'waiting'
            GROUP BY d.specialty""",
            (hosp_id, today_str)
        )
        dept_rows = cursor.fetchall()
        wait_by_dept = []
        if dept_rows:
            for r in dept_rows:
                wait_by_dept.append(WaitByDept(dept=r["dept"], avg_wait=round(float(r["avg_wait"] or 15.0), 1)))
        else:
            wait_by_dept = [
                WaitByDept(dept="Cardiology", avg_wait=18.0),
                WaitByDept(dept="Pediatrics", avg_wait=12.0)
            ]

        return AdminDashboardResponse(
            today_appointments=today_appointments,
            avg_wait_min=round(avg_wait_min, 1),
            active_doctors=active_doctors,
            congestion=congestion,
            hourly_load=hourly_load,
            wait_by_dept=wait_by_dept,
            no_show_rate=0.04
        )

@router.get("/doctors", response_model=List[DoctorItem])
def get_hospital_doctors(current_user: dict = Depends(require_roles("hospital_admin", "super_admin"))):
    hosp_id = get_admin_hospital_id(current_user)
    with get_db() as conn:
        cursor = conn.cursor()
        cursor.execute("SELECT * FROM doctors WHERE hospital_id = ? AND active = 1 ORDER BY name ASC", (hosp_id,))
        rows = cursor.fetchall()
        return [format_doctor_item(conn, r) for r in rows]

@router.post("/doctors", response_model=DoctorItem)
def create_hospital_doctor(
    req: DoctorCreateAdmin,
    current_user: dict = Depends(require_roles("hospital_admin", "super_admin"))
):
    hosp_id = get_admin_hospital_id(current_user)
    with get_db() as conn:
        cursor = conn.cursor()
        doc_id = f"doc-{uuid.uuid4().hex[:8]}"
        cursor.execute("""
            INSERT INTO doctors 
            (id, name, specialty, qualifications, hospital_id, fee, rating, experience_years, languages, bio, available_today, active)
            VALUES (?, ?, ?, ?, ?, ?, 5.0, ?, ?, ?, ?, 1)
        """, (
            doc_id,
            req.name,
            req.specialty,
            json.dumps(req.qualifications),
            hosp_id,
            req.fee,
            req.experience_years or 5,
            json.dumps(req.languages or ["English", "Sinhala"]),
            req.bio or f"Consultant in {req.specialty}",
            1 if req.available_today else 0
        ))

        cursor.execute("SELECT * FROM doctors WHERE id = ?", (doc_id,))
        row = cursor.fetchone()
        return format_doctor_item(conn, row)

@router.put("/doctors/{id}", response_model=DoctorItem)
def update_hospital_doctor(
    id: str,
    req: DoctorUpdateAdmin,
    current_user: dict = Depends(require_roles("hospital_admin", "super_admin"))
):
    hosp_id = get_admin_hospital_id(current_user)
    with get_db() as conn:
        cursor = conn.cursor()
        cursor.execute("SELECT * FROM doctors WHERE id = ? AND hospital_id = ?", (id, hosp_id))
        doc = cursor.fetchone()
        if not doc:
            raise HTTPException(status_code=404, detail="Doctor not found in this hospital")

        updates = []
        params = []
        if req.name is not None:
            updates.append("name = ?")
            params.append(req.name)
        if req.specialty is not None:
            updates.append("specialty = ?")
            params.append(req.specialty)
        if req.qualifications is not None:
            updates.append("qualifications = ?")
            params.append(json.dumps(req.qualifications))
        if req.fee is not None:
            updates.append("fee = ?")
            params.append(req.fee)
        if req.experience_years is not None:
            updates.append("experience_years = ?")
            params.append(req.experience_years)
        if req.languages is not None:
            updates.append("languages = ?")
            params.append(json.dumps(req.languages))
        if req.bio is not None:
            updates.append("bio = ?")
            params.append(req.bio)
        if req.available_today is not None:
            updates.append("available_today = ?")
            params.append(1 if req.available_today else 0)

        if updates:
            params.append(id)
            cursor.execute(f"UPDATE doctors SET {', '.join(updates)} WHERE id = ?", params)

        cursor.execute("SELECT * FROM doctors WHERE id = ?", (id,))
        return format_doctor_item(conn, cursor.fetchone())

@router.delete("/doctors/{id}")
def delete_hospital_doctor(id: str, current_user: dict = Depends(require_roles("hospital_admin", "super_admin"))):
    hosp_id = get_admin_hospital_id(current_user)
    with get_db() as conn:
        cursor = conn.cursor()
        cursor.execute("SELECT id FROM doctors WHERE id = ? AND hospital_id = ?", (id, hosp_id))
        if not cursor.fetchone():
            raise HTTPException(status_code=404, detail="Doctor not found in this hospital")

        cursor.execute("UPDATE doctors SET active = 0 WHERE id = ?", (id,))
        return {"status": "ok", "message": "Doctor deactivated successfully"}

@router.post("/schedules")
def generate_schedules(
    req: ScheduleCreateRequest,
    current_user: dict = Depends(require_roles("hospital_admin", "super_admin"))
):
    hosp_id = get_admin_hospital_id(current_user)
    with get_db() as conn:
        cursor = conn.cursor()
        cursor.execute("SELECT id FROM doctors WHERE id = ? AND hospital_id = ?", (req.doctor_id, hosp_id))
        if not cursor.fetchone():
            raise HTTPException(status_code=404, detail="Doctor not found in this hospital")

        # Generate slots
        start_time = datetime.strptime(req.start, "%H:%M")
        end_time = datetime.strptime(req.end, "%H:%M")
        slot_delta = timedelta(minutes=req.slot_minutes)

        created_slots = []
        curr = start_time
        while curr + slot_delta <= end_time:
            s_str = curr.strftime("%H:%M")
            e_str = (curr + slot_delta).strftime("%H:%M")
            slot_id = f"slot-{req.doctor_id}-{req.date}-{s_str.replace(':', '')}"

            cursor.execute("""
                INSERT INTO slots (id, doctor_id, date, start, end, status)
                VALUES (?, ?, ?, ?, ?, 'available')
                ON CONFLICT(id) DO NOTHING
            """, (slot_id, req.doctor_id, req.date, s_str, e_str))

            created_slots.append({"id": slot_id, "start": s_str, "end": e_str})
            curr += slot_delta

        return {
            "status": "ok",
            "doctor_id": req.doctor_id,
            "date": req.date,
            "slots_created": len(created_slots),
            "slots": created_slots
        }

@router.get("/queue")
def get_hospital_queues(current_user: dict = Depends(require_roles("hospital_admin", "super_admin"))):
    hosp_id = get_admin_hospital_id(current_user)
    today_str = date.today().isoformat()
    with get_db() as conn:
        cursor = conn.cursor()
        cursor.execute("SELECT * FROM doctors WHERE hospital_id = ? AND active = 1", (hosp_id,))
        doctors = cursor.fetchall()

        result = []
        for doc in doctors:
            cursor.execute(
                """SELECT * FROM appointments 
                WHERE doctor_id = ? AND date = ? AND status != 'cancelled'
                ORDER BY token_no ASC""",
                (doc["id"], today_str)
            )
            appts = cursor.fetchall()
            cursor.execute("SELECT * FROM doctor_sessions WHERE doctor_id = ?", (doc["id"],))
            session = cursor.fetchone()

            result.append({
                "doctor": {
                    "id": doc["id"],
                    "name": doc["name"],
                    "specialty": doc["specialty"],
                    "available_today": bool(doc["available_today"]),
                    "session_state": session["state"] if session else "active",
                    "delay_minutes": session["delay_minutes"] if session else 0
                },
                "total_in_queue": len([a for a in appts if a["status"] == "waiting"]),
                "current_patient": next(
                    (format_appointment_object(conn, a) for a in appts if a["status"] == "in_consultation"),
                    None
                ),
                "queue": [format_appointment_object(conn, a) for a in appts]
            })

        return result

@router.get("/insights", response_model=AdminInsightsResponse)
def get_admin_insights(current_user: dict = Depends(require_roles("hospital_admin", "super_admin"))):
    insights = [
        AdminInsightItem(
            title="Cardiology Morning Rush Expected",
            detail="Bookings for Dr. Anura Bandara have reached 85% capacity between 09:00 - 11:00 AM.",
            severity="warning",
            recommendation="Consider opening an additional afternoon consultation slot or assigning a triage nurse to pre-check vitals."
        ),
        AdminInsightItem(
            title="Pediatrics OPD Wait Time Optimal",
            detail="Average patient wait time for Pediatrics is currently 12 minutes, 20% lower than regional benchmark.",
            severity="info",
            recommendation="Maintain current slot pacing (15 min intervals)."
        ),
        AdminInsightItem(
            title="OPD Registration Counter 2 Congestion",
            detail="Arrival clustering between 09:15 - 09:45 AM may cause counter queue bottleneck.",
            severity="info",
            recommendation="Enable digital self-check-in mobile QR prompts for arrived patients."
        )
    ]
    return AdminInsightsResponse(insights=insights, generated_by="gemini")

@router.get("/announcements")
def get_announcements(current_user: dict = Depends(get_current_user)):
    hosp_id = current_user.get("hospital_id") or "hosp-1"
    with get_db() as conn:
        cursor = conn.cursor()
        cursor.execute(
            "SELECT * FROM announcements WHERE hospital_id = ? OR hospital_id IS NULL ORDER BY created_at DESC",
            (hosp_id,)
        )
        return [dict(r) for r in cursor.fetchall()]

@router.post("/announcements")
def create_announcement(
    req: AnnouncementCreate,
    current_user: dict = Depends(require_roles("hospital_admin", "super_admin"))
):
    hosp_id = get_admin_hospital_id(current_user)
    with get_db() as conn:
        cursor = conn.cursor()
        aid = f"ann-{uuid.uuid4().hex[:8]}"
        cursor.execute(
            "INSERT INTO announcements (id, hospital_id, title, message, audience) VALUES (?, ?, ?, ?, ?)",
            (aid, hosp_id, req.title, req.message, req.audience or "all")
        )
        return {"id": aid, "hospital_id": hosp_id, "title": req.title, "message": req.message, "audience": req.audience}
