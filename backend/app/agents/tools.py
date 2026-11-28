import time
import uuid
import logging
from datetime import datetime, date, timedelta, timezone
from typing import List, Dict, Any, Optional

from app.database import (
    get_doctors_collection,
    get_hospitals_collection,
    get_slots_collection,
    get_appointments_collection,
    get_queues_collection,
    get_agent_runs_collection,
    get_collection
)
from app.services.quotation_service import calculate_quotation
from app.services.notification_service import create_notification
from app.services.queue_service import get_doctor_delay

logger = logging.getLogger("caresync.tools")

async def record_agent_run(
    agent_name: str,
    tool_name: str,
    status: str,
    latency_ms: int,
    user_id: Optional[str] = None,
    conversation_id: Optional[str] = None
):
    try:
        runs_col = get_agent_runs_collection()
        run_doc = {
            "id": f"run-{uuid.uuid4().hex[:10]}",
            "conversation_id": conversation_id or "conv-default",
            "user_id": user_id or "usr-anonymous",
            "agent": agent_name,
            "tool": tool_name,
            "status": status,
            "ms": latency_ms,
            "created_at": datetime.now(timezone.utc).isoformat()
        }
        await runs_col.insert_one(run_doc)
    except Exception as e:
        logger.warning("Could not record agent run: %s", e)

# 1. DOCTOR DISCOVERY TOOLS
async def search_doctors(
    specialty: Optional[str] = None,
    max_fee: Optional[float] = None,
    hospital_id: Optional[str] = None,
    q: Optional[str] = None,
    user_id: Optional[str] = None
) -> List[Dict[str, Any]]:
    t0 = time.time()
    doctors_col = get_doctors_collection()
    hospitals_col = get_hospitals_collection()

    filter_q = {"active": True}
    if specialty:
        filter_q["specialty"] = {"$regex": f"^{specialty.strip()}$", "$options": "i"}
    if hospital_id:
        filter_q["hospital_id"] = hospital_id
    if max_fee is not None:
        filter_q["fee"] = {"$lte": max_fee}
    if q:
        query_pattern = {"$regex": q.strip(), "$options": "i"}
        filter_q["$or"] = [
            {"name": query_pattern},
            {"specialty": query_pattern},
            {"bio": query_pattern}
        ]

    cursor = doctors_col.find(filter_q).sort([("rating", -1), ("fee", 1)])
    hosp_map = {}
    docs = []
    async for d in cursor:
        hid = d.get("hospital_id")
        if hid not in hosp_map:
            h = await hospitals_col.find_one({"id": hid})
            hosp_map[hid] = h.get("name", "Hospital") if h else "Hospital"
        
        docs.append({
            "id": d["id"],
            "name": d["name"],
            "specialty": d["specialty"],
            "hospital_name": hosp_map[hid],
            "hospital_id": hid,
            "fee": float(d.get("fee", 0.0)),
            "rating": float(d.get("rating", 4.8)),
            "experience_years": d.get("experience_years", 10),
            "qualifications": d.get("qualifications", []),
            "languages": d.get("languages", ["English", "Sinhala"])
        })

    ms = int((time.time() - t0) * 1000)
    await record_agent_run("DoctorDiscoveryAgent", "searchDoctors", "success", ms, user_id=user_id)
    return docs

async def get_doctor_details(doctor_id: str, user_id: Optional[str] = None) -> Optional[Dict[str, Any]]:
    t0 = time.time()
    doctors_col = get_doctors_collection()
    hospitals_col = get_hospitals_collection()

    d = await doctors_col.find_one({"id": doctor_id})
    if not d:
        return None
    h = await hospitals_col.find_one({"id": d.get("hospital_id")})
    
    ms = int((time.time() - t0) * 1000)
    await record_agent_run("DoctorDiscoveryAgent", "getDoctorDetails", "success", ms, user_id=user_id)
    return {
        "id": d["id"],
        "name": d["name"],
        "specialty": d["specialty"],
        "hospital_name": h.get("name", "Hospital") if h else "Hospital",
        "hospital_id": d.get("hospital_id"),
        "fee": float(d.get("fee", 0.0)),
        "rating": float(d.get("rating", 4.8)),
        "experience_years": d.get("experience_years", 10),
        "qualifications": d.get("qualifications", []),
        "bio": d.get("bio", ""),
        "languages": d.get("languages", [])
    }

