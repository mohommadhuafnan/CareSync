from typing import List
from fastapi import APIRouter, Depends, HTTPException, status
from app.models.schemas import NotificationItem
from app.security import get_current_user
from app.services.notification_service import (
    get_user_notifications,
    mark_notification_as_read,
    mark_all_notifications_as_read
)

router = APIRouter(prefix="/notifications", tags=["Notifications"])

@router.get("/me", response_model=List[NotificationItem])
async def get_my_notifications(current_user: dict = Depends(get_current_user)):
    docs = await get_user_notifications(current_user["id"])
    return [
        NotificationItem(
            id=d["id"],
            title=d["title"],
            message=d["message"],
            type=d.get("type", "notification"),
            is_read=d.get("is_read", False),
            payload=d.get("payload", {}),
            created_at=d.get("created_at", "")
        )
        for d in docs
    ]

@router.patch("/read-all")
async def mark_all_read(current_user: dict = Depends(get_current_user)):
    count = await mark_all_notifications_as_read(current_user["id"])
    return {"success": True, "count": count, "message": "All notifications marked as read"}

@router.patch("/me/read-all")
async def mark_my_all_read(current_user: dict = Depends(get_current_user)):
    count = await mark_all_notifications_as_read(current_user["id"])
    return {"success": True, "count": count, "message": "All notifications marked as read"}

@router.patch("/{id}/read")
async def mark_as_read(id: str, current_user: dict = Depends(get_current_user)):
    success = await mark_notification_as_read(id, current_user["id"])
    if not success:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Notification not found")
    return {"success": True, "message": "Notification marked as read"}
