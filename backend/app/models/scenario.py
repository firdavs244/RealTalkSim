"""Scenario model — AI-generated conversation scenarios."""

from sqlalchemy import Boolean, Integer, JSON, String, Text
from sqlalchemy.orm import Mapped, mapped_column

from app.models.base import Base, TimestampMixin


class Scenario(TimestampMixin, Base):
    """A conversation scenario template.

    Can be AI-generated or manually seeded. Contains NPC configuration,
    situation context, learning targets, multi-level hints, and outcome
    descriptions.
    """

    __tablename__ = "scenarios"

    environment: Mapped[str] = mapped_column(
        String(50), nullable=False, index=True
    )
    difficulty: Mapped[str] = mapped_column(
        String(2), nullable=False, index=True
    )

    # NPC Configuration
    npc_name: Mapped[str] = mapped_column(String(100), nullable=False)
    npc_role: Mapped[str] = mapped_column(String(200), nullable=False)
    npc_personality_prompt: Mapped[str] = mapped_column(
        Text, nullable=False
    )

    # Scenario Content
    situation_title: Mapped[str] = mapped_column(
        String(200), nullable=False
    )
    situation_description: Mapped[str] = mapped_column(
        Text, nullable=False
    )
    npc_opening_line: Mapped[str] = mapped_column(Text, nullable=False)

    # Learning Targets
    required_words: Mapped[list[str]] = mapped_column(
        JSON, nullable=False
    )

    # Hints (3 levels + Uzbek translation)
    hint_level_1: Mapped[str] = mapped_column(Text, nullable=False)
    hint_level_2: Mapped[str] = mapped_column(Text, nullable=False)
    hint_level_3: Mapped[str] = mapped_column(Text, nullable=False)
    hint_uzbek: Mapped[str] = mapped_column(Text, nullable=False)

    # Outcomes
    good_outcome_description: Mapped[str] = mapped_column(
        Text, nullable=False
    )
    bad_outcome_description: Mapped[str] = mapped_column(
        Text, nullable=False
    )

    # Metadata
    xp_reward: Mapped[int] = mapped_column(
        Integer, nullable=False, default=100
    )
    is_generated: Mapped[bool] = mapped_column(
        Boolean, nullable=False, default=True
    )
    is_active: Mapped[bool] = mapped_column(
        Boolean, nullable=False, default=True
    )
