"""Vocabulary request and response schemas."""

from datetime import datetime

from pydantic import BaseModel, ConfigDict


class WordResponse(BaseModel):
    """Single vocabulary word with mastery data."""

    id: str
    word: str
    translation: str
    example_sentence: str | None = None
    mastery_level: int
    times_correct: int
    times_incorrect: int
    usage_count: int
    source_environment: str | None = None
    last_practiced: datetime | None = None

    model_config = ConfigDict(from_attributes=True)


class VocabularyListResponse(BaseModel):
    """User's vocabulary list with stats."""

    words: list[WordResponse]
    total: int
    mastered: int
    learning: int


class VocabularyStatsResponse(BaseModel):
    """Vocabulary statistics summary."""

    total: int
    mastered: int
    learning: int
    most_missed: list[str]
    improving: list[str]
