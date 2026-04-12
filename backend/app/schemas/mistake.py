"""Mistake request and response schemas."""

from pydantic import BaseModel, ConfigDict


class MistakeEntry(BaseModel):
    """Single mistake log entry."""

    id: str
    mistake_type: str
    original_text: str
    corrected_text: str
    explanation: str
    explanation_uz: str | None = None
    occurrence_count: int
    is_resolved: bool

    model_config = ConfigDict(from_attributes=True)


class MistakeListResponse(BaseModel):
    """Mistakes grouped by type."""

    mistakes: list[MistakeEntry]
    total: int


class MistakePatternResponse(BaseModel):
    """Recurring mistake patterns (3+ occurrences)."""

    patterns: list[MistakeEntry]
    total: int
