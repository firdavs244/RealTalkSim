"""Career API endpoints — ranks, progress, and promotion tracking."""

from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession

from app.api.deps import get_current_user, get_db
from app.models.user import User
from app.repositories.career_repo import CareerHistoryRepository, CareerRankRepository
from app.repositories.conversation_session_repo import ConversationSessionRepository
from app.repositories.user_repo import UserRepository
from app.services.career_service import CareerService

router = APIRouter()


def _build_career_service(db: AsyncSession) -> CareerService:
    return CareerService(
        rank_repo=CareerRankRepository(db),
        history_repo=CareerHistoryRepository(db),
        user_repo=UserRepository(db),
        session_repo=ConversationSessionRepository(db),
    )


@router.get("/progress")
async def get_career_progress(
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
) -> dict:
    """Get the user's full career progress."""
    svc = _build_career_service(db)
    return await svc.get_career_progress(current_user.id)


@router.get("/ranks")
async def get_all_ranks(
    db: AsyncSession = Depends(get_db),
) -> list[dict]:
    """Get all career ranks with requirements."""
    svc = _build_career_service(db)
    return await svc.get_all_ranks()
