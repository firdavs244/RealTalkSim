"""Career models — rank progression and promotion history."""

from datetime import datetime

from sqlalchemy import Boolean, DateTime, ForeignKey, Integer, JSON, String, Text
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.models.base import Base, TimestampMixin, utc_now


class CareerRank(TimestampMixin, Base):
    """A career rank level with requirements for promotion.

    Eight ranks from Intern to CEO, each with conversation count,
    score threshold, CEFR level, and unlock requirements.
    """

    __tablename__ = "career_ranks"

    name: Mapped[str] = mapped_column(String(50), nullable=False, unique=True)
    level_order: Mapped[int] = mapped_column(Integer, nullable=False, unique=True)
    required_conversations: Mapped[int] = mapped_column(Integer, nullable=False, default=0)
    min_score_threshold: Mapped[int] = mapped_column(Integer, nullable=False, default=50)
    required_cefr: Mapped[str] = mapped_column(String(5), nullable=False, default="A1")
    unlocked_environments: Mapped[list | None] = mapped_column(JSON, nullable=True)
    unlocked_scenario_types: Mapped[list | None] = mapped_column(JSON, nullable=True)
    badge_icon: Mapped[str] = mapped_column(String(10), nullable=False, default="📋")
    is_premium_required: Mapped[bool] = mapped_column(Boolean, nullable=False, default=False)


class CareerHistory(TimestampMixin, Base):
    """Records each promotion event for a user."""

    __tablename__ = "career_history"

    user_id: Mapped[str] = mapped_column(
        String(36), ForeignKey("users.id"), nullable=False, index=True
    )
    from_rank_id: Mapped[str] = mapped_column(
        String(36), ForeignKey("career_ranks.id"), nullable=False
    )
    to_rank_id: Mapped[str] = mapped_column(
        String(36), ForeignKey("career_ranks.id"), nullable=False
    )
    promoted_at: Mapped[datetime] = mapped_column(
        DateTime(), nullable=False, default=utc_now
    )

    user: Mapped["User"] = relationship("User", foreign_keys=[user_id])
    from_rank: Mapped["CareerRank"] = relationship("CareerRank", foreign_keys=[from_rank_id])
    to_rank: Mapped["CareerRank"] = relationship("CareerRank", foreign_keys=[to_rank_id])
