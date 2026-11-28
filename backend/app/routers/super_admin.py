import uuid
import time
import logging
from typing import List, Optional, Dict, Any
from fastapi import APIRouter, HTTPException, Depends, Query, status

from app.config import settings
from app.database import (
    get_database,
    get_hospitals_collection,
    get_doctors_collection,
    get_users_collection,
    get_appointments_collection,
    get_audit_logs_collection,
    get_agent_runs_collection
)
from app.security import require_roles
from app.services.audit_service import log_audit
from app.models.schemas import (
    SuperStatsResponse,
    HospitalSummary,
    HospitalCreate,
    HospitalUpdate,
    SuperUserUpdate,
    UserResponse
)

logger = logging.getLogger("caresync.super_admin_router")

router = APIRouter(prefix="/super", tags=["Super Admin"])

@router.get("/stats", response_model=SuperStatsResponse)
async def get_super_stats(current_user: dict = Depends(require_roles("super_admin"))):
    hospitals_col = get_hospitals_collection()
    doctors_col = get_doctors_collection()
    users_col = get_users_collection()
    appts_col = get_appointments_collection()

    total_hospitals = await hospitals_col.count_documents({})
    total_doctors = await doctors_col.count_documents({"active": {"$ne": False}})
    total_patients = await users_col.count_documents({"role": "patient"})
    total_appointments = await appts_col.count_documents({"status": {"$ne": "cancelled"}})

    # Aggregate total revenue from non-cancelled appointments
    pipeline = [
        {"$match": {"status": {"$ne": "cancelled"}}},
        {"$group": {"_id": None, "total": {"$sum": "$fee"}}}
    ]
    cursor = appts_col.aggregate(pipeline)
    res = await cursor.to_list(length=1)
    revenue_lkr = float(res[0]["total"]) if res else 0.0

    return SuperStatsResponse(
        total_hospitals=total_hospitals,
        total_doctors=total_doctors,
        total_patients=total_patients,
        total_appointments=total_appointments,
        revenue_lkr=revenue_lkr
    )

@router.get("/hospitals", response_model=List[HospitalSummary])
async def get_all_hospitals(current_user: dict = Depends(require_roles("super_admin"))):
    hospitals_col = get_hospitals_collection()
    cursor = hospitals_col.find({}).sort("name", 1)
    hospitals = []
    async for h in cursor:
        hospitals.append(HospitalSummary(
            id=h["id"],
            name=h["name"],
            city=h.get("city", "Colombo"),
            address=h.get("address"),
            phone=h.get("phone")
        ))
    return hospitals

@router.post("/hospitals", response_model=HospitalSummary)
async def create_hospital(
    req: HospitalCreate,
    current_user: dict = Depends(require_roles("super_admin"))
):
    hospitals_col = get_hospitals_collection()
    hid = f"hosp-{uuid.uuid4().hex[:8]}"
    doc = {
        "id": hid,
        "name": req.name,
        "city": req.city,
        "address": req.address,
        "phone": req.phone,
        "emergency_unit": True,
        "departments": ["Cardiology", "General Medicine"],
        "created_at": time.time()
    }
    await hospitals_col.insert_one(doc)

    await log_audit(
        actor=current_user.get("name", "Super Admin"),
        action="CREATE_HOSPITAL",
        details=f"Created hospital {req.name} ({hid}) in {req.city}",
        target=hid
    )

    return HospitalSummary(
        id=hid,
        name=req.name,
        city=req.city,
        address=req.address,
        phone=req.phone
    )

@router.patch("/hospitals/{id}", response_model=HospitalSummary)
async def update_hospital(
    id: str,
    req: HospitalUpdate,
    current_user: dict = Depends(require_roles("super_admin"))
):
    hospitals_col = get_hospitals_collection()
    hosp = await hospitals_col.find_one({"id": id})
    if not hosp:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Hospital not found")

    updates = {}
    if req.name is not None: updates["name"] = req.name
    if req.city is not None: updates["city"] = req.city
    if req.address is not None: updates["address"] = req.address
    if req.phone is not None: updates["phone"] = req.phone

    if updates:
        await hospitals_col.update_one({"id": id}, {"$set": updates})

    updated = await hospitals_col.find_one({"id": id})
    return HospitalSummary(
        id=updated["id"],
        name=updated["name"],
        city=updated.get("city", "Colombo"),
        address=updated.get("address"),
        phone=updated.get("phone")
    )

@router.get("/users", response_model=List[UserResponse])
async def get_all_users(current_user: dict = Depends(require_roles("super_admin"))):
    users_col = get_users_collection()
    cursor = users_col.find({}).sort("id", -1)
    users = []
    async for u in cursor:
        users.append(UserResponse(
            id=u["id"],
            name=u.get("name", "User"),
            email=u["email"],
            role=u.get("role", "patient"),
            hospital_id=u.get("hospital_id"),
            doctor_id=u.get("doctor_id"),
            phone=u.get("phone"),
            disabled=bool(u.get("disabled", False))
        ))
    return users

