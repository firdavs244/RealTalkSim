"""Mission repository — data access for daily missions and user progress."""

from datetime import date, datetime, timezone
from uuid import UUID

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.mission import DailyMission, UserMission
from app.repositories.base import BaseRepository


class MissionRepository(BaseRepository[DailyMission]):
    """Repository for DailyMission with daily scheduling queries."""

    def __init__(self, session: AsyncSession) -> None:
        """Initialize with a database session.

        Args:
            session: The async database session.
        """
        super().__init__(DailyMission, session)

    async def get_today_missions(
        self, today: date | None = None
    ) -> list[DailyMission]:
        """Get missions active for today.

        Args:
            today: Override date (defaults to today).

        Returns:
            List of today's DailyMission instances.
        """
        target_date = today or date.today()
        stmt = select(DailyMission).where(
            DailyMission.active_date == target_date,
            DailyMission.is_premium.is_(False),
        )
        result = await self.session.execute(stmt)
        free_missions = list(result.scalars().all())

        stmt_premium = select(DailyMission).where(
            DailyMission.active_date == target_date,
            DailyMission.is_premium.is_(True),
        )
        result_premium = await self.session.execute(stmt_premium)
        premium_missions = list(result_premium.scalars().all())

        return free_missions + premium_missions

    async def get_user_mission_status(
        self, user_id: UUID | str, mission_id: UUID | str
    ) -> UserMission | None:
        """Get a user's progress on a specific mission.

        Args:
            user_id: The user's primary key.
            mission_id: The mission's primary key.

        Returns:
            UserMission instance, or None if user hasn't started it.
        """
        stmt = select(UserMission).where(
            UserMission.user_id == str(user_id),
            UserMission.mission_id == str(mission_id),
        )
        result = await self.session.execute(stmt)
        return result.scalar_one_or_none()

    async def get_user_missions_today(
        self, user_id: UUID | str, today: date | None = None
    ) -> list[tuple[DailyMission, UserMission | None]]:
        """Get today's missions with user's completion status.

        Args:
            user_id: The user's primary key.
            today: Override date (defaults to today).

        Returns:
            List of (DailyMission, UserMission or None) tuples.
        """
        missions = await self.get_today_missions(today)
        result: list[tuple[DailyMission, UserMission | None]] = []
        for mission in missions:
            user_mission = await self.get_user_mission_status(
                user_id, mission.id
            )
            result.append((mission, user_mission))
        return result

    async def complete_mission(
        self, user_id: UUID | str, mission_id: UUID | str
    ) -> UserMission:
        """Mark a mission as completed for a user.

        Creates a UserMission record if it doesn't exist.

        Args:
            user_id: The user's primary key.
            mission_id: The mission's primary key.

        Returns:
            The completed UserMission instance.
        """
        user_mission = await self.get_user_mission_status(user_id, mission_id)
        if user_mission is not None:
            user_mission.completed = True
            user_mission.completed_at = datetime.now(timezone.utc)
            await self.session.flush()
            return user_mission

        new_um = UserMission(
            user_id=str(user_id),
            mission_id=str(mission_id),
            completed=True,
            completed_at=datetime.now(timezone.utc),
        )
        self.session.add(new_um)
        await self.session.flush()
        await self.session.refresh(new_um)
        return new_um

    async def missions_exist_for_date(
        self, target_date: date
    ) -> bool:
        """Check if missions already exist for a given date.

        Args:
            target_date: The date to check.

        Returns:
            True if missions exist, False otherwise.
        """
        stmt = select(DailyMission).where(
            DailyMission.active_date == target_date
        ).limit(1)
        result = await self.session.execute(stmt)
        return result.scalar_one_or_none() is not None