async def get_alternative_doctors(specialty: str, exclude_doctor_id: str, user_id: Optional[str] = None) -> List[Dict[str, Any]]:
    t0 = time.time()
    doctors_col = get_doctors_collection()
    cursor = doctors_col.find({
        "specialty": {"$regex": f"^{specialty.strip()}$", "$options": "i"},
        "id": {"$ne": exclude_doctor_id},
        "active": True
    }).sort("rating", -1).limit(3)
    
    res = []
    async for d in cursor:
        res.append({
            "id": d["id"],
            "name": d["name"],
            "fee": float(d.get("fee", 0.0)),
            "rating": float(d.get("rating", 4.8))
        })
    ms = int((time.time() - t0) * 1000)
    await record_agent_run("DoctorDiscoveryAgent", "getAlternativeDoctors", "success", ms, user_id=user_id)
    return res

# 2. SMART SCHEDULING TOOLS
async def get_available_slots(
    doctor_id: str,
    slot_date: str,
    period: Optional[str] = None,
    user_id: Optional[str] = None
) -> List[Dict[str, Any]]:
    t0 = time.time()
    slots_col = get_slots_collection()

    filter_q = {
        "doctor_id": doctor_id,
        "date": slot_date,
        "status": "available"
    }

    if period:
        p = period.lower()
        if p == "morning":
            filter_q["start"] = {"$lt": "12:00"}
        elif p == "afternoon":
            filter_q["start"] = {"$gte": "12:00", "$lt": "16:00"}
        elif p == "evening":
            filter_q["start"] = {"$gte": "16:00"}

    cursor = slots_col.find(filter_q).sort("start", 1)
    slots = []
    async for s in cursor:
        slots.append({
            "id": s["id"],
            "doctor_id": s["doctor_id"],
            "date": s["date"],
            "start": s["start"],
            "end": s["end"],
            "status": s["status"]
        })

    ms = int((time.time() - t0) * 1000)
    await record_agent_run("SmartSchedulingAgent", "getAvailableSlots", "success", ms, user_id=user_id)
    return slots

async def find_alternative_slots(
    doctor_id: str,
    preferred_date: str,
    user_id: Optional[str] = None
) -> List[Dict[str, Any]]:
    t0 = time.time()
    slots_col = get_slots_collection()

    # Search next 3 days
    cursor = slots_col.find({
        "doctor_id": doctor_id,
        "date": {"$gt": preferred_date},
        "status": "available"
    }).sort([("date", 1), ("start", 1)]).limit(5)

    alt_slots = []
    async for s in cursor:
        alt_slots.append({
            "id": s["id"],
            "doctor_id": s["doctor_id"],
            "date": s["date"],
            "start": s["start"],
            "end": s["end"]
        })

    ms = int((time.time() - t0) * 1000)
    await record_agent_run("SmartSchedulingAgent", "findAlternativeSlots", "success", ms, user_id=user_id)
    return alt_slots

async def check_slot_availability(slot_id: str, user_id: Optional[str] = None) -> bool:
    t0 = time.time()
    slots_col = get_slots_collection()
    slot = await slots_col.find_one({"id": slot_id, "status": "available"})
    ms = int((time.time() - t0) * 1000)
    await record_agent_run("SmartSchedulingAgent", "checkSlotAvailability", "success", ms, user_id=user_id)
    return slot is not None

# 3. QUOTATION TOOLS
async def calculate_quote_tool(doctor_id: str, user_id: Optional[str] = None) -> Dict[str, Any]:
    t0 = time.time()
    q = await calculate_quotation(doctor_id)
    ms = int((time.time() - t0) * 1000)
    await record_agent_run("QuotationAgent", "calculateQuote", "success", ms, user_id=user_id)
    return q.dict()

# 4. QUEUE MONITORING TOOLS
async def get_queue_status_tool(appointment_id: str, user_id: Optional[str] = None) -> Optional[Dict[str, Any]]:
    t0 = time.time()
    appts_col = get_appointments_collection()
    appt = await appts_col.find_one({"id": appointment_id})
    if not appt:
        return None
    ms = int((time.time() - t0) * 1000)
    await record_agent_run("QueueMonitoringAgent", "getQueueStatus", "success", ms, user_id=user_id)
    return {
        "token_no": appt.get("token_no", 1),
        "position": appt.get("queue_position", 1),
        "est_wait_min": appt.get("est_wait_min", 0),
        "status": appt.get("status", "waiting"),
        "delay_min": appt.get("delay_min", 0),
        "expected_time": appt.get("expected_time", appt.get("start", ""))
    }
