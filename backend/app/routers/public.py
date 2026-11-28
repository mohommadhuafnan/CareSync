from typing import List, Optional
from datetime import date
from fastapi import APIRouter, HTTPException, Query, status
from app.database import (
    get_hospitals_collection,
    get_specialties_collection,
    get_doctors_collection,
    get_slots_collection
)
from app.models.schemas import (
    HospitalSummary,
    DoctorItem,
    DoctorSummaryHospital,
    SlotItem
)

router = APIRouter(tags=["Public Catalog"])

@router.get("/hospitals", response_model=List[HospitalSummary])
async def get_hospitals():
    hospitals_col = get_hospitals_collection()
    cursor = hospitals_col.find({}).sort("name", 1)
    results = []
    async for doc in cursor:
        results.append(HospitalSummary(
            id=doc["id"],
            name=doc["name"],
            city=doc["city"],
            address=doc.get("address"),
            phone=doc.get("phone")
        ))
    return results

@router.get("/specialties", response_model=List[str])
async def get_specialties():
    specs_col = get_specialties_collection()
    cursor = specs_col.find({}).sort("name", 1)
    results = []
    async for s in cursor:
        results.append(s["name"])
    return results

async def format_doctor_item(doc: dict, hospitals_cache: dict) -> DoctorItem:
    hid = doc.get("hospital_id")
    if hid in hospitals_cache:
        hosp_data = hospitals_cache[hid]
    else:
        hosp_col = get_hospitals_collection()
        hosp_doc = await hosp_col.find_one({"id": hid})
        if hosp_doc:
            hosp_data = DoctorSummaryHospital(
                id=hosp_doc["id"],
                name=hosp_doc["name"],
                city=hosp_doc["city"]
            )
        else:
            hosp_data = DoctorSummaryHospital(
                id=hid or "unknown",
                name="Hospital Facility",
                city="Sri Lanka"
            )
        hospitals_cache[hid] = hosp_data

    # Query next available slot
    today_str = date.today().isoformat()
    slots_col = get_slots_collection()
    next_slot_doc = await slots_col.find_one(
        {
            "doctor_id": doc["id"],
            "date": {"$gte": today_str},
            "status": "available"
        },
        sort=[("date", 1), ("start", 1)]
    )
    next_slot = f"{next_slot_doc['date']} {next_slot_doc['start']}" if next_slot_doc else None

    return DoctorItem(
        id=doc["id"],
        name=doc["name"],
        specialty=doc["specialty"],
        qualifications=doc.get("qualifications", []),
        hospital=hosp_data,
        fee=float(doc.get("fee", 0.0)),
        rating=float(doc.get("rating", 4.8)),
        experience_years=int(doc.get("experience_years", 10)),
        languages=doc.get("languages", ["English"]),
        bio=doc.get("bio"),
        available_today=bool(doc.get("available_today", True)),
        next_slot=next_slot
    )

@router.get("/doctors", response_model=List[DoctorItem])
async def get_doctors(
    specialty: Optional[str] = Query(None),
    hospital_id: Optional[str] = Query(None),
    available_today: Optional[bool] = Query(None),
    max_fee: Optional[float] = Query(None),
    q: Optional[str] = Query(None)
):
    doctors_col = get_doctors_collection()
    filter_query = {"active": True}

    if specialty:
        filter_query["specialty"] = {"$regex": f"^{specialty.strip()}$", "$options": "i"}
    if hospital_id:
        filter_query["hospital_id"] = hospital_id.strip()
    if available_today is not None:
        filter_query["available_today"] = available_today
    if max_fee is not None:
        filter_query["fee"] = {"$lte": max_fee}
    if q:
        query_pattern = {"$regex": q.strip(), "$options": "i"}
        filter_query["$or"] = [
            {"name": query_pattern},
            {"specialty": query_pattern},
            {"bio": query_pattern}
        ]

    cursor = doctors_col.find(filter_query).sort([("rating", -1), ("name", 1)])
    hospitals_cache = {}
    doctors_list = []
    async for d in cursor:
        doctors_list.append(await format_doctor_item(d, hospitals_cache))

    return doctors_list

@router.get("/doctors/{id}", response_model=DoctorItem)
async def get_doctor_by_id(id: str):
    doctors_col = get_doctors_collection()
    doc = await doctors_col.find_one({"id": id})
    if not doc:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Doctor not found")
    return await format_doctor_item(doc, {})

@router.get("/doctors/{id}/slots", response_model=List[SlotItem])
async def get_doctor_slots(id: str, date: Optional[str] = Query(None)):
    doctors_col = get_doctors_collection()
    doc = await doctors_col.find_one({"id": id})
    if not doc:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Doctor not found")

    slots_col = get_slots_collection()
    filter_query = {"doctor_id": id}
    if date:
        filter_query["date"] = date.strip()

    cursor = slots_col.find(filter_query).sort([("date", 1), ("start", 1)])
    slots_list = []
    async for s in cursor:
        slots_list.append(SlotItem(
            id=s["id"],
            doctor_id=s["doctor_id"],
            date=s["date"],
            start=s["start"],
            end=s["end"],
            status=s["status"]
        ))
    return slots_list
