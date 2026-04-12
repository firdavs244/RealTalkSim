"""Mission models — daily missions and user progress."""

import uuid
from datetime import datetime, timezone

from sqlalchemy import (
    Boolean,
    Date,
    DateTime,
    ForeignKey,
    Integer,
    JSON,
    String,
    Text,
    UniqueConstraint,
    func,
)
from sqlalchemy.orm import Mapped, mapped_column

from app.models.base import Base


class DailyMission(Base):
    """A daily mission available to users.

    Missions have target words and optional grammar focus.
    active_date determines which day the mission is available.
    """

    __tablename__ = "daily_missions"

    id: Mapped[str] = mapped_column(
        String(36), primary_key=True, default=lambda: str(uuid.uuid4())
    )
    title: Mapped[str] = mapped_column(String(200), nullable=False)
    description: Mapped[str] = mapped_column(Text, nullable=False)

    environment: Mapped[str] = mapped_column(String(50), nullable=False)
    difficulty: Mapped[str] = mapped_column(String(2), nullable=False)
    target_words: Mapped[list[str]] = mapped_column(JSON, nullable=False)
    target_grammar: Mapped[str | None] = mapped_column(
        String(100), nullable=True, default=None
    )

    xp_reward: Mapped[int] = mapped_column(
        Integer, nullable=False, default=200
    )
    active_date: Mapped[datetime] = mapped_column(
        Date, nullable=False, index=True
    )
    is_premium: Mapped[bool] = mapped_column(
        Boolean, nullable=False, default=False
    )

    created_at: Mapped[datetime] = mapped_column(
        DateTime(),
        server_default=func.now(),
        default=lambda: datetime.now(timezone.utc),
    )


class UserMission(Base):
    """Tracks a user's progress on a specific daily mission."""

    __tablename__ = "user_missions"
    __table_args__ = (
        UniqueConstraint("user_id", "mission_id", name="uq_user_mission"),
    )

    id: Mapped[str] = mapped_column(
        String(36), primary_key=True, default=lambda: str(uuid.uuid4())
    )
    user_id: Mapped[str] = mapped_column(
        String(36), ForeignKey("users.id"), nullable=False, index=True
    )
    mission_id: Mapped[str] = mapped_column(
        String(36),
        ForeignKey("daily_missions.id"),
        nullable=False,
        index=True,
    )

    completed: Mapped[bool] = mapped_column(
        Boolean, nullable=False, default=False
    )
    completed_at: Mapped[datetime | None] = mapped_column(
        DateTime(), nullable=True, default=None
    )

    created_at: Mapped[datetime] = mapped_column(
        DateTime(),
        server_default=func.now(),
        default=lambda: datetime.now(timezone.utc),
    )
