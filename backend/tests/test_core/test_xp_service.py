"""Tests for app.services.xp_service module."""

from app.core.constants import (
    LEVEL_THRESHOLDS,
    MAX_LEVEL,
    MIN_XP_REWARD,
    NPC_MOODS,
)
from app.services.xp_service import XPService


class TestCalculateXPReward:
    """XP reward calculation tests."""

    def test_calculate_xp_perfect_score_gets_multiplier(self) -> None:
        """Score >= 90 applies the 1.5x excellent multiplier."""
        xp = XPService.calculate_xp_reward(base_xp=100, score=95)
        # 100 * (95/100) * 1.5 = 142
        assert xp == 142

    def test_calculate_xp_low_score_gets_minimum(self) -> None:
        """Very low score still yields at least MIN_XP_REWARD."""
        xp = XPService.calculate_xp_reward(base_xp=100, score=5)
        assert xp >= MIN_XP_REWARD

    def test_calculate_xp_combo_bonus_adds_correctly(self) -> None:
        """Combo bonus adds 5 XP per consecutive correct word."""
        xp_no_combo = XPService.calculate_xp_reward(
            base_xp=100, score=80, combo_count=0
        )
        xp_with_combo = XPService.calculate_xp_reward(
            base_xp=100, score=80, combo_count=3
        )
        assert xp_with_combo - xp_no_combo == 15  # 3 * 5

    def test_calculate_xp_hint_penalty_subtracted(self) -> None:
        """Hint penalty subtracts 10 XP per hint level."""
        xp_no_hint = XPService.calculate_xp_reward(
            base_xp=100, score=80, hint_level=0
        )
        xp_with_hint = XPService.calculate_xp_reward(
            base_xp=100, score=80, hint_level=2
        )
        assert xp_no_hint - xp_with_hint == 20  # 2 * 10

    def test_calculate_xp_speed_bonus_fast(self) -> None:
        """Response under 30 seconds earns 10 XP speed bonus."""
        xp_no_speed = XPService.calculate_xp_reward(
            base_xp=100, score=80, response_seconds=None
        )
        xp_fast = XPService.calculate_xp_reward(
            base_xp=100, score=80, response_seconds=20
        )
        assert xp_fast - xp_no_speed == 10

    def test_calculate_xp_speed_bonus_medium(self) -> None:
        """Response under 60 seconds earns 5 XP speed bonus."""
        xp_no_speed = XPService.calculate_xp_reward(
            base_xp=100, score=80, response_seconds=None
        )
        xp_medium = XPService.calculate_xp_reward(
            base_xp=100, score=80, response_seconds=45
        )
        assert xp_medium - xp_no_speed == 5

    def test_calculate_xp_never_below_minimum(self) -> None:
        """XP is floored at MIN_XP_REWARD even with heavy penalties."""
        xp = XPService.calculate_xp_reward(
            base_xp=10, score=10, combo_count=0, hint_level=3
        )
        assert xp == MIN_XP_REWARD

    def test_calculate_xp_all_bonuses_combined(self) -> None:
        """All bonuses and penalties combine correctly."""
        xp = XPService.calculate_xp_reward(
            base_xp=100,
            score=95,
            combo_count=3,
            hint_level=1,
            response_seconds=25,
        )
        # base: 100 * (95/100) * 1.5 = 142
        # combo: 3 * 5 = 15
        # hint: 1 * 10 = -10
        # speed: 10
        # total: 142 + 15 - 10 + 10 = 157
        assert xp == 157


class TestCalculateLevel:
    """Level calculation tests."""

    def test_calculate_level_at_zero_xp(self) -> None:
        """Zero XP yields level 1."""
        assert XPService.calculate_level(0) == 1

    def test_calculate_level_at_threshold(self) -> None:
        """XP exactly at a threshold yields the corresponding level."""
        # LEVEL_THRESHOLDS[2] = 250 → level 3
        assert XPService.calculate_level(250) == 3

    def test_calculate_level_between_thresholds(self) -> None:
        """XP between two thresholds yields the lower level."""
        # Between threshold[1]=100 and threshold[2]=250 → level 2
        assert XPService.calculate_level(150) == 2

    def test_calculate_level_at_max(self) -> None:
        """XP at the max threshold yields MAX_LEVEL."""
        max_threshold = LEVEL_THRESHOLDS[-1]
        assert XPService.calculate_level(max_threshold) == MAX_LEVEL

    def test_calculate_level_above_max(self) -> None:
        """XP beyond the max threshold is capped at MAX_LEVEL."""
        assert XPService.calculate_level(999999) == MAX_LEVEL


class TestCheckLevelUp:
    """Level-up detection tests."""

    def test_check_level_up_true(self) -> None:
        """Crossing a threshold returns True and the new level."""
        did_level_up, new_level = XPService.check_level_up(90, 110)
        assert did_level_up is True
        assert new_level == 2

    def test_check_level_up_false_same_level(self) -> None:
        """Staying within the same level returns False."""
        did_level_up, new_level = XPService.check_level_up(50, 90)
        assert did_level_up is False
        assert new_level is None


class TestXPToNextLevel:
    """XP-to-next-level calculation tests."""

    def test_xp_to_next_level_normal(self) -> None:
        """Returns correct XP remaining to next level."""
        # Level 1: threshold 0, next threshold 100
        # At 50 XP → need 50 more
        assert XPService.xp_to_next_level(50) == 50

    def test_xp_to_next_level_at_max_returns_zero(self) -> None:
        """At max level, returns 0."""
        max_threshold = LEVEL_THRESHOLDS[-1]
        assert XPService.xp_to_next_level(max_threshold) == 0


class TestXPProgressPercent:
    """Progress percentage calculation tests."""

    def test_xp_progress_percent(self) -> None:
        """Returns correct percentage within level range."""
        # Level 1: range 0-100, at 50 → 50.0%
        assert XPService.xp_progress_percent(50) == 50.0

    def test_xp_progress_percent_at_max(self) -> None:
        """At max level, returns 100.0."""
        max_threshold = LEVEL_THRESHOLDS[-1]
        assert XPService.xp_progress_percent(max_threshold) == 100.0


class TestNPCMoodChange:
    """NPC mood change calculation tests."""

    def test_npc_mood_improves_on_high_score(self) -> None:
        """Score >= 80 moves mood up one step."""
        new_index, new_mood = XPService.calculate_npc_mood_change(85, 2)
        assert new_index == 3
        assert new_mood == "pleased"

    def test_npc_mood_stays_on_medium_score(self) -> None:
        """Score 50-79 keeps mood unchanged."""
        new_index, new_mood = XPService.calculate_npc_mood_change(65, 2)
        assert new_index == 2
        assert new_mood == "neutral"

    def test_npc_mood_worsens_on_low_score(self) -> None:
        """Score < 50 moves mood down one step."""
        new_index, new_mood = XPService.calculate_npc_mood_change(30, 2)
        assert new_index == 1
        assert new_mood == "annoyed"

    def test_npc_mood_capped_at_impressed(self) -> None:
        """Mood cannot go above 'impressed' (index 4)."""
        max_index = len(NPC_MOODS) - 1
        new_index, new_mood = XPService.calculate_npc_mood_change(
            90, max_index
        )
        assert new_index == max_index
        assert new_mood == "impressed"

    def test_npc_mood_capped_at_angry(self) -> None:
        """Mood cannot go below 'angry' (index 0)."""
        new_index, new_mood = XPService.calculate_npc_mood_change(20, 0)
        assert new_index == 0
        assert new_mood == "angry"