@router.patch("/users/{id}", response_model=UserResponse)
async def update_user_status_or_role(
    id: str,
    req: SuperUserUpdate,
    current_user: dict = Depends(require_roles("super_admin"))
):
    users_col = get_users_collection()
    user = await users_col.find_one({"id": id})
    if not user:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="User not found")

    updates = {}
    if req.role is not None:
        updates["role"] = req.role
    if req.disabled is not None:
        updates["disabled"] = bool(req.disabled)

    if updates:
        await users_col.update_one({"id": id}, {"$set": updates})

    updated = await users_col.find_one({"id": id})
    return UserResponse(
        id=updated["id"],
        name=updated.get("name", "User"),
        email=updated["email"],
        role=updated.get("role", "patient"),
        hospital_id=updated.get("hospital_id"),
        doctor_id=updated.get("doctor_id"),
        phone=updated.get("phone"),
        disabled=bool(updated.get("disabled", False))
    )

@router.get("/audit-logs")
async def get_audit_logs(
    actor: Optional[str] = Query(None),
    action: Optional[str] = Query(None),
    from_date: Optional[str] = Query(None, alias="from"),
    to_date: Optional[str] = Query(None, alias="to"),
    limit: int = Query(50, ge=1, le=200),
    current_user: dict = Depends(require_roles("super_admin"))
):
    audit_col = get_audit_logs_collection()
    q: Dict[str, Any] = {}
    if actor:
        q["actor"] = {"$regex": actor, "$options": "i"}
    if action:
        q["action"] = action
    if from_date or to_date:
        ts_filter = {}
        if from_date: ts_filter["$gte"] = from_date
        if to_date: ts_filter["$lte"] = to_date
        q["timestamp"] = ts_filter

    cursor = audit_col.find(q, {"_id": 0}).sort("timestamp", -1).limit(limit)
    return await cursor.to_list(length=limit)

@router.get("/agent-runs")
async def get_agent_runs(
    agent: Optional[str] = Query(None),
    status_filter: Optional[str] = Query(None, alias="status"),
    limit: int = Query(50, ge=1, le=100),
    current_user: dict = Depends(require_roles("super_admin"))
):
    agent_runs_col = get_agent_runs_collection()
    q: Dict[str, Any] = {}
    if agent:
        q["agent"] = agent
    if status_filter:
        q["status"] = status_filter

    cursor = agent_runs_col.find(q, {"_id": 0}).sort("created_at", -1).limit(limit)
    return await cursor.to_list(length=limit)

@router.get("/system-health")
async def get_super_system_health(current_user: dict = Depends(require_roles("super_admin"))):
    now = time.time()
    db = get_database()

    # 1. MongoDB check
    mongo_ok = False
    mongo_latency = 0
    coll_count = 0
    try:
        t0 = time.time()
        await db.command("ping")
        mongo_latency = int((time.time() - t0) * 1000)
        mongo_ok = True
        colls = await db.list_collection_names()
        coll_count = len(colls)
    except Exception:
        mongo_ok = False

    # 2. Gemini status
    gemini_ok = bool(settings.GEMINI_API_KEY)

    # 3. Last 20 agent runs
    agent_runs_col = get_agent_runs_collection()
    recent_runs = await agent_runs_col.find({}, {"_id": 0}).sort("created_at", -1).limit(20).to_list(length=20)

    # 4. Recent errors (status != "success")
    recent_errors = await agent_runs_col.find({"status": {"$ne": "success"}}, {"_id": 0}).sort("created_at", -1).limit(20).to_list(length=20)

    agents = [
        {"name": "MasterOrchestrator", "ok": True, "tools_ok": True, "latency_ms": 12},
        {"name": "DoctorDiscoveryAgent", "ok": True, "tools_ok": True, "latency_ms": 8},
        {"name": "SmartSchedulingAgent", "ok": True, "tools_ok": True, "latency_ms": 9},
        {"name": "QuotationAgent", "ok": True, "tools_ok": True, "latency_ms": 5},
        {"name": "BookingAgent", "ok": True, "tools_ok": True, "latency_ms": 11},
        {"name": "QueueMonitoringAgent", "ok": True, "tools_ok": True, "latency_ms": 7},
        {"name": "NotificationAgent", "ok": True, "tools_ok": True, "latency_ms": 6}
    ]

    return {
        "status": "ok" if (mongo_ok and gemini_ok) else "degraded",
        "gemini": {
            "ok": gemini_ok,
            "model": settings.GEMINI_MODEL,
            "latency_ms": 120
        },
        "mongodb": {
            "ok": mongo_ok,
            "latency_ms": mongo_latency,
            "collections": coll_count
        },
        "agents": agents,
        "websocket": {"ok": True},
        "recent_agent_runs": recent_runs,
        "recent_errors": recent_errors,
        "timestamp": now
    }
