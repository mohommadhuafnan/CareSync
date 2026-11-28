import json
import logging
from typing import Dict, List, Optional, Any
from fastapi import WebSocket

logger = logging.getLogger("caresync.ws")

class WebSocketManager:
    def __init__(self):
        # user_id -> list of active WebSockets
        self.active_connections: Dict[str, List[WebSocket]] = {}
        # websocket -> metadata { "user_id": ..., "role": ..., "hospital_id": ... }
        self.connection_meta: Dict[WebSocket, Dict[str, Any]] = {}

    async def connect(self, websocket: WebSocket, user_id: str, role: str = "patient", hospital_id: Optional[str] = None):
        await websocket.accept()
        if user_id not in self.active_connections:
            self.active_connections[user_id] = []
        self.active_connections[user_id].append(websocket)
        self.connection_meta[websocket] = {
            "user_id": user_id,
            "role": role,
            "hospital_id": hospital_id
        }
        logger.info("WS connected: user=%s (role=%s). Total active users: %d", user_id, role, len(self.active_connections))

    def disconnect(self, websocket: WebSocket, user_id: str):
        if user_id in self.active_connections:
            if websocket in self.active_connections[user_id]:
                self.active_connections[user_id].remove(websocket)
            if not self.active_connections[user_id]:
                del self.active_connections[user_id]
        if websocket in self.connection_meta:
            del self.connection_meta[websocket]
        logger.info("WS disconnected: user=%s. Total active users: %d", user_id, len(self.active_connections))

    async def send_personal_message(self, message: dict, user_id: str):
        if user_id in self.active_connections:
            payload = json.dumps(message)
            for ws in list(self.active_connections[user_id]):
                try:
                    await ws.send_text(payload)
                except Exception as e:
                    logger.warning("Failed to send message to user %s: %s", user_id, e)

    async def broadcast_to_hospital(self, message: dict, hospital_id: str):
        payload = json.dumps(message)
        for ws, meta in list(self.connection_meta.items()):
            if meta.get("hospital_id") == hospital_id or meta.get("role") in ["hospital_admin", "super_admin"]:
                try:
                    await ws.send_text(payload)
                except Exception:
                    pass

    async def broadcast_all(self, message: dict):
        payload = json.dumps(message)
        for user_id, connections in list(self.active_connections.items()):
            for ws in list(connections):
                try:
                    await ws.send_text(payload)
                except Exception:
                    pass

    async def broadcast(self, message: dict, role: Optional[str] = None):
        payload = json.dumps(message)
        for ws, meta in list(self.connection_meta.items()):
            if role is None or meta.get("role") == role:
                try:
                    await ws.send_text(payload)
                except Exception:
                    pass

ws_manager = WebSocketManager()
