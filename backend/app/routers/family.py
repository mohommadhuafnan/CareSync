import uuid
import logging
from datetime import datetime, timezone
from typing import List, Optional
from fastapi import APIRouter, HTTPException, Depends, status

from app.database import (
    get_waiting_list_collection,
    get_family_members_collection,
    get_doctors_collection
)
from app.models.schemas import (
    WaitingListRequest,
    WaitingListResponse,
    FamilyMemberCreate,
    FamilyMemberResponse
)
from app.security import get_current_user, require_roles
from app.services.audit_service import log_audit

logger = logging.getLogger("caresync.family_router")

router = APIRouter(tags=["Patient Care & Family"])

# 1. Waiting List
@router.post("/waiting-list", response_model=WaitingListResponse)
async def join_waiting_list(
    req: WaitingListRequest,
    current_user: dict = Depends(require_roles("patient", "hospital_admin", "super_admin"))
):
    doctors_col = get_doctors_collection()
    waitlist_col = get_waiting_list_collection()

    doctor = await doctors_col.find_one({"id": req.doctor_id})
    if not doctor:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Doctor not found")

    # Check if patient already on waiting list for this doctor and date
    patient_id = current_user["id"]
    existing = await waitlist_col.find_one({
        "doctor_id": req.doctor_id,
        "date": req.date,
        "patient_id": patient_id,
        "status": "waiting"
    })
    if existing:
        return WaitingListResponse(
            id=existing["id"],
            doctor_id=existing["doctor_id"],
            date=existing["date"],
            patient_id=existing["patient_id"],
            patient_name=existing.get("patient_name", current_user.get("name", "Patient")),
            status=existing.get("status", "waiting"),
            created_at=existing.get("created_at", datetime.now(timezone.utc).isoformat())
        )

    wait_id = f"wait-{uuid.uuid4().hex[:10]}"
    now_iso = datetime.now(timezone.utc).isoformat()
    patient_name = current_user.get("name", "Patient")

    doc = {
        "id": wait_id,
        "doctor_id": req.doctor_id,
        "date": req.date,
        "patient_id": patient_id,
        "patient_name": patient_name,
        "status": "waiting",
        "created_at": now_iso
    }
    await waitlist_col.insert_one(doc)

    await log_audit(
        actor=patient_name,
        action="JOIN_WAITING_LIST",
        details=f"Joined standby waiting list for {doctor.get('name', req.doctor_id)} on {req.date}",
        target=wait_id
    )

    return WaitingListResponse(
        id=wait_id,
        doctor_id=req.doctor_id,
        date=req.date,
        patient_id=patient_id,
        patient_name=patient_name,
        status="waiting",
        created_at=now_iso
    )

@router.get("/waiting-list/me", response_model=List[WaitingListResponse])
async def get_my_waiting_list(
    current_user: dict = Depends(require_roles("patient", "hospital_admin", "super_admin"))
):
    waitlist_col = get_waiting_list_collection()
    cursor = waitlist_col.find({"patient_id": current_user["id"]}).sort("created_at", -1)
    results = []
    async for w in cursor:
        results.append(WaitingListResponse(
            id=w["id"],
            doctor_id=w["doctor_id"],
            date=w["date"],
            patient_id=w["patient_id"],
            patient_name=w.get("patient_name", current_user.get("name", "Patient")),
            status=w.get("status", "waiting"),
            created_at=w.get("created_at", "")
        ))
    return results

# 2. Family Members
@router.get("/family-members", response_model=List[FamilyMemberResponse])
async def get_family_members(
    current_user: dict = Depends(require_roles("patient", "hospital_admin", "super_admin"))
):
    family_col = get_family_members_collection()
    cursor = family_col.find({"patient_id": current_user["id"]}).sort("created_at", -1)
    members = []
    async for m in cursor:
        members.append(FamilyMemberResponse(
            id=m["id"],
            name=m["name"],
            relation=m.get("relation", "Family"),
            dob=m.get("dob", "1990-01-01")
        ))
    return members

@router.post("/family-members", response_model=FamilyMemberResponse)
async def add_family_member(
    req: FamilyMemberCreate,
    current_user: dict = Depends(require_roles("patient", "hospital_admin", "super_admin"))
):
    family_col = get_family_members_collection()
    fam_id = f"fam-{uuid.uuid4().hex[:8]}"
    now_iso = datetime.now(timezone.utc).isoformat()

    doc = {
        "id": fam_id,
        "patient_id": current_user["id"],
        "name": req.name,
        "relation": req.relation,
        "dob": req.dob,
        "created_at": now_iso
    }
    await family_col.insert_one(doc)

    await log_audit(
        actor=current_user.get("name", "Patient"),
        action="ADD_FAMILY_MEMBER",
        details=f"Added family member {req.name} ({req.relation})",
        target=fam_id
    )

    return FamilyMemberResponse(
        id=fam_id,
        name=req.name,
        relation=req.relation,
        dob=req.dob
    )

@router.delete("/family-members/{id}")
async def delete_family_member(
    id: str,
    current_user: dict = Depends(require_roles("patient", "hospital_admin", "super_admin"))
):
    family_col = get_family_members_collection()
    res = await family_col.delete_one({"id": id, "patient_id": current_user["id"]})
    if res.deleted_count == 0:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Family member not found")
    return {"success": True, "message": "Family member removed"}
