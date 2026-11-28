import uuid
import logging
from datetime import datetime, timezone
from typing import Optional, Dict, Any, List
from app.database import get_notifications_collection
from app.services.ws_manager import ws_manager

logger = logging.getLogger("caresync.notifications")

async def create_notification(
    user_id: str,
    title: str,
    message: str,
    type: str = "notification",
    payload: Optional[Dict[str, Any]] = None
) -> dict:
    notifs_col = get_notifications_collection()
    notif_id = f"notif-{uuid.uuid4().hex[:10]}"
    now_iso = datetime.now(timezone.utc).isoformat()
    
    notif_doc = {
        "id": notif_id,
        "user_id": user_id,
        "title": title,
        "message": message,
        "type": type, # "notification", "queue_update", "delay", "slot_offer"
        "is_read": False,
        "payload": payload or {},
        "created_at": now_iso
    }
    
    await notifs_col.insert_one(notif_doc)
    logger.info("Created notification %s for user %s: %s", notif_id, user_id, title)
    
    # Push immediate WebSocket event
    await ws_manager.send_personal_message(
        {
            "type": type,
            "data": {
                "id": notif_id,
                "title": title,
                "message": message,
                "type": type,
                "payload": payload or {},
                "created_at": now_iso
            }
        },
        user_id
    )
    
    return notif_doc

async def get_user_notifications(user_id: str, limit: int = 50) -> List[dict]:
    notifs_col = get_notifications_collection()
    cursor = notifs_col.find({"user_id": user_id}).sort("created_at", -1).limit(limit)
    res = []
    async for doc in cursor:
        doc["_id"] = str(doc.get("_id", ""))
        res.append(doc)
    return res

async def mark_notification_as_read(notif_id: str, user_id: str) -> bool:
    notifs_col = get_notifications_collection()
    result = await notifs_col.update_one(
        {"id": notif_id, "user_id": user_id},
        {"$set": {"is_read": True}}
    )
    return result.modified_count > 0

async def mark_all_notifications_as_read(user_id: str) -> int:
    notifs_col = get_notifications_collection()
    result = await notifs_col.update_many(
        {"user_id": user_id, "is_read": False},
        {"$set": {"is_read": True}}
    )
    return result.modified_count
