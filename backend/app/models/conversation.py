"""Conversation models — sessions and individual turns."""

from datetime import datetime

from sqlalchemy import (
    Boolean,
    DateTime,
    ForeignKey,
    Integer,
    JSON,
    String,
    Text,
    UniqueConstraint,
    func,
)
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.models.base import Base, TimestampMixin


class ConversationSession(TimestampMixin, Base):
    """A complete conversation between a user and an NPC.

    One session consists of 2-4 turns depending on the user's
    CEFR level. Tracks NPC mood, scoring, and narrative outcome.
    """

    __tablename__ = "conversation_sessions"

    user_id: Mapped[str] = mapped_column(
        String(36), ForeignKey("users.id"), nullable=False, index=True
    )
    scenario_id: Mapped[str] = mapped_column(
        String(36), ForeignKey("scenarios.id"), nullable=False, index=True
    )

    # Conversation state
    status: Mapped[str] = mapped_column(
        String(20), nullable=False, default="active"
    )
    current_turn: Mapped[int] = mapped_column(
        Integer, nullable=False, default=0
    )
    max_turns: Mapped[int] = mapped_column(Integer, nullable=False)

    # NPC state
    npc_mood: Mapped[str] = mapped_column(
        String(20), nullable=False, default="neutral"
    )
    npc_mood_index: Mapped[int] = mapped_column(
        Integer, nullable=False, default=2
    )

    # Results (filled when status = "completed")
    final_score: Mapped[int | None] = mapped_column(
        Integer, nullable=True, default=None
    )
    total_xp_earned: Mapped[int | None] = mapped_column(
        Integer, nullable=True, default=None
    )
    outcome: Mapped[str | None] = mapped_column(
        String(20), nullable=True, default=None
    )
    outcome_description: Mapped[str | None] = mapped_column(
        Text, nullable=True, default=None
    )

    # Metadata
    mode: Mapped[str] = mapped_column(
        String(10), nullable=False, default="write"
    )
    started_at: Mapped[datetime] = mapped_column(
        DateTime(), server_default=func.now(),
    )
    ended_at: Mapped[datetime | None] = mapped_column(
        DateTime(), nullable=True, default=None
    )

    # Relationships
    user: Mapped["User"] = relationship(
        "User", back_populates="conversation_sessions"
    )
    scenario: Mapped["Scenario"] = relationship("Scenario")
    turns: Mapped[list["ConversationTurn"]] = relationship(
        "ConversationTurn",
        back_populates="session",
        order_by="ConversationTurn.turn_number",
    )


class ConversationTurn(Base):
    """A single turn within a conversation session.

    Each turn represents one NPC message, one user response,
    and the AI evaluation of that response.
    """

    __tablename__ = "conversation_turns"
    __table_args__ = (
        UniqueConstraint("session_id", "turn_number", name="uq_session_turn"),
    )

    id: Mapped[str] = mapped_column(
        String(36),
        primary_key=True,
        default=lambda: __import__("uuid").uuid4().__str__(),
    )
    session_id: Mapped[str] = mapped_column(
        String(36),
        ForeignKey("conversation_sessions.id"),
        nullable=False,
        index=True,
    )
    turn_number: Mapped[int] = mapped_column(Integer, nullable=False)

    # NPC side
    npc_message: Mapped[str] = mapped_column(Text, nullable=False)

    # User side
    user_response: Mapped[str | None] = mapped_column(
        Text, nullable=True, default=None
    )
    response_mode: Mapped[str | None] = mapped_column(
        String(10), nullable=True, default=None
    )
    response_time_seconds: Mapped[int | None] = mapped_column(
        Integer, nullable=True, default=None
    )

    # Hint usage
    hint_level_used: Mapped[int] = mapped_column(
        Integer, nullable=False, default=0
    )
    translation_used: Mapped[bool] = mapped_column(
        Boolean, nullable=False, default=False
    )

    # AI Evaluation
    score: Mapped[int | None] = mapped_column(
        Integer, nullable=True, default=None
    )
    feedback: Mapped[dict[str, object] | None] = mapped_column(
        JSON, nullable=True, default=None
    )
    words_used: Mapped[list[str] | None] = mapped_column(
        JSON, nullable=True, default=None
    )
    words_missed: Mapped[list[str] | None] = mapped_column(
        JSON, nullable=True, default=None
    )
    combo_count: Mapped[int] = mapped_column(
        Integer, nullable=False, default=0
    )

    created_at: Mapped[datetime] = mapped_column(
        DateTime(),
        server_default=func.now(),
        default=lambda: __import__("datetime").datetime.now(
            __import__("datetime").timezone.utc
        ),
    )

    # Relationships
    session: Mapped["ConversationSession"] = relationship(
        "ConversationSession", back_populates="turns"
    )
