"""Vocabulary model — per-user word mastery tracking."""

from datetime import datetime

from sqlalchemy import DateTime, ForeignKey, Integer, String, Text, UniqueConstraint
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.models.base import Base, TimestampMixin


class UserVocabulary(TimestampMixin, Base):
    """Tracks a word a user has encountered and their mastery level.

    Mastery ranges from 0-100. Words are unique per user.
    """

    __tablename__ = "user_vocabularies"
    __table_args__ = (
        UniqueConstraint("user_id", "word", name="uq_user_word"),
    )

    user_id: Mapped[str] = mapped_column(
        String(36), ForeignKey("users.id"), nullable=False, index=True
    )
    word: Mapped[str] = mapped_column(String(100), nullable=False)
    translation: Mapped[str] = mapped_column(String(200), nullable=False)
    example_sentence: Mapped[str | None] = mapped_column(
        Text, nullable=True, default=None
    )

    # Mastery tracking
    mastery_level: Mapped[int] = mapped_column(
        Integer, nullable=False, default=0
    )
    times_correct: Mapped[int] = mapped_column(
        Integer, nullable=False, default=0
    )
    times_incorrect: Mapped[int] = mapped_column(
        Integer, nullable=False, default=0
    )
    usage_count: Mapped[int] = mapped_column(
        Integer, nullable=False, default=0
    )

    # Context
    source_environment: Mapped[str | None] = mapped_column(
        String(50), nullable=True, default=None
    )
    last_practiced: Mapped[datetime | None] = mapped_column(
        DateTime(), nullable=True, default=None
    )

    # Relationships
    user: Mapped["User"] = relationship("User", back_populates="vocabularies")
