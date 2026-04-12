"""Conversation turn repository — data access for individual turns."""

from uuid import UUID

from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.conversation import ConversationTurn
from app.repositories.base import BaseRepository


class ConversationTurnRepository(BaseRepository[ConversationTurn]):
    """Repository for ConversationTurn with turn-ordering queries."""

    def __init__(self, session: AsyncSession) -> None:
        """Initialize with a database session.

        Args:
            session: The async database session.
        """
        super().__init__(ConversationTurn, session)

    async def get_session_turns(
        self, session_id: UUID | str
    ) -> list[ConversationTurn]:
        """Get all turns for a session ordered by turn number.

        Args:
            session_id: The conversation session's primary key.

        Returns:
            List of turns in chronological order.
        """
        stmt = (
            select(ConversationTurn)
            .where(ConversationTurn.session_id == str(session_id))
            .order_by(ConversationTurn.turn_number.asc())
        )
        result = await self.session.execute(stmt)
        return list(result.scalars().all())

    async def get_latest_turn(
        self, session_id: UUID | str
    ) -> ConversationTurn | None:
        """Get the most recent turn in a session.

        Args:
            session_id: The conversation session's primary key.

        Returns:
            The latest turn, or None if no turns exist.
        """
        stmt = (
            select(ConversationTurn)
            .where(ConversationTurn.session_id == str(session_id))
            .order_by(ConversationTurn.turn_number.desc())
            .limit(1)
        )
        result = await self.session.execute(stmt)
        return result.scalar_one_or_none()

    async def count_turns(self, session_id: UUID | str) -> int:
        """Count turns in a session.

        Args:
            session_id: The conversation session's primary key.

        Returns:
            Total number of turns.
        """
        stmt = (
            select(func.count())
            .select_from(ConversationTurn)
            .where(ConversationTurn.session_id == str(session_id))
        )
        result = await self.session.execute(stmt)
        return result.scalar_one()
