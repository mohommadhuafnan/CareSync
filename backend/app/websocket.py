from typing import Dict, List, Optional
from fastapi import WebSocket
import json

class ConnectionManager:
    def __init__(self):
        # user_id -> list of active WebSockets
        self.active_connections: Dict[str, List[WebSocket]] = {}
        # websocket -> role
        self.socket_roles: Dict[WebSocket, str] = {}

    async def connect(self, websocket: WebSocket, user_id: str, role: str):
        await websocket.accept()
        if user_id not in self.active_connections:
            self.active_connections[user_id] = []
        self.active_connections[user_id].append(websocket)
        self.socket_roles[websocket] = role

    def disconnect(self, websocket: WebSocket, user_id: str):
        if user_id in self.active_connections:
            if websocket in self.active_connections[user_id]:
                self.active_connections[user_id].remove(websocket)
            if not self.active_connections[user_id]:
                del self.active_connections[user_id]
        if websocket in self.socket_roles:
            del self.socket_roles[websocket]

    async def send_personal_message(self, message: dict, user_id: str):
        if user_id in self.active_connections:
            for connection in self.active_connections[user_id]:
                try:
                    await connection.send_text(json.dumps(message))
                except Exception:
                    pass

    async def broadcast(self, message: dict, role: Optional[str] = None):
        """Broadcast to all connections or filtered by role."""
        for user_id, connections in list(self.active_connections.items()):
            for connection in connections:
                try:
                    if role is None or self.socket_roles.get(connection) == role:
                        await connection.send_text(json.dumps(message))
                except Exception:
                    pass

manager = ConnectionManager()
