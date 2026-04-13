"""User model — accounts, gamification, subscription, and usage tracking."""

from datetime import date, datetime

from sqlalchemy import Boolean, Date, DateTime, ForeignKey, Integer, String
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.models.base import Base, TimestampMixin, utc_now


class User(TimestampMixin, Base):
    """Application user with language profile, XP, and subscription data.

    Daily usage counters (daily_conversations_used, etc.) are reset when
    daily_usage_date differs from the current date. The reset is handled
    in the service layer, not at the database level.
    """

    __tablename__ = "users"

    email: Mapped[str] = mapped_column(
        String(255), unique=True, nullable=False, index=True
    )
    hashed_password: Mapped[str] = mapped_column(
        String(255), nullable=False
    )
    full_name: Mapped[str] = mapped_column(
        String(100), nullable=False
    )

    # Language profile
    preferred_level: Mapped[str] = mapped_column(
        String(2), nullable=False, default="A2"
    )

    # Gamification
    xp: Mapped[int] = mapped_column(Integer, nullable=False, default=0)
    level: Mapped[int] = mapped_column(Integer, nullable=False, default=1)
    streak_days: Mapped[int] = mapped_column(
        Integer, nullable=False, default=0
    )
    last_active_date: Mapped[datetime | None] = mapped_column(
        Date, nullable=True, default=None
    )

    # Subscription
    is_premium: Mapped[bool] = mapped_column(
        Boolean, nullable=False, default=False
    )
    premium_expires_at: Mapped[datetime | None] = mapped_column(
        DateTime(), nullable=True, default=None
    )

    # Daily usage tracking
    daily_conversations_used: Mapped[int] = mapped_column(
        Integer, nullable=False, default=0
    )
    daily_pvp_used: Mapped[int] = mapped_column(
        Integer, nullable=False, default=0
    )
    daily_speaking_used: Mapped[int] = mapped_column(
        Integer, nullable=False, default=0
    )
    daily_usage_date: Mapped[datetime | None] = mapped_column(
        Date, nullable=True, default=None
    )

    # Account
    is_active: Mapped[bool] = mapped_column(
        Boolean, nullable=False, default=True
    )

    # Career progression
    career_rank_id: Mapped[str | None] = mapped_column(
        String(36), ForeignKey("career_ranks.id"), nullable=True, default=None
    )
    successful_conversations: Mapped[int] = mapped_column(
        Integer, nullable=False, default=0
    )
    career_started_at: Mapped[datetime | None] = mapped_column(
        DateTime(), nullable=True, default=None
    )

    # Daily roulette
    last_roulette_date: Mapped[date | None] = mapped_column(
        Date, nullable=True, default=None
    )
    roulette_spins_today: Mapped[int] = mapped_column(
        Integer, nullable=False, default=0
    )

    # Relationships
    vocabularies: Mapped[list["UserVocabulary"]] = relationship(
        "UserVocabulary", back_populates="user", lazy="select"
    )
    mistakes: Mapped[list["MistakeLog"]] = relationship(
        "MistakeLog", back_populates="user", lazy="select"
    )
    conversation_sessions: Mapped[list["ConversationSession"]] = relationship(
        "ConversationSession", back_populates="user", lazy="select"
    )

    @property
    def effective_premium(self) -> bool:
        """Check if the user currently has active premium.

        Returns False if is_premium is False or if premium_expires_at
        is in the past.
        """
        if not self.is_premium:
            return False
        if (
            self.premium_expires_at is not None
            and self.premium_expires_at < utc_now()
        ):
            return False
        return True
