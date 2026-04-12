"""Mistake service — manages mistake logging and pattern detection."""

from datetime import datetime, timezone

from app.repositories.mistake_repo import MistakeRepository


class MistakeService:
    """Logs mistakes and detects recurring patterns."""

    def __init__(self, mistake_repo: MistakeRepository) -> None:
        """Initialize with a MistakeRepository.

        Args:
            mistake_repo: Repository for mistake data access.
        """
        self._repo = mistake_repo

    async def log_mistakes(
        self, user_id: str, detected_mistakes: list[dict[str, str]]
    ) -> None:
        """Log detected mistakes, incrementing count for recurring ones.

        Args:
            user_id: The user's ID.
            detected_mistakes: List of dicts with type, original, corrected, explanation.
        """
        for mistake in detected_mistakes:
            m_type = mistake.get("type", "")
            original = mistake.get("original", "")
            corrected = mistake.get("corrected", "")
            explanation = mistake.get("explanation", "")

            if not m_type or not original:
                continue

            existing = await self._repo.find_similar(user_id, m_type, original)
            if existing is not None:
                await self._repo.increment_occurrence(existing.id)
            else:
                await self._repo.create({
                    "user_id": user_id,
                    "mistake_type": m_type,
                    "original_text": original,
                    "corrected_text": corrected,
                    "explanation": explanation,
                })

    async def get_mistake_journal(
        self, user_id: str
    ) -> dict[str, object]:
        """Get mistakes grouped by type with occurrence counts.

        Args:
            user_id: The user's ID.

        Returns:
            Dict with mistakes list and total count.
        """
        mistakes = await self._repo.get_by_type(user_id)
        return {
            "mistakes": mistakes,
            "total": len(mistakes),
        }

    async def get_recurring_patterns(
        self, user_id: str
    ) -> dict[str, object]:
        """Get mistakes with 3+ occurrences.

        Args:
            user_id: The user's ID.

        Returns:
            Dict with patterns list and total count.
        """
        patterns = await self._repo.get_recurring(user_id)
        return {
            "patterns": patterns,
            "total": len(patterns),
        }

    async def mark_resolved(self, mistake_id: str) -> bool:
        """Mark a mistake as resolved.

        Args:
            mistake_id: The mistake log's primary key.

        Returns:
            True if marked, False if not found.
        """
        return await self._repo.mark_resolved(mistake_id)
