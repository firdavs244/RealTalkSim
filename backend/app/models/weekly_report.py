"""Weekly report model — stores generated weekly analytics for users."""

from datetime import date, datetime

from sqlalchemy import Boolean, Date, DateTime, Float, Integer, JSON, String, Text
from sqlalchemy.orm import Mapped, mapped_column

from app.models.base import Base, TimestampMixin, utc_now

from sqlalchemy import ForeignKey, UniqueConstraint


class WeeklyReport(TimestampMixin, Base):
    """A weekly analytics report for a user (Monday–Sunday)."""

    __tablename__ = "weekly_reports"
    __table_args__ = (
        UniqueConstraint("user_id", "week_start", name="uq_user_week"),
    )

    user_id: Mapped[str] = mapped_column(
        String(36), ForeignKey("users.id"), nullable=False, index=True
    )
    week_start: Mapped[date] = mapped_column(Date, nullable=False)
    week_end: Mapped[date] = mapped_column(Date, nullable=False)

    total_conversations: Mapped[int] = mapped_column(Integer, nullable=False, default=0)
    average_score: Mapped[float] = mapped_column(Float, nullable=False, default=0.0)
    best_score: Mapped[int] = mapped_column(Integer, nullable=False, default=0)
    worst_score: Mapped[int] = mapped_column(Integer, nullable=False, default=0)

    new_words_learned: Mapped[int] = mapped_column(Integer, nullable=False, default=0)
    total_words_mastered: Mapped[int] = mapped_column(Integer, nullable=False, default=0)

    streak_days_this_week: Mapped[int] = mapped_column(Integer, nullable=False, default=0)
    total_xp_earned: Mapped[int] = mapped_column(Integer, nullable=False, default=0)

    top_mistakes: Mapped[list | None] = mapped_column(JSON, nullable=True)
    strong_areas: Mapped[list | None] = mapped_column(JSON, nullable=True)
    weak_areas: Mapped[list | None] = mapped_column(JSON, nullable=True)

    ai_coach_advice: Mapped[str | None] = mapped_column(Text, nullable=True)
    recommended_focus: Mapped[list | None] = mapped_column(JSON, nullable=True)

    score_trend: Mapped[str | None] = mapped_column(String(20), nullable=True)
    previous_week_avg_score: Mapped[float | None] = mapped_column(Float, nullable=True)

    generated_at: Mapped[datetime] = mapped_column(
        DateTime(), nullable=False, default=utc_now
    )
    is_read: Mapped[bool] = mapped_column(Boolean, nullable=False, default=False)
