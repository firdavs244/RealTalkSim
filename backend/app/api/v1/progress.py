"""Progress API endpoints — user stats and leaderboard."""

from fastapi import APIRouter, Depends, Query
from sqlalchemy.ext.asyncio import AsyncSession

from app.api.deps import get_current_user, get_db
from app.core.config import get_settings
from app.models.user import User
from app.repositories.conversation_session_repo import ConversationSessionRepository
from app.repositories.leaderboard_repo import LeaderboardRepository
from app.repositories.pvp_repo import PvPRepository
from app.repositories.user_repo import UserRepository
from app.repositories.vocabulary_repo import VocabularyRepository
from app.schemas.progress import (
    LeaderboardEntry,
    LeaderboardResponse,
    UserStatsResponse,
)
from app.services.leaderboard_service import LeaderboardService
from app.services.xp_service import XPService

router = APIRouter()


@router.get("/stats", response_model=UserStatsResponse)
async def get_user_stats(
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
) -> UserStatsResponse:
    """Get comprehensive user statistics for the progress page."""
    settings = get_settings()
    session_repo = ConversationSessionRepository(db)
    vocab_repo = VocabularyRepository(db)
    pvp_repo = PvPRepository(db)

    avg_score = await session_repo.average_score(current_user.id)
    total_convos = await session_repo.count_completed(current_user.id)
    completed_today = await session_repo.get_completed_today(current_user.id)
    words_mastered = await vocab_repo.count_mastered(current_user.id)

    scores = [s.final_score for s in completed_today if s.final_score is not None]
    all_sessions = await session_repo.get_user_sessions(current_user.id, 0, 1000)
    all_scores = [s.final_score for s in all_sessions if s.final_score is not None]
    best_score = max(all_scores) if all_scores else 0

    pvp_history = await pvp_repo.get_user_history(current_user.id, 0, 1000)
    pvp_wins = sum(1 for b in pvp_history if b.winner_id == current_user.id)
    pvp_total = len(pvp_history)

    envs_completed = list({s.scenario_id for s in all_sessions if hasattr(s, 'environment') and s.environment})

    if current_user.effective_premium:
        daily_limit = 999999
    else:
        daily_limit = settings.FREE_DAILY_CONVERSATIONS

    return UserStatsResponse(
        xp=current_user.xp,
        level=current_user.level,
        streak_days=current_user.streak_days,
        conversations_today=len(completed_today),
        daily_limit=daily_limit,
        average_score=avg_score,
        best_score=best_score,
        total_conversations=total_convos,
        words_mastered=words_mastered,
        xp_to_next_level=XPService.xp_to_next_level(current_user.xp),
        xp_progress_percent=XPService.xp_progress_percent(current_user.xp),
        pvp_wins=pvp_wins,
        pvp_total=pvp_total,
        is_premium=current_user.effective_premium,
    )


@router.get("/leaderboard", response_model=LeaderboardResponse)
async def get_leaderboard(
    limit: int = Query(default=20, ge=1, le=100),
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
) -> LeaderboardResponse:
    """Get the monthly leaderboard with current user's rank."""
    lb_repo = LeaderboardRepository(db)
    user_repo = UserRepository(db)
    svc = LeaderboardService(lb_repo, user_repo)
    result = await svc.get_leaderboard(current_user.id, limit)

    entries = [
        LeaderboardEntry(
            rank=e["rank"],
            user_id=e["user_id"],
            full_name=e["username"],
            xp_earned=e["monthly_xp"],
            level=1,
        )
        for e in result["entries"]
    ]

    return LeaderboardResponse(
        entries=entries,
        user_rank=result.get("user_rank"),
        month=result["month"],
        year=result["year"],
        total_participants=len(entries),
    )
