"""Mistake repository — data access for mistake pattern tracking."""

from datetime import datetime, timezone, timedelta
from uuid import UUID

from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.mistake import MistakeLog
from app.repositories.base import BaseRepository

_RECURRING_THRESHOLD = 3


class MistakeRepository(BaseRepository[MistakeLog]):
    """Repository for MistakeLog with pattern detection queries."""

    def __init__(self, session: AsyncSession) -> None:
        """Initialize with a database session.

        Args:
            session: The async database session.
        """
        super().__init__(MistakeLog, session)

    async def get_by_type(
        self, user_id: UUID | str, mistake_type: str | None = None
    ) -> list[MistakeLog]:
        """Get user's mistakes, optionally filtered by type.

        Args:
            user_id: The user's primary key.
            mistake_type: Optional type filter.

        Returns:
            List of MistakeLog entries ordered by occurrence count descending.
        """
        stmt = select(MistakeLog).where(
            MistakeLog.user_id == str(user_id)
        )
        if mistake_type is not None:
            stmt = stmt.where(MistakeLog.mistake_type == mistake_type)
        stmt = stmt.order_by(MistakeLog.occurrence_count.desc())
        result = await self.session.execute(stmt)
        return list(result.scalars().all())

    async def get_recurring(
        self, user_id: UUID | str
    ) -> list[MistakeLog]:
        """Get recurring mistake patterns (occurrence_count >= 3).

        Args:
            user_id: The user's primary key.

        Returns:
            List of recurring MistakeLog entries.
        """
        stmt = (
            select(MistakeLog)
            .where(
                MistakeLog.user_id == str(user_id),
                MistakeLog.occurrence_count >= _RECURRING_THRESHOLD,
                MistakeLog.is_resolved.is_(False),
            )
            .order_by(MistakeLog.occurrence_count.desc())
        )
        result = await self.session.execute(stmt)
        return list(result.scalars().all())

    async def find_similar(
        self,
        user_id: UUID | str,
        mistake_type: str,
        original_text: str,
    ) -> MistakeLog | None:
        """Find an existing mistake entry matching type and original text.

        Used to increment occurrence_count instead of creating duplicates.

        Args:
            user_id: The user's primary key.
            mistake_type: The mistake type category.
            original_text: The original (incorrect) text.

        Returns:
            Matching MistakeLog, or None if no match.
        """
        stmt = select(MistakeLog).where(
            MistakeLog.user_id == str(user_id),
            MistakeLog.mistake_type == mistake_type,
            func.lower(MistakeLog.original_text) == original_text.lower(),
        )
        result = await self.session.execute(stmt)
        return result.scalar_one_or_none()

    async def increment_occurrence(
        self, mistake_id: UUID | str
    ) -> MistakeLog | None:
        """Increment occurrence count for an existing mistake.

        Args:
            mistake_id: The mistake log's primary key.

        Returns:
            Updated MistakeLog, or None if not found.
        """
        entry = await self.get_by_id(mistake_id)
        if entry is None:
            return None
        entry.occurrence_count += 1
        entry.last_seen_at = datetime.now(timezone.utc)
        entry.is_resolved = False
        await self.session.flush()
        return entry

    async def get_recent(
        self, user_id: UUID | str, days: int = 7
    ) -> list[MistakeLog]:
        """Get mistakes seen within the last N days.

        Args:
            user_id: The user's primary key.
            days: Number of days to look back.

        Returns:
            List of recent MistakeLog entries.
        """
        cutoff = datetime.now(timezone.utc) - timedelta(days=days)
        stmt = (
            select(MistakeLog)
            .where(
                MistakeLog.user_id == str(user_id),
                MistakeLog.last_seen_at >= cutoff,
            )
            .order_by(MistakeLog.last_seen_at.desc())
        )
        result = await self.session.execute(stmt)
        return list(result.scalars().all())

    async def mark_resolved(self, mistake_id: UUID | str) -> bool:
        """Mark a mistake as resolved.

        Args:
            mistake_id: The mistake log's primary key.

        Returns:
            True if marked resolved, False if not found.
        """
        entry = await self.get_by_id(mistake_id)
        if entry is None:
            return False
        entry.is_resolved = True
        await self.session.flush()
        return True
