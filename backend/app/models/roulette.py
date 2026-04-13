"""Roulette models — daily prize wheel, inventory, and spin history."""

from datetime import datetime

from sqlalchemy import Date, DateTime, Float, ForeignKey, Integer, String, UniqueConstraint
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.models.base import Base, TimestampMixin, utc_now


class RoulettePrize(TimestampMixin, Base):
    """A prize type available on the daily roulette wheel."""

    __tablename__ = "roulette_prizes"

    name: Mapped[str] = mapped_column(String(100), nullable=False)
    prize_type: Mapped[str] = mapped_column(String(30), nullable=False)
    value: Mapped[int] = mapped_column(Integer, nullable=False, default=0)
    probability_free: Mapped[float] = mapped_column(Float, nullable=False, default=0.0)
    probability_premium: Mapped[float] = mapped_column(Float, nullable=False, default=0.0)
    rarity: Mapped[str] = mapped_column(String(20), nullable=False, default="common")
    description_uz: Mapped[str] = mapped_column(String(255), nullable=False, default="")
    icon: Mapped[str] = mapped_column(String(10), nullable=False, default="⭐")


class UserRouletteHistory(TimestampMixin, Base):
    """Records each roulette spin result."""

    __tablename__ = "user_roulette_history"

    user_id: Mapped[str] = mapped_column(
        String(36), ForeignKey("users.id"), nullable=False, index=True
    )
    prize_id: Mapped[str] = mapped_column(
        String(36), ForeignKey("roulette_prizes.id"), nullable=False
    )
    spun_at: Mapped[datetime] = mapped_column(
        DateTime(), nullable=False, default=utc_now
    )

    user: Mapped["User"] = relationship("User", foreign_keys=[user_id])
    prize: Mapped["RoulettePrize"] = relationship("RoulettePrize")


class UserInventory(TimestampMixin, Base):
    """Consumable items owned by a user (streak freezes, hints, boosts)."""

    __tablename__ = "user_inventory"
    __table_args__ = (
        UniqueConstraint("user_id", "item_type", name="uq_user_item_type"),
    )

    user_id: Mapped[str] = mapped_column(
        String(36), ForeignKey("users.id"), nullable=False, index=True
    )
    item_type: Mapped[str] = mapped_column(String(30), nullable=False)
    quantity: Mapped[int] = mapped_column(Integer, nullable=False, default=1)

    user: Mapped["User"] = relationship("User", foreign_keys=[user_id])
