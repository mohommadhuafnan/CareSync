import json
import logging
from fastapi import APIRouter, WebSocket, WebSocketDisconnect, Query
from app.security import decode_token
from app.services.ws_manager import ws_manager

logger = logging.getLogger("caresync.ws_router")

router = APIRouter(tags=["WebSockets"])

async def handle_websocket_connection(websocket: WebSocket, token: str = Query(None)):
    user_id = "guest"
    role = "anonymous"
    hospital_id = None

    if token:
        try:
            payload = decode_token(token)
            user_id = payload.get("sub", "guest")
            role = payload.get("role", "anonymous")
            hospital_id = payload.get("hospital_id")
        except Exception as e:
            logger.warning("WS invalid token rejected: %s", e)
            await websocket.close(code=1008)
            return

    await ws_manager.connect(websocket, user_id, role, hospital_id)
    try:
        while True:
            data = await websocket.receive_text()
            try:
                msg = json.loads(data)
                # Reply to ping
                if msg.get("type") == "ping":
                    await websocket.send_text(json.dumps({"type": "ack", "data": "pong"}))
                else:
                    await websocket.send_text(json.dumps({"type": "ack", "received": msg}))
            except Exception:
                await websocket.send_text(json.dumps({"type": "ack", "raw": data}))
    except WebSocketDisconnect:
        ws_manager.disconnect(websocket, user_id)
    except Exception as e:
        logger.error("WS error for user %s: %s", user_id, e)
        ws_manager.disconnect(websocket, user_id)

@router.websocket("/ws")
async def ws_root(websocket: WebSocket, token: str = Query(None)):
    await handle_websocket_connection(websocket, token)

@router.websocket("/api/ws")
async def ws_api(websocket: WebSocket, token: str = Query(None)):
    await handle_websocket_connection(websocket, token)
