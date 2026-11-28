import json
from typing import List, Optional
from datetime import date
from fastapi import APIRouter, HTTPException, Query
from app.database import get_db
from app.models.schemas import (
    HospitalSummary,
    DoctorItem,
    DoctorSummaryHospital,
    SlotItem
)

router = APIRouter(tags=["Public"])

@router.get("/hospitals", response_model=List[HospitalSummary])
def get_hospitals():
    with get_db() as conn:
        cursor = conn.cursor()
        cursor.execute("SELECT id, name, city, address, phone FROM hospitals ORDER BY name ASC")
        rows = cursor.fetchall()
        return [HospitalSummary(**dict(r)) for r in rows]

@router.get("/specialties", response_model=List[str])
def get_specialties():
    with get_db() as conn:
        cursor = conn.cursor()
        cursor.execute("SELECT DISTINCT specialty FROM doctors WHERE active = 1 ORDER BY specialty ASC")
        rows = cursor.fetchall()
        return [r["specialty"] for r in rows]

def format_doctor_item(conn, doc_row) -> DoctorItem:
    cursor = conn.cursor()
    cursor.execute("SELECT id, name, city FROM hospitals WHERE id = ?", (doc_row["hospital_id"],))
    hosp_row = cursor.fetchone()
    hospital = DoctorSummaryHospital(
        id=hosp_row["id"] if hosp_row else doc_row["hospital_id"],
        name=hosp_row["name"] if hosp_row else "Unknown Hospital",
        city=hosp_row["city"] if hosp_row else "Unknown City"
    )

    # Find next available slot
    today_str = date.today().isoformat()
    cursor.execute(
        """SELECT date, start FROM slots 
        WHERE doctor_id = ? AND date >= ? AND status = 'available' 
        ORDER BY date ASC, start ASC LIMIT 1""",
        (doc_row["id"], today_str)
    )
    next_slot_row = cursor.fetchone()
    next_slot = f"{next_slot_row['date']} {next_slot_row['start']}" if next_slot_row else None

    qualifications = json.loads(doc_row["qualifications"]) if isinstance(doc_row["qualifications"], str) else doc_row["qualifications"]
    languages = json.loads(doc_row["languages"]) if isinstance(doc_row["languages"], str) else doc_row["languages"]

    return DoctorItem(
        id=doc_row["id"],
        name=doc_row["name"],
        specialty=doc_row["specialty"],
        qualifications=qualifications,
        hospital=hospital,
        fee=float(doc_row["fee"]),
        rating=float(doc_row["rating"]),
        experience_years=int(doc_row["experience_years"]),
        languages=languages,
        bio=doc_row["bio"],
        available_today=bool(doc_row["available_today"]),
        next_slot=next_slot
    )

@router.get("/doctors", response_model=List[DoctorItem])
def get_doctors(
    specialty: Optional[str] = Query(None),
    hospital_id: Optional[str] = Query(None),
    available_today: Optional[bool] = Query(None),
    max_fee: Optional[float] = Query(None),
    q: Optional[str] = Query(None)
):
    with get_db() as conn:
        query = "SELECT * FROM doctors WHERE active = 1"
        params = []

        if specialty:
            query += " AND LOWER(specialty) = LOWER(?)"
            params.append(specialty)
        if hospital_id:
            query += " AND hospital_id = ?"
            params.append(hospital_id)
        if available_today is not None:
            query += " AND available_today = ?"
            params.append(1 if available_today else 0)
        if max_fee is not None:
            query += " AND fee <= ?"
            params.append(max_fee)
        if q:
            query += " AND (LOWER(name) LIKE ? OR LOWER(specialty) LIKE ? OR LOWER(bio) LIKE ?)"
            term = f"%{q.lower().strip()}%"
            params.extend([term, term, term])

        query += " ORDER BY rating DESC, name ASC"

        cursor = conn.cursor()
        cursor.execute(query, params)
        rows = cursor.fetchall()
        return [format_doctor_item(conn, r) for r in rows]

@router.get("/doctors/{id}", response_model=DoctorItem)
def get_doctor_by_id(id: str):
    with get_db() as conn:
        cursor = conn.cursor()
        cursor.execute("SELECT * FROM doctors WHERE id = ?", (id,))
        doc_row = cursor.fetchone()
        if not doc_row:
            raise HTTPException(status_code=404, detail="Doctor not found")
        return format_doctor_item(conn, doc_row)

@router.get("/doctors/{id}/slots", response_model=List[SlotItem])
def get_doctor_slots(id: str, date: Optional[str] = Query(None)):
    with get_db() as conn:
        cursor = conn.cursor()
        cursor.execute("SELECT id FROM doctors WHERE id = ?", (id,))
        if not cursor.fetchone():
            raise HTTPException(status_code=404, detail="Doctor not found")

        query = "SELECT id, doctor_id, date, start, end, status FROM slots WHERE doctor_id = ?"
        params = [id]
        if date:
            query += " AND date = ?"
            params.append(date)
        query += " ORDER BY date ASC, start ASC"

        cursor.execute(query, params)
        rows = cursor.fetchall()
        return [SlotItem(**dict(r)) for r in rows]
