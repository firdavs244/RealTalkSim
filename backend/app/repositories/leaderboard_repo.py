"""Leaderboard repository — data access for monthly XP snapshots."""

from datetime import date, datetime, timezone
from uuid import UUID

from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.leaderboard import LeaderboardSnapshot
from app.repositories.base import BaseRepository


class LeaderboardRepository(BaseRepository[LeaderboardSnapshot]):
    """Repository for LeaderboardSnapshot with ranking queries."""

    def __init__(self, session: AsyncSession) -> None:
        """Initialize with a database session.

        Args:
            session: The async database session.
        """
        super().__init__(LeaderboardSnapshot, session)

    async def get_monthly_leaderboard(
        self,
        month: int | None = None,
        year: int | None = None,
        limit: int = 20,
    ) -> list[LeaderboardSnapshot]:
        """Get the leaderboard for a given month, ordered by XP descending.

        Args:
            month: Month number (1-12). Defaults to current month.
            year: Year. Defaults to current year.
            limit: Maximum entries to return.

        Returns:
            List of LeaderboardSnapshot sorted by xp_earned_this_month DESC.
        """
        today = date.today()
        target_month = month or today.month
        target_year = year or today.year
        stmt = (
            select(LeaderboardSnapshot)
            .where(
                LeaderboardSnapshot.month == target_month,
                LeaderboardSnapshot.year == target_year,
            )
            .order_by(LeaderboardSnapshot.xp_earned_this_month.desc())
            .limit(limit)
        )
        result = await self.session.execute(stmt)
        return list(result.scalars().all())

    async def get_or_create_entry(
        self, user_id: UUID | str, month: int | None = None, year: int | None = None
    ) -> LeaderboardSnapshot:
        """Get or create a user's leaderboard entry for the given month.

        Args:
            user_id: The user's primary key.
            month: Month number (1-12). Defaults to current month.
            year: Year. Defaults to current year.

        Returns:
            The existing or newly created LeaderboardSnapshot.
        """
        today = date.today()
        target_month = month or today.month
        target_year = year or today.year
        uid = str(user_id)

        stmt = select(LeaderboardSnapshot).where(
            LeaderboardSnapshot.user_id == uid,
            LeaderboardSnapshot.month == target_month,
            LeaderboardSnapshot.year == target_year,
        )
        result = await self.session.execute(stmt)
        entry = result.scalar_one_or_none()

        if entry is not None:
            return entry

        new_entry = LeaderboardSnapshot(
            user_id=uid,
            month=target_month,
            year=target_year,
            xp_earned_this_month=0,
        )
        self.session.add(new_entry)
        await self.session.flush()
        await self.session.refresh(new_entry)
        return new_entry

    async def increment_monthly_xp(
        self, user_id: UUID | str, xp_amount: int
    ) -> LeaderboardSnapshot:
        """Add XP to the user's current month leaderboard entry.

        Args:
            user_id: The user's primary key.
            xp_amount: Amount of XP to add.

        Returns:
            Updated LeaderboardSnapshot.
        """
        entry = await self.get_or_create_entry(user_id)
        entry.xp_earned_this_month += xp_amount
        await self.session.flush()
        return entry

    async def get_user_rank(
        self,
        user_id: UUID | str,
        month: int | None = None,
        year: int | None = None,
    ) -> int | None:
        """Get a user's rank for the given month.

        Args:
            user_id: The user's primary key.
            month: Month number. Defaults to current.
            year: Year. Defaults to current.

        Returns:
            1-based rank, or None if user has no entry.
        """
        today = date.today()
        target_month = month or today.month
        target_year = year or today.year
        uid = str(user_id)

        stmt = select(LeaderboardSnapshot).where(
            LeaderboardSnapshot.user_id == uid,
            LeaderboardSnapshot.month == target_month,
            LeaderboardSnapshot.year == target_year,
        )
        result = await self.session.execute(stmt)
        entry = result.scalar_one_or_none()
        if entry is None:
            return None

        count_stmt = (
            select(func.count())
            .select_from(LeaderboardSnapshot)
            .where(
                LeaderboardSnapshot.month == target_month,
                LeaderboardSnapshot.year == target_year,
                LeaderboardSnapshot.xp_earned_this_month
                > entry.xp_earned_this_month,
            )
        )
        count_result = await self.session.execute(count_stmt)
        users_above: int = count_result.scalar_one()
        return users_above + 1
