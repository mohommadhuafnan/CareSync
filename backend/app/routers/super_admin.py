import uuid
from typing import List, Optional
from fastapi import APIRouter, HTTPException, Depends, Query
from app.database import get_db
from app.auth import require_roles
from app.models.schemas import (
    SuperStatsResponse,
    HospitalSummary,
    HospitalCreate,
    HospitalUpdate,
    SuperUserUpdate,
    UserResponse
)

router = APIRouter(prefix="/super", tags=["Super Admin"])

@router.get("/stats", response_model=SuperStatsResponse)
def get_super_stats(current_user: dict = Depends(require_roles("super_admin"))):
    with get_db() as conn:
        cursor = conn.cursor()
        
        cursor.execute("SELECT COUNT(*) as c FROM hospitals")
        total_hospitals = cursor.fetchone()["c"]

        cursor.execute("SELECT COUNT(*) as c FROM doctors WHERE active = 1")
        total_doctors = cursor.fetchone()["c"]

        cursor.execute("SELECT COUNT(*) as c FROM users WHERE role = 'patient'")
        total_patients = cursor.fetchone()["c"]

        cursor.execute("SELECT COUNT(*) as c FROM appointments WHERE status != 'cancelled'")
        total_appointments = cursor.fetchone()["c"]

        cursor.execute("SELECT COALESCE(SUM(fee), 0) as s FROM appointments WHERE status != 'cancelled'")
        revenue_lkr = float(cursor.fetchone()["s"])

        return SuperStatsResponse(
            total_hospitals=total_hospitals,
            total_doctors=total_doctors,
            total_patients=total_patients,
            total_appointments=total_appointments,
            revenue_lkr=revenue_lkr
        )

@router.get("/hospitals", response_model=List[HospitalSummary])
def get_all_hospitals(current_user: dict = Depends(require_roles("super_admin"))):
    with get_db() as conn:
        cursor = conn.cursor()
        cursor.execute("SELECT id, name, city, address, phone FROM hospitals ORDER BY name ASC")
        return [HospitalSummary(**dict(r)) for r in cursor.fetchall()]

@router.post("/hospitals", response_model=HospitalSummary)
def create_hospital(req: HospitalCreate, current_user: dict = Depends(require_roles("super_admin"))):
    with get_db() as conn:
        cursor = conn.cursor()
        hid = f"hosp-{uuid.uuid4().hex[:8]}"
        cursor.execute(
            "INSERT INTO hospitals (id, name, city, address, phone) VALUES (?, ?, ?, ?, ?)",
            (hid, req.name, req.city, req.address, req.phone)
        )
        return HospitalSummary(id=hid, name=req.name, city=req.city, address=req.address, phone=req.phone)

@router.patch("/hospitals/{id}", response_model=HospitalSummary)
def update_hospital(id: str, req: HospitalUpdate, current_user: dict = Depends(require_roles("super_admin"))):
    with get_db() as conn:
        cursor = conn.cursor()
        cursor.execute("SELECT * FROM hospitals WHERE id = ?", (id,))
        hosp = cursor.fetchone()
        if not hosp:
            raise HTTPException(status_code=404, detail="Hospital not found")

        updates = []
        params = []
        if req.name is not None:
            updates.append("name = ?")
            params.append(req.name)
        if req.city is not None:
            updates.append("city = ?")
            params.append(req.city)
        if req.address is not None:
            updates.append("address = ?")
            params.append(req.address)
        if req.phone is not None:
            updates.append("phone = ?")
            params.append(req.phone)

        if updates:
            params.append(id)
            cursor.execute(f"UPDATE hospitals SET {', '.join(updates)} WHERE id = ?", params)

        cursor.execute("SELECT * FROM hospitals WHERE id = ?", (id,))
        return HospitalSummary(**dict(cursor.fetchone()))

@router.get("/users", response_model=List[UserResponse])
def get_all_users(current_user: dict = Depends(require_roles("super_admin"))):
    with get_db() as conn:
        cursor = conn.cursor()
        cursor.execute("SELECT id, name, email, role, hospital_id, doctor_id, phone, disabled FROM users ORDER BY created_at DESC")
        rows = cursor.fetchall()
        return [UserResponse(**dict(r)) for r in rows]

@router.patch("/users/{id}", response_model=UserResponse)
def update_user_status_or_role(id: str, req: SuperUserUpdate, current_user: dict = Depends(require_roles("super_admin"))):
    with get_db() as conn:
        cursor = conn.cursor()
        cursor.execute("SELECT * FROM users WHERE id = ?", (id,))
        user = cursor.fetchone()
        if not user:
            raise HTTPException(status_code=404, detail="User not found")

        updates = []
        params = []
        if req.role is not None:
            updates.append("role = ?")
            params.append(req.role)
        if req.disabled is not None:
            updates.append("disabled = ?")
            params.append(1 if req.disabled else 0)

        if updates:
            params.append(id)
            cursor.execute(f"UPDATE users SET {', '.join(updates)} WHERE id = ?", params)

        cursor.execute("SELECT * FROM users WHERE id = ?", (id,))
        return UserResponse(**dict(cursor.fetchone()))

@router.get("/audit-logs")
def get_audit_logs(
    actor: Optional[str] = Query(None),
    action: Optional[str] = Query(None),
    from_date: Optional[str] = Query(None, alias="from"),
    to_date: Optional[str] = Query(None, alias="to"),
    current_user: dict = Depends(require_roles("super_admin"))
):
    with get_db() as conn:
        cursor = conn.cursor()
        query = "SELECT * FROM audit_logs WHERE 1=1"
        params = []
        if actor:
            query += " AND LOWER(actor) LIKE ?"
            params.append(f"%{actor.lower()}%")
        if action:
            query += " AND action = ?"
            params.append(action)
        if from_date:
            query += " AND timestamp >= ?"
            params.append(from_date)
        if to_date:
            query += " AND timestamp <= ?"
            params.append(to_date)
        query += " ORDER BY timestamp DESC LIMIT 100"

        cursor.execute(query, params)
        return [dict(r) for r in cursor.fetchall()]

@router.get("/agent-runs")
def get_agent_runs(current_user: dict = Depends(require_roles("super_admin"))):
    with get_db() as conn:
        cursor = conn.cursor()
        cursor.execute("SELECT * FROM agent_runs ORDER BY created_at DESC LIMIT 100")
        return [dict(r) for r in cursor.fetchall()]
