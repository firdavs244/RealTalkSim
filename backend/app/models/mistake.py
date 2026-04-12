"""Mistake model — recurring error pattern tracking."""

from datetime import datetime

from sqlalchemy import (
    Boolean,
    DateTime,
    ForeignKey,
    Index,
    Integer,
    String,
    Text,
    func,
)
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.models.base import Base, TimestampMixin


class MistakeLog(TimestampMixin, Base):
    """Tracks a recurring mistake to identify patterns.

    Mistakes are categorized by type (from MISTAKE_TYPES constant).
    The occurrence_count increments when the same mistake type recurs.
    """

    __tablename__ = "mistake_logs"
    __table_args__ = (
        Index("ix_mistake_user_type", "user_id", "mistake_type"),
    )

    user_id: Mapped[str] = mapped_column(
        String(36), ForeignKey("users.id"), nullable=False, index=True
    )

    mistake_type: Mapped[str] = mapped_column(
        String(30), nullable=False, index=True
    )
    original_text: Mapped[str] = mapped_column(Text, nullable=False)
    corrected_text: Mapped[str] = mapped_column(Text, nullable=False)
    explanation: Mapped[str] = mapped_column(Text, nullable=False)
    explanation_uz: Mapped[str | None] = mapped_column(
        Text, nullable=True, default=None
    )

    # Pattern tracking
    occurrence_count: Mapped[int] = mapped_column(
        Integer, nullable=False, default=1
    )
    is_resolved: Mapped[bool] = mapped_column(
        Boolean, nullable=False, default=False
    )

    first_seen_at: Mapped[datetime] = mapped_column(
        DateTime(),
        server_default=func.now(),
        default=lambda: __import__("datetime").datetime.now(
            __import__("datetime").timezone.utc
        ),
    )
    last_seen_at: Mapped[datetime] = mapped_column(
        DateTime(),
        server_default=func.now(),
        default=lambda: __import__("datetime").datetime.now(
            __import__("datetime").timezone.utc
        ),
    )

    # Relationships
    user: Mapped["User"] = relationship("User", back_populates="mistakes")
