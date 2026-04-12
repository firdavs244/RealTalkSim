"""User repository — data access for user-related operations."""

from datetime import date
from uuid import UUID

from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.exceptions import NotFoundException
from app.models.user import User
from app.repositories.base import BaseRepository

_VALID_DAILY_COUNTERS = {
    "conversations": "daily_conversations_used",
    "pvp": "daily_pvp_used",
    "speaking": "daily_speaking_used",
}


class UserRepository(BaseRepository[User]):
    """Repository for User model with domain-specific query methods."""

    def __init__(self, session: AsyncSession) -> None:
        """Initialize with a database session.

        Args:
            session: The async database session.
        """
        super().__init__(User, session)

    async def get_by_email(self, email: str) -> User | None:
        """Find a user by email address (case-insensitive).

        Args:
            email: The email address to search for.

        Returns:
            The User instance, or None if not found.
        """
        stmt = select(User).where(func.lower(User.email) == email.lower())
        result = await self.session.execute(stmt)
        return result.scalar_one_or_none()

    async def update_xp(self, user_id: UUID | str, xp_delta: int) -> User:
        """Add (or subtract) XP from a user.

        Args:
            user_id: The user's primary key.
            xp_delta: Amount of XP to add (positive) or remove (negative).

        Returns:
            The updated User instance.

        Raises:
            NotFoundException: If the user does not exist.
        """
        user = await self.get_by_id(user_id)
        if user is None:
            raise NotFoundException("User not found")
        user.xp = max(0, user.xp + xp_delta)
        await self.session.flush()
        await self.session.refresh(user)
        return user

    async def update_level(
        self, user_id: UUID | str, new_level: int
    ) -> User:
        """Set a user's level.

        Args:
            user_id: The user's primary key.
            new_level: The new level value.

        Returns:
            The updated User instance.

        Raises:
            NotFoundException: If the user does not exist.
        """
        user = await self.get_by_id(user_id)
        if user is None:
            raise NotFoundException("User not found")
        user.level = new_level
        await self.session.flush()
        await self.session.refresh(user)
        return user

    async def update_streak(
        self, user_id: UUID | str, new_streak: int, active_date: date
    ) -> User:
        """Update the user's streak count and last active date.

        Args:
            user_id: The user's primary key.
            new_streak: The new streak day count.
            active_date: The date to set as last_active_date.

        Returns:
            The updated User instance.

        Raises:
            NotFoundException: If the user does not exist.
        """
        user = await self.get_by_id(user_id)
        if user is None:
            raise NotFoundException("User not found")
        user.streak_days = new_streak
        user.last_active_date = active_date
        await self.session.flush()
        await self.session.refresh(user)
        return user

    async def reset_daily_counters(
        self, user_id: UUID | str, today: date
    ) -> User:
        """Reset daily usage counters and set the usage date.

        Args:
            user_id: The user's primary key.
            today: The current date to assign as daily_usage_date.

        Returns:
            The updated User instance.

        Raises:
            NotFoundException: If the user does not exist.
        """
        user = await self.get_by_id(user_id)
        if user is None:
            raise NotFoundException("User not found")
        user.daily_conversations_used = 0
        user.daily_pvp_used = 0
        user.daily_speaking_used = 0
        user.daily_usage_date = today
        await self.session.flush()
        await self.session.refresh(user)
        return user

    async def increment_daily_counter(
        self, user_id: UUID | str, counter_name: str
    ) -> User:
        """Increment one daily usage counter by 1.

        Args:
            user_id: The user's primary key.
            counter_name: One of 'conversations', 'pvp', 'speaking'.

        Returns:
            The updated User instance.

        Raises:
            NotFoundException: If the user does not exist.
            ValueError: If counter_name is not valid.
        """
        if counter_name not in _VALID_DAILY_COUNTERS:
            raise ValueError(
                f"Invalid counter name '{counter_name}'. "
                f"Must be one of: {list(_VALID_DAILY_COUNTERS.keys())}"
            )
        user = await self.get_by_id(user_id)
        if user is None:
            raise NotFoundException("User not found")
        attr_name = _VALID_DAILY_COUNTERS[counter_name]
        current_value: int = getattr(user, attr_name)
        setattr(user, attr_name, current_value + 1)
        await self.session.flush()
        await self.session.refresh(user)
        return user

    async def get_leaderboard(self, limit: int = 10) -> list[User]:
        """Get top users ordered by XP descending.

        Args:
            limit: Maximum number of users to return.

        Returns:
            List of User instances ordered by XP (highest first).
        """
        stmt = select(User).order_by(User.xp.desc()).limit(limit)
        result = await self.session.execute(stmt)
        return list(result.scalars().all())

    async def get_user_rank(self, user_id: UUID | str) -> int | None:
        """Get a user's rank based on total XP.

        Rank is 1-based (1 = highest XP). Users with equal XP
        receive the same rank.

        Args:
            user_id: The user's primary key.

        Returns:
            The user's rank, or None if user not found.
        """
        user = await self.get_by_id(user_id)
        if user is None:
            return None
        stmt = select(func.count()).select_from(User).where(User.xp > user.xp)
        result = await self.session.execute(stmt)
        users_above: int = result.scalar_one()
        return users_above + 1
