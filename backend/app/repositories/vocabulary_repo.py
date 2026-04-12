"""Vocabulary repository — data access for user vocabulary mastery."""

from datetime import datetime, timezone
from uuid import UUID

from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.constants import (
    MASTERY_DECREMENT_INCORRECT,
    MASTERY_INCREMENT_CORRECT,
    MASTERY_MAX,
    MASTERY_MIN,
    MASTERY_THRESHOLD_MASTERED,
)
from app.models.vocabulary import UserVocabulary
from app.repositories.base import BaseRepository


class VocabularyRepository(BaseRepository[UserVocabulary]):
    """Repository for UserVocabulary with mastery tracking queries."""

    def __init__(self, session: AsyncSession) -> None:
        """Initialize with a database session.

        Args:
            session: The async database session.
        """
        super().__init__(UserVocabulary, session)

    async def get_user_words(
        self,
        user_id: UUID | str,
        search: str | None = None,
        skip: int = 0,
        limit: int = 100,
    ) -> list[UserVocabulary]:
        """Get a user's vocabulary list with optional search.

        Args:
            user_id: The user's primary key.
            search: Optional word text to search for (case-insensitive).
            skip: Number of records to skip.
            limit: Maximum number of records to return.

        Returns:
            List of UserVocabulary instances.
        """
        stmt = select(UserVocabulary).where(
            UserVocabulary.user_id == str(user_id)
        )
        if search is not None:
            stmt = stmt.where(
                func.lower(UserVocabulary.word).contains(search.lower())
            )
        stmt = stmt.order_by(UserVocabulary.word).offset(skip).limit(limit)
        result = await self.session.execute(stmt)
        return list(result.scalars().all())

    async def get_user_word(
        self, user_id: UUID | str, word: str
    ) -> UserVocabulary | None:
        """Get a specific word for a user.

        Args:
            user_id: The user's primary key.
            word: The word text (case-insensitive).

        Returns:
            The UserVocabulary instance, or None.
        """
        stmt = select(UserVocabulary).where(
            UserVocabulary.user_id == str(user_id),
            func.lower(UserVocabulary.word) == word.lower(),
        )
        result = await self.session.execute(stmt)
        return result.scalar_one_or_none()

    async def get_weak_words(
        self,
        user_id: UUID | str,
        threshold: int = MASTERY_THRESHOLD_MASTERED,
        limit: int = 10,
    ) -> list[UserVocabulary]:
        """Get words with mastery below threshold (weakest first).

        Args:
            user_id: The user's primary key.
            threshold: Mastery level ceiling (default: MASTERY_THRESHOLD_MASTERED).
            limit: Maximum number of words to return.

        Returns:
            List of weak UserVocabulary entries, weakest first.
        """
        stmt = (
            select(UserVocabulary)
            .where(
                UserVocabulary.user_id == str(user_id),
                UserVocabulary.mastery_level < threshold,
            )
            .order_by(UserVocabulary.mastery_level.asc())
            .limit(limit)
        )
        result = await self.session.execute(stmt)
        return list(result.scalars().all())

    async def count_mastered(self, user_id: UUID | str) -> int:
        """Count words with mastery >= MASTERY_THRESHOLD_MASTERED.

        Args:
            user_id: The user's primary key.

        Returns:
            Number of mastered words.
        """
        stmt = (
            select(func.count())
            .select_from(UserVocabulary)
            .where(
                UserVocabulary.user_id == str(user_id),
                UserVocabulary.mastery_level >= MASTERY_THRESHOLD_MASTERED,
            )
        )
        result = await self.session.execute(stmt)
        return result.scalar_one()

    async def update_mastery_correct(
        self, user_id: UUID | str, word: str
    ) -> UserVocabulary | None:
        """Increment correct count and raise mastery for a word.

        Args:
            user_id: The user's primary key.
            word: The word text.

        Returns:
            Updated UserVocabulary, or None if word not found.
        """
        entry = await self.get_user_word(user_id, word)
        if entry is None:
            return None
        entry.times_correct += 1
        entry.usage_count += 1
        entry.mastery_level = min(
            entry.mastery_level + MASTERY_INCREMENT_CORRECT, MASTERY_MAX
        )
        entry.last_practiced = datetime.now(timezone.utc)
        await self.session.flush()
        return entry

    async def update_mastery_incorrect(
        self, user_id: UUID | str, word: str
    ) -> UserVocabulary | None:
        """Increment incorrect count and lower mastery for a word.

        Args:
            user_id: The user's primary key.
            word: The word text.

        Returns:
            Updated UserVocabulary, or None if word not found.
        """
        entry = await self.get_user_word(user_id, word)
        if entry is None:
            return None
        entry.times_incorrect += 1
        entry.mastery_level = max(
            entry.mastery_level - MASTERY_DECREMENT_INCORRECT, MASTERY_MIN
        )
        entry.last_practiced = datetime.now(timezone.utc)
        await self.session.flush()
        return entry

    async def bulk_create(
        self, entries: list[dict[str, object]]
    ) -> list[UserVocabulary]:
        """Create multiple vocabulary entries at once.

        Skips duplicates (same user_id + word) silently.

        Args:
            entries: List of dicts with UserVocabulary field values.

        Returns:
            List of created UserVocabulary instances.
        """
        created: list[UserVocabulary] = []
        for entry_data in entries:
            user_id = str(entry_data["user_id"])
            word = str(entry_data["word"])
            existing = await self.get_user_word(user_id, word)
            if existing is not None:
                continue
            vocab = await self.create(entry_data)
            created.append(vocab)
        return created
