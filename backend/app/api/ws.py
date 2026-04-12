"""WebSocket endpoint for real-time PvP battles.

Handles the WebSocket connection lifecycle:
  1. Authentication via token query parameter
  2. Battle room join/leave
  3. Real-time message exchange during battles
  4. Turn processing and score broadcasting
"""

import json

from fastapi import APIRouter, Depends, WebSocket, WebSocketDisconnect
from sqlalchemy.ext.asyncio import AsyncSession

from app.api.deps import get_db
from app.core.logging_config import get_logger
from app.repositories.pvp_repo import PvPRepository
from app.repositories.user_repo import UserRepository
from app.services.auth_service import AuthService
from app.services.pvp_service import PvPService
from app.services.ws_manager import pvp_manager

logger = get_logger(__name__)
ws_router = APIRouter()


async def _authenticate_ws(
    token: str, db: AsyncSession
) -> str | None:
    """Authenticate a WebSocket connection via JWT token.

    Args:
        token: The JWT token from query parameter.
        db: The async database session.

    Returns:
        The user ID if valid, None otherwise.
    """
    try:
        user_repo = UserRepository(db)
        auth_service = AuthService(user_repo)
        user = await auth_service.get_current_user(token)
        return user.id
    except Exception:
        return None


@ws_router.websocket("/ws/pvp/{battle_id}")
async def pvp_websocket(
    websocket: WebSocket,
    battle_id: str,
) -> None:
    """WebSocket endpoint for PvP battle communication.

    Query Parameters:
        token: JWT authentication token

    Message Types (client -> server):
        - {"type": "turn", "message": "..."} — Submit a turn response
        - {"type": "forfeit"} — Forfeit the battle
        - {"type": "ping"} — Keep-alive ping

    Message Types (server -> client):
        - {"type": "connected", ...} — Connection confirmed with battle state
        - {"type": "opponent_joined", ...} — Opponent connected
        - {"type": "turn_result", ...} — Turn processed with scores
        - {"type": "battle_end", ...} — Battle completed
        - {"type": "opponent_disconnected"} — Opponent left
        - {"type": "error", "message": "..."} — Error occurred
        - {"type": "pong"} — Ping response
    """
    token = websocket.query_params.get("token")
    if not token:
        await websocket.close(code=4001, reason="Missing token")
        return

    from app.db.session import async_session_factory

    async with async_session_factory() as db:
        user_id = await _authenticate_ws(token, db)
        if user_id is None:
            await websocket.close(code=4001, reason="Invalid token")
            return

        pvp_repo = PvPRepository(db)
        user_repo = UserRepository(db)
        pvp_service = PvPService(pvp_repo, user_repo)

        try:
            battle = await pvp_service.get_battle(battle_id)
        except Exception:
            await websocket.close(code=4004, reason="Battle not found")
            return

        if user_id not in (battle.player1_id, battle.player2_id):
            await websocket.close(code=4003, reason="Not a participant")
            return

        await pvp_manager.connect(battle_id, user_id, websocket)

        try:
            status = await pvp_service.get_queue_status(battle_id, user_id)
            await pvp_manager.send_personal(
                battle_id,
                user_id,
                {"type": "connected", **{k: v for k, v in status.items()}},
            )

            room_users = pvp_manager.get_room_users(battle_id)
            if len(room_users) == 2:
                await pvp_manager.broadcast(
                    battle_id,
                    {
                        "type": "opponent_joined",
                        "status": "active",
                        "players_connected": 2,
                    },
                )

            while True:
                raw = await websocket.receive_text()
                try:
                    data = json.loads(raw)
                except json.JSONDecodeError:
                    await pvp_manager.send_personal(
                        battle_id,
                        user_id,
                        {"type": "error", "message": "Invalid JSON"},
                    )
                    continue

                msg_type = data.get("type", "")

                if msg_type == "ping":
                    await pvp_manager.send_personal(
                        battle_id, user_id, {"type": "pong"}
                    )

                elif msg_type == "turn":
                    message = data.get("message", "")
                    try:
                        result = await pvp_service.process_turn(
                            battle_id, user_id, message
                        )
                        await db.commit()

                        if result.get("is_final"):
                            await pvp_manager.broadcast(
                                battle_id,
                                {"type": "battle_end", **result},
                            )
                        else:
                            await pvp_manager.broadcast(
                                battle_id,
                                {"type": "turn_result", **result},
                            )
                    except Exception as exc:
                        await db.rollback()
                        from app.core.exceptions import AppException
                        msg = exc.detail if isinstance(exc, AppException) else "Failed to process turn"
                        await pvp_manager.send_personal(
                            battle_id,
                            user_id,
                            {"type": "error", "message": msg},
                        )

                elif msg_type == "forfeit":
                    try:
                        result = await pvp_service.forfeit(
                            battle_id, user_id
                        )
                        await db.commit()
                        await pvp_manager.broadcast(
                            battle_id,
                            {
                                "type": "battle_end",
                                "reason": "forfeit",
                                "forfeited_by": user_id,
                                **result,
                            },
                        )
                    except Exception as exc:
                        await db.rollback()
                        msg = exc.detail if isinstance(exc, AppException) else "Failed to forfeit"
                        await pvp_manager.send_personal(
                            battle_id,
                            user_id,
                            {"type": "error", "message": msg},
                        )

        except WebSocketDisconnect:
            logger.info(
                "ws_client_disconnected",
                battle_id=battle_id,
                user_id=user_id,
            )
        finally:
            pvp_manager.disconnect(battle_id, user_id)
            remaining = pvp_manager.get_room_users(battle_id)
            if remaining:
                await pvp_manager.broadcast(
                    battle_id,
                    {
                        "type": "opponent_disconnected",
                        "disconnected_user": user_id,
                    },
                )
