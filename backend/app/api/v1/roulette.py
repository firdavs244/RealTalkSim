"""Roulette API endpoints — spin wheel, status, and inventory."""

from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession

from app.api.deps import get_current_user, get_db
from app.models.user import User
from app.repositories.roulette_repo import (
    RoulettePrizeRepository,
    UserInventoryRepository,
    UserRouletteHistoryRepository,
)
from app.repositories.user_repo import UserRepository
from app.services.roulette_service import RouletteService

router = APIRouter()


def _build_roulette_service(db: AsyncSession) -> RouletteService:
    return RouletteService(
        prize_repo=RoulettePrizeRepository(db),
        history_repo=UserRouletteHistoryRepository(db),
        inventory_repo=UserInventoryRepository(db),
        user_repo=UserRepository(db),
    )


@router.get("/status")
async def get_roulette_status(
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
) -> dict:
    """Check spin availability and get prize list for wheel display."""
    svc = _build_roulette_service(db)
    status = await svc.can_spin(current_user.id)
    prizes = await svc.get_prizes_list()
    return {**status, "prizes": prizes}


@router.post("/spin")
async def spin_roulette(
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
) -> dict:
    """Execute a roulette spin."""
    svc = _build_roulette_service(db)
    return await svc.spin(current_user.id)


@router.get("/inventory")
async def get_inventory(
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
) -> list[dict]:
    """Get user's consumable items inventory."""
    svc = _build_roulette_service(db)
    return await svc.get_inventory(current_user.id)
