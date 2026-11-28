import uuid
import logging
from datetime import datetime, timezone
from typing import Optional, Dict, Any
from app.database import get_audit_logs_collection

logger = logging.getLogger("caresync.audit")

async def log_audit(actor: str, action: str, details: str, target: Optional[str] = None):
    try:
        audit_col = get_audit_logs_collection()
        audit_doc = {
            "id": f"aud-{uuid.uuid4().hex[:10]}",
            "actor": actor,
            "action": action,
            "details": details,
            "target": target,
            "timestamp": datetime.now(timezone.utc).isoformat()
        }
        await audit_col.insert_one(audit_doc)
        logger.info("AUDIT LOG: [%s] by %s -> %s (target: %s)", action, actor, details, target)
    except Exception as e:
        logger.error("Failed to write audit log: %s", e)
