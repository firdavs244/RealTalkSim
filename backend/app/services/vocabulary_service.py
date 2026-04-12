"""Vocabulary service — manages user word mastery and statistics."""

from datetime import datetime, timezone

from app.core.constants import (
    MASTERY_DECREMENT_INCORRECT,
    MASTERY_INCREMENT_CORRECT,
    MASTERY_MAX,
    MASTERY_MIN,
    MASTERY_THRESHOLD_MASTERED,
)
from app.repositories.vocabulary_repo import VocabularyRepository


class VocabularyService:
    """Manages vocabulary mastery tracking and statistics."""

    def __init__(self, vocab_repo: VocabularyRepository) -> None:
        """Initialize with a VocabularyRepository.

        Args:
            vocab_repo: Repository for vocabulary data access.
        """
        self._repo = vocab_repo

    async def get_user_vocabulary(
        self,
        user_id: str,
        search_query: str | None = None,
        mastery_filter: str | None = None,
    ) -> dict[str, object]:
        """Get user's vocabulary list with optional filtering.

        Args:
            user_id: The user's ID.
            search_query: Optional text search filter.
            mastery_filter: Optional filter: "all", "mastered", "learning", "new".

        Returns:
            Dict with words list and summary stats.
        """
        words = await self._repo.get_user_words(user_id, search=search_query)

        if mastery_filter == "mastered":
            words = [w for w in words if w.mastery_level >= MASTERY_THRESHOLD_MASTERED]
        elif mastery_filter == "learning":
            words = [w for w in words if 0 < w.mastery_level < MASTERY_THRESHOLD_MASTERED]
        elif mastery_filter == "new":
            words = [w for w in words if w.mastery_level == 0]

        mastered = sum(1 for w in words if w.mastery_level >= MASTERY_THRESHOLD_MASTERED)
        learning = len(words) - mastered

        return {
            "words": words,
            "total": len(words),
            "mastered": mastered,
            "learning": learning,
        }

    async def update_mastery_batch(
        self,
        user_id: str,
        words_used: list[str],
        words_missed: list[str],
        environment: str,
    ) -> None:
        """Update mastery for words used and missed in a conversation.

        Creates new vocabulary entries for first-time words.

        Args:
            user_id: The user's ID.
            words_used: Words the user used correctly.
            words_missed: Words the user missed.
            environment: The conversation environment (for context).
        """
        for word in words_used:
            existing = await self._repo.get_user_word(user_id, word)
            if existing is None:
                await self._repo.create({
                    "user_id": user_id,
                    "word": word,
                    "translation": "",
                    "mastery_level": MASTERY_INCREMENT_CORRECT,
                    "times_correct": 1,
                    "usage_count": 1,
                    "source_environment": environment,
                    "last_practiced": datetime.now(timezone.utc),
                })
            else:
                await self._repo.update_mastery_correct(user_id, word)

        for word in words_missed:
            existing = await self._repo.get_user_word(user_id, word)
            if existing is None:
                await self._repo.create({
                    "user_id": user_id,
                    "word": word,
                    "translation": "",
                    "mastery_level": MASTERY_MIN,
                    "times_incorrect": 1,
                    "source_environment": environment,
                    "last_practiced": datetime.now(timezone.utc),
                })
            else:
                await self._repo.update_mastery_incorrect(user_id, word)

    async def get_vocabulary_stats(self, user_id: str) -> dict[str, object]:
        """Get comprehensive vocabulary statistics.

        Args:
            user_id: The user's ID.

        Returns:
            Dict with total, mastered, learning, most_missed, improving.
        """
        all_words = await self._repo.get_user_words(user_id)
        total = len(all_words)
        mastered = sum(1 for w in all_words if w.mastery_level >= MASTERY_THRESHOLD_MASTERED)
        learning = total - mastered

        sorted_by_incorrect = sorted(
            all_words, key=lambda w: w.times_incorrect, reverse=True
        )
        most_missed = [w.word for w in sorted_by_incorrect[:5] if w.times_incorrect > 0]

        sorted_by_mastery = sorted(
            [w for w in all_words if w.mastery_level > 0 and w.mastery_level < MASTERY_THRESHOLD_MASTERED],
            key=lambda w: w.mastery_level,
            reverse=True,
        )
        improving = [w.word for w in sorted_by_mastery[:5]]

        return {
            "total": total,
            "mastered": mastered,
            "learning": learning,
            "most_missed": most_missed,
            "improving": improving,
        }

    async def get_weak_words(
        self, user_id: str, limit: int = 10
    ) -> list[str]:
        """Get the user's weakest words for AI scenario tailoring.

        Args:
            user_id: The user's ID.
            limit: Maximum words to return.

        Returns:
            List of weak word strings.
        """
        weak = await self._repo.get_weak_words(user_id, limit=limit)
        return [w.word for w in weak]
