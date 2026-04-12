"""WebSocket connection manager for PvP battles.

Manages active WebSocket connections grouped by battle ID.
Provides methods to broadcast messages to battle participants
and handle connection lifecycle.
"""

import json
from collections import defaultdict

from fastapi import WebSocket

from app.core.logging_config import get_logger

logger = get_logger(__name__)


class ConnectionManager:
    """Manages WebSocket connections for PvP battles.

    Connections are stored per battle_id. Each battle can have
    up to two connected players. Messages are broadcast to all
    participants in a battle room.
    """

    def __init__(self) -> None:
        """Initialize the connection manager."""
        self._battles: dict[str, dict[str, WebSocket]] = defaultdict(dict)

    async def connect(
        self, battle_id: str, user_id: str, websocket: WebSocket
    ) -> None:
        """Accept and register a WebSocket connection for a battle.

        Args:
            battle_id: The battle room identifier.
            user_id: The connecting user's ID.
            websocket: The WebSocket connection to register.
        """
        await websocket.accept()
        self._battles[battle_id][user_id] = websocket
        logger.info(
            "ws_connected",
            battle_id=battle_id,
            user_id=user_id,
            total_in_room=len(self._battles[battle_id]),
        )

    def disconnect(self, battle_id: str, user_id: str) -> None:
        """Remove a WebSocket connection from a battle room.

        Args:
            battle_id: The battle room identifier.
            user_id: The disconnecting user's ID.
        """
        if battle_id in self._battles:
            self._battles[battle_id].pop(user_id, None)
            if not self._battles[battle_id]:
                del self._battles[battle_id]
        logger.info(
            "ws_disconnected", battle_id=battle_id, user_id=user_id
        )

    async def send_personal(
        self, battle_id: str, user_id: str, message: dict[str, object]
    ) -> None:
        """Send a message to a specific user in a battle.

        Args:
            battle_id: The battle room identifier.
            user_id: The target user's ID.
            message: The message payload to send.
        """
        ws = self._battles.get(battle_id, {}).get(user_id)
        if ws is not None:
            try:
                await ws.send_text(json.dumps(message, default=str))
            except Exception:
                logger.warning(
                    "ws_send_failed",
                    battle_id=battle_id,
                    user_id=user_id,
                )
                self.disconnect(battle_id, user_id)

    async def broadcast(
        self, battle_id: str, message: dict[str, object]
    ) -> None:
        """Broadcast a message to all users in a battle room.

        Args:
            battle_id: The battle room identifier.
            message: The message payload to broadcast.
        """
        text = json.dumps(message, default=str)
        room = self._battles.get(battle_id, {})
        disconnected: list[str] = []
        for uid, ws in room.items():
            try:
                await ws.send_text(text)
            except Exception:
                disconnected.append(uid)
        for uid in disconnected:
            self.disconnect(battle_id, uid)

    def get_room_users(self, battle_id: str) -> list[str]:
        """Get list of connected user IDs in a battle room.

        Args:
            battle_id: The battle room identifier.

        Returns:
            List of user IDs currently connected.
        """
        return list(self._battles.get(battle_id, {}).keys())

    def is_connected(self, battle_id: str, user_id: str) -> bool:
        """Check if a user is connected to a battle room.

        Args:
            battle_id: The battle room identifier.
            user_id: The user's ID to check.

        Returns:
            True if the user has an active connection.
        """
        return user_id in self._battles.get(battle_id, {})


# Singleton instance used across the application
pvp_manager = ConnectionManager()
