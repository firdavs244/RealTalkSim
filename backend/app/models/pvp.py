"""PvP battle model — real-time player vs player conversations."""

import uuid
from datetime import datetime, timezone

from sqlalchemy import DateTime, ForeignKey, Integer, JSON, String, func
from sqlalchemy.orm import Mapped, mapped_column

from app.models.base import Base


class PvPBattle(Base):
    """A PvP conversation battle between two players.

    Players are matched by environment and difficulty.
    status tracks the battle lifecycle from waiting to completion.
    """

    __tablename__ = "pvp_battles"

    id: Mapped[str] = mapped_column(
        String(36), primary_key=True, default=lambda: str(uuid.uuid4())
    )

    # Players
    player1_id: Mapped[str] = mapped_column(
        String(36), ForeignKey("users.id"), nullable=False, index=True
    )
    player2_id: Mapped[str | None] = mapped_column(
        String(36), ForeignKey("users.id"), nullable=True, index=True
    )

    # Configuration
    environment: Mapped[str] = mapped_column(String(50), nullable=False)
    difficulty: Mapped[str] = mapped_column(String(2), nullable=False)
    player1_role: Mapped[str] = mapped_column(String(50), nullable=False)
    player2_role: Mapped[str | None] = mapped_column(
        String(50), nullable=True, default=None
    )

    # Scores
    player1_score: Mapped[int | None] = mapped_column(
        Integer, nullable=True, default=None
    )
    player2_score: Mapped[int | None] = mapped_column(
        Integer, nullable=True, default=None
    )
    winner_id: Mapped[str | None] = mapped_column(
        String(36), ForeignKey("users.id"), nullable=True, default=None
    )

    # State
    status: Mapped[str] = mapped_column(
        String(20), nullable=False, default="waiting"
    )
    current_turn: Mapped[int] = mapped_column(
        Integer, nullable=False, default=0
    )

    # Conversation log
    conversation_log: Mapped[list[dict[str, object]] | None] = mapped_column(
        JSON, nullable=True, default=None
    )

    started_at: Mapped[datetime | None] = mapped_column(
        DateTime(), nullable=True, default=None
    )
    ended_at: Mapped[datetime | None] = mapped_column(
        DateTime(), nullable=True, default=None
    )

    created_at: Mapped[datetime] = mapped_column(
        DateTime(),
        server_default=func.now(),
        default=lambda: datetime.now(timezone.utc),
    )
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(),
        server_default=func.now(),
        onupdate=lambda: datetime.now(timezone.utc),
        default=lambda: datetime.now(timezone.utc),
    )
