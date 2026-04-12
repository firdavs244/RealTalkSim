"""Mission API endpoints — daily missions and completion."""

from datetime import date

from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession

from app.api.deps import get_current_user, get_db
from app.models.user import User
from app.repositories.mission_repo import MissionRepository
from app.repositories.user_repo import UserRepository
from app.schemas.mission import (
    DailyMissionsResponse,
    MissionCompleteResponse,
    MissionInfo,
)
from app.services.mission_service import MissionService

router = APIRouter()


@router.get("/today", response_model=DailyMissionsResponse)
async def get_today_missions(
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
) -> DailyMissionsResponse:
    """Get today's daily missions with completion status."""
    mission_repo = MissionRepository(db)
    user_repo = UserRepository(db)
    svc = MissionService(mission_repo, user_repo)
    missions = await svc.get_today_missions(current_user.id)

    items = [
        MissionInfo(
            id=m["id"],
            title=m["title"],
            description=m["description"],
            environment=m["environment"],
            difficulty=m["difficulty"],
            target_words=m["target_words"],
            xp_reward=m["xp_reward"],
            is_premium=m["is_premium"],
            completed=m["completed"],
            completed_at=m.get("completed_at"),
        )
        for m in missions
    ]

    return DailyMissionsResponse(
        missions=items,
        date=str(date.today()),
    )


@router.post("/{mission_id}/complete", response_model=MissionCompleteResponse)
async def complete_mission(
    mission_id: str,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
) -> MissionCompleteResponse:
    """Mark a daily mission as completed."""
    mission_repo = MissionRepository(db)
    user_repo = UserRepository(db)
    svc = MissionService(mission_repo, user_repo)
    result = await svc.complete_mission(current_user.id, mission_id)

    return MissionCompleteResponse(
        mission_id=result["mission_id"],
        xp_earned=result["xp_earned"],
        message=f"Mission completed! +{result['xp_earned']} XP",
    )
