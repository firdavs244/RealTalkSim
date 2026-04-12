"""Conversation session repository — data access for conversation sessions."""

from datetime import date, datetime, timezone
from uuid import UUID

from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.conversation import ConversationSession
from app.repositories.base import BaseRepository


class ConversationSessionRepository(BaseRepository[ConversationSession]):
    """Repository for ConversationSession with session lifecycle queries."""

    def __init__(self, session: AsyncSession) -> None:
        """Initialize with a database session.

        Args:
            session: The async database session.
        """
        super().__init__(ConversationSession, session)

    async def get_user_sessions(
        self,
        user_id: UUID | str,
        skip: int = 0,
        limit: int = 20,
    ) -> list[ConversationSession]:
        """Get a user's sessions ordered by newest first (paginated).

        Args:
            user_id: The user's primary key.
            skip: Number of records to skip.
            limit: Maximum number of records to return.

        Returns:
            List of ConversationSession instances.
        """
        stmt = (
            select(ConversationSession)
            .where(ConversationSession.user_id == str(user_id))
            .order_by(ConversationSession.created_at.desc())
            .offset(skip)
            .limit(limit)
        )
        result = await self.session.execute(stmt)
        return list(result.scalars().all())

    async def get_active_session(
        self, user_id: UUID | str
    ) -> ConversationSession | None:
        """Get the user's currently active session (at most 1).

        Args:
            user_id: The user's primary key.

        Returns:
            The active session, or None.
        """
        stmt = select(ConversationSession).where(
            ConversationSession.user_id == str(user_id),
            ConversationSession.status == "active",
        )
        result = await self.session.execute(stmt)
        return result.scalar_one_or_none()

    async def get_by_scenario(
        self, scenario_id: UUID | str
    ) -> list[ConversationSession]:
        """Get all sessions for a given scenario.

        Args:
            scenario_id: The scenario's primary key.

        Returns:
            List of sessions using this scenario.
        """
        stmt = select(ConversationSession).where(
            ConversationSession.scenario_id == str(scenario_id)
        )
        result = await self.session.execute(stmt)
        return list(result.scalars().all())

    async def count_completed(self, user_id: UUID | str) -> int:
        """Count a user's completed conversation sessions.

        Args:
            user_id: The user's primary key.

        Returns:
            Number of completed sessions.
        """
        stmt = (
            select(func.count())
            .select_from(ConversationSession)
            .where(
                ConversationSession.user_id == str(user_id),
                ConversationSession.status == "completed",
            )
        )
        result = await self.session.execute(stmt)
        return result.scalar_one()

    async def average_score(self, user_id: UUID | str) -> float:
        """Calculate the user's average final score across completed sessions.

        Args:
            user_id: The user's primary key.

        Returns:
            Average score as float, or 0.0 if no completed sessions.
        """
        stmt = (
            select(func.avg(ConversationSession.final_score))
            .where(
                ConversationSession.user_id == str(user_id),
                ConversationSession.status == "completed",
                ConversationSession.final_score.isnot(None),
            )
        )
        result = await self.session.execute(stmt)
        avg = result.scalar_one_or_none()
        return round(float(avg), 1) if avg is not None else 0.0

    async def get_completed_today(
        self, user_id: UUID | str
    ) -> list[ConversationSession]:
        """Get sessions completed today for daily counter tracking.

        Args:
            user_id: The user's primary key.

        Returns:
            List of sessions completed today.
        """
        today_start = datetime(
            *date.today().timetuple()[:3],
            tzinfo=timezone.utc,
        )
        stmt = select(ConversationSession).where(
            ConversationSession.user_id == str(user_id),
            ConversationSession.status == "completed",
            ConversationSession.ended_at >= today_start,
        )
        result = await self.session.execute(stmt)
        return list(result.scalars().all())

    async def abandon_active(self, user_id: UUID | str) -> bool:
        """Abandon the user's active session (if any).

        Args:
            user_id: The user's primary key.

        Returns:
            True if a session was abandoned, False if none was active.
        """
        active = await self.get_active_session(user_id)
        if active is None:
            return False
        active.status = "abandoned"
        active.ended_at = datetime.now(timezone.utc)
        await self.session.flush()
        return True
