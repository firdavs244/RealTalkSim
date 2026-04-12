"""Leaderboard model — monthly XP snapshots and prize tracking."""

import uuid
from datetime import datetime, timezone

from sqlalchemy import (
    Boolean,
    DateTime,
    ForeignKey,
    Index,
    Integer,
    String,
    UniqueConstraint,
    func,
)
from sqlalchemy.orm import Mapped, mapped_column

from app.models.base import Base


class LeaderboardSnapshot(Base):
    """Monthly leaderboard snapshot for prize distribution.

    Captures XP earned within a specific month and calculates rank.
    Top performers receive premium subscription prizes.
    """

    __tablename__ = "leaderboard_snapshots"
    __table_args__ = (
        UniqueConstraint("user_id", "month", "year", name="uq_user_month_year"),
        Index(
            "ix_leaderboard_month_year_xp",
            "month",
            "year",
            "xp_earned_this_month",
        ),
    )

    id: Mapped[str] = mapped_column(
        String(36), primary_key=True, default=lambda: str(uuid.uuid4())
    )
    user_id: Mapped[str] = mapped_column(
        String(36), ForeignKey("users.id"), nullable=False, index=True
    )

    xp_earned_this_month: Mapped[int] = mapped_column(
        Integer, nullable=False, default=0
    )
    rank: Mapped[int | None] = mapped_column(
        Integer, nullable=True, default=None
    )

    month: Mapped[int] = mapped_column(Integer, nullable=False)
    year: Mapped[int] = mapped_column(Integer, nullable=False)

    prize_awarded: Mapped[bool] = mapped_column(
        Boolean, nullable=False, default=False
    )
    prize_type: Mapped[str | None] = mapped_column(
        String(50), nullable=True, default=None
    )

    created_at: Mapped[datetime] = mapped_column(
        DateTime(),
        server_default=func.now(),
        default=lambda: datetime.now(timezone.utc),
    )
