"""PvP battle API endpoints — REST + WebSocket.

REST endpoints handle queue management and battle history.
WebSocket endpoint handles real-time battle communication.
"""

from fastapi import APIRouter, Depends, Query, WebSocket, WebSocketDisconnect
from sqlalchemy.ext.asyncio import AsyncSession

from app.api.deps import get_current_user, get_db
from app.core.logging_config import get_logger
from app.models.user import User
from app.repositories.pvp_repo import PvPRepository
from app.repositories.user_repo import UserRepository
from app.schemas.pvp import (
    PvPBattleInfo,
    PvPHistoryResponse,
    PvPQueueRequest,
    PvPQueueResponse,
    PvPQueueStatusResponse,
)
from app.services.auth_service import AuthService
from app.services.pvp_service import PvPService
from app.services.ws_manager import pvp_manager

logger = get_logger(__name__)
router = APIRouter()


def _get_pvp_service(db: AsyncSession) -> PvPService:
    """Create a PvP service instance with dependencies.

    Args:
        db: The async database session.

    Returns:
        Configured PvPService instance.
    """
    return PvPService(
        pvp_repo=PvPRepository(db),
        user_repo=UserRepository(db),
    )


@router.post("/queue", response_model=PvPQueueResponse)
async def join_pvp_queue(
    request: PvPQueueRequest,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
) -> PvPQueueResponse:
    """Join the PvP matchmaking queue.

    Creates a new queue entry or matches with an existing one.
    """
    svc = _get_pvp_service(db)
    result = await svc.join_queue(
        current_user, request.environment, request.difficulty
    )
    return PvPQueueResponse(
        battle_id=result["battle_id"], status=result["status"]
    )


@router.get("/queue/{battle_id}/status", response_model=PvPQueueStatusResponse)
async def get_queue_status(
    battle_id: str,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
) -> PvPQueueStatusResponse:
    """Get the status of a queued PvP battle."""
    svc = _get_pvp_service(db)
    result = await svc.get_queue_status(battle_id, current_user.id)
    return PvPQueueStatusResponse(
        battle_id=result["battle_id"],
        status=str(result["status"]),
        opponent_name=result.get("opponent_name"),
    )


@router.get("/history", response_model=PvPHistoryResponse)
async def get_pvp_history(
    skip: int = Query(default=0, ge=0),
    limit: int = Query(default=20, ge=1, le=100),
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
) -> PvPHistoryResponse:
    """Get the user's PvP battle history."""
    svc = _get_pvp_service(db)
    result = await svc.get_history(current_user.id, skip, limit)
    battles = [
        PvPBattleInfo(
            battle_id=b["battle_id"],
            opponent_name=str(b["opponent_name"]),
            player_score=b.get("player_score"),
            opponent_score=b.get("opponent_score"),
            won=bool(b["won"]),
            environment=str(b["environment"]),
            difficulty=str(b["difficulty"]),
            played_at=b.get("played_at"),
        )
        for b in result["battles"]
    ]
    return PvPHistoryResponse(battles=battles, total=int(result["total"]))


@router.post("/{battle_id}/forfeit")
async def forfeit_battle(
    battle_id: str,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
) -> dict[str, str]:
    """Forfeit a PvP battle."""
    svc = _get_pvp_service(db)
    return await svc.forfeit(battle_id, current_user.id)


@router.delete("/queue/{battle_id}")
async def cancel_queue(
    battle_id: str,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
) -> dict[str, str]:
    """Cancel a waiting PvP queue entry."""
    svc = _get_pvp_service(db)
    await svc.cancel_queue(battle_id, current_user.id)
    return {"status": "cancelled"}


@router.get("/{battle_id}")
async def get_battle_details(
    battle_id: str,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
) -> dict[str, object]:
    """Get full battle details including conversation log."""
    svc = _get_pvp_service(db)
    return await svc.get_queue_status(battle_id, current_user.id)
