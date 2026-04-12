"""Leaderboard service — manages monthly leaderboard rankings."""

from datetime import date, datetime, timezone

from app.core.logging_config import get_logger
from app.repositories.leaderboard_repo import LeaderboardRepository
from app.repositories.user_repo import UserRepository

logger = get_logger(__name__)


class LeaderboardService:
    """Manages monthly leaderboard entries, rankings, and resets."""

    def __init__(
        self,
        leaderboard_repo: LeaderboardRepository,
        user_repo: UserRepository,
    ) -> None:
        """Initialize with required repositories.

        Args:
            leaderboard_repo: Leaderboard repository.
            user_repo: User repository.
        """
        self._lb_repo = leaderboard_repo
        self._user_repo = user_repo

    async def get_leaderboard(
        self, user_id: str, limit: int = 20
    ) -> dict[str, object]:
        """Get the monthly leaderboard with the requesting user's rank.

        Args:
            user_id: The requesting user's ID.
            limit: Maximum number of entries.

        Returns:
            Dict with entries list and user_rank.
        """
        today = date.today()
        year = today.year
        month = today.month

        entries = await self._lb_repo.get_monthly_leaderboard(month, year, limit)
        user_rank = await self._lb_repo.get_user_rank(user_id, month, year)

        results: list[dict[str, object]] = []
        for idx, entry in enumerate(entries, start=1):
            user = await self._user_repo.get_by_id(entry.user_id)
            results.append({
                "rank": idx,
                "user_id": entry.user_id,
                "username": user.full_name if user else "Unknown",
                "monthly_xp": entry.xp_earned_this_month,
            })

        return {
            "entries": results,
            "user_rank": user_rank,
            "year": year,
            "month": month,
        }

    async def add_monthly_xp(
        self,
        user_id: str,
        xp_amount: int,
    ) -> None:
        """Increment a user's monthly leaderboard entry.

        Args:
            user_id: The user ID.
            xp_amount: XP to add.
        """
        await self._lb_repo.get_or_create_entry(user_id)
        await self._lb_repo.increment_monthly_xp(user_id, xp_amount)
        logger.debug("Added %d XP to leaderboard for user %s", xp_amount, user_id)
