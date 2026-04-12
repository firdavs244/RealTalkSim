"""XP and leveling service — pure computation logic.

No database calls or external dependencies. All methods are static
and operate on provided values. This makes the service trivially testable.
"""

from app.core.constants import (
    COMBO_BONUS_PER_WORD,
    HINT_PENALTY_PER_LEVEL,
    LEVEL_THRESHOLDS,
    MAX_LEVEL,
    MIN_XP_REWARD,
    NPC_MOODS,
    SPEED_BONUS_FAST,
    SPEED_BONUS_MEDIUM,
    XP_MULTIPLIER_EXCELLENT,
    XP_MULTIPLIER_GOOD,
    XP_MULTIPLIER_PARTIAL,
    XP_MULTIPLIER_POOR,
)

_SCORE_EXCELLENT_THRESHOLD = 90
_SCORE_GOOD_THRESHOLD = 70
_SCORE_PARTIAL_THRESHOLD = 50
_SCORE_MAX = 100
_SPEED_FAST_SECONDS = 30
_SPEED_MEDIUM_SECONDS = 60
_MOOD_IMPROVE_THRESHOLD = 80
_MOOD_WORSEN_THRESHOLD = 50
_MOOD_MAX_INDEX = len(NPC_MOODS) - 1
_MOOD_MIN_INDEX = 0


class XPService:
    """Handles all XP, level, and mood calculations."""

    @staticmethod
    def calculate_xp_reward(
        base_xp: int,
        score: int,
        combo_count: int = 0,
        hint_level: int = 0,
        response_seconds: int | None = None,
    ) -> int:
        """Calculate total XP earned for a conversation turn.

        Formula:
          1. Base XP * (score/100) * score multiplier
          2. + combo bonus (5 XP per consecutive correct word)
          3. - hint penalty (10 XP per hint level used)
          4. + speed bonus (10 if <30s, 5 if <60s)
          5. Floor at MIN_XP_REWARD (5 XP)

        Args:
            base_xp: Scenario's base XP reward.
            score: Turn score 0-100.
            combo_count: Number of consecutive correct words.
            hint_level: 0-3, how many hints were used.
            response_seconds: Time taken to respond, or None.

        Returns:
            XP earned (always >= MIN_XP_REWARD).
        """
        if score >= _SCORE_EXCELLENT_THRESHOLD:
            multiplier = XP_MULTIPLIER_EXCELLENT
        elif score >= _SCORE_GOOD_THRESHOLD:
            multiplier = XP_MULTIPLIER_GOOD
        elif score >= _SCORE_PARTIAL_THRESHOLD:
            multiplier = XP_MULTIPLIER_PARTIAL
        else:
            multiplier = XP_MULTIPLIER_POOR

        base_earned = int(base_xp * (score / _SCORE_MAX) * multiplier)

        combo_bonus = combo_count * COMBO_BONUS_PER_WORD
        hint_penalty = hint_level * HINT_PENALTY_PER_LEVEL

        speed_bonus = 0
        if response_seconds is not None:
            if response_seconds < _SPEED_FAST_SECONDS:
                speed_bonus = SPEED_BONUS_FAST
            elif response_seconds < _SPEED_MEDIUM_SECONDS:
                speed_bonus = SPEED_BONUS_MEDIUM

        total = base_earned + combo_bonus - hint_penalty + speed_bonus
        return max(total, MIN_XP_REWARD)

    @staticmethod
    def calculate_level(total_xp: int) -> int:
        """Determine level based on total accumulated XP.

        Uses LEVEL_THRESHOLDS to find the highest level whose
        threshold the user's XP meets or exceeds.

        Args:
            total_xp: The user's total XP.

        Returns:
            The calculated level (1 to MAX_LEVEL).
        """
        level = 1
        for i, threshold in enumerate(LEVEL_THRESHOLDS):
            if total_xp >= threshold:
                level = i + 1
            else:
                break
        return min(level, MAX_LEVEL)

    @staticmethod
    def check_level_up(
        old_xp: int, new_xp: int
    ) -> tuple[bool, int | None]:
        """Check if adding XP caused a level up.

        Args:
            old_xp: XP before the addition.
            new_xp: XP after the addition.

        Returns:
            Tuple of (did_level_up, new_level_or_none).
            new_level_or_none is None if no level up occurred.
        """
        old_level = XPService.calculate_level(old_xp)
        new_level = XPService.calculate_level(new_xp)
        if new_level > old_level:
            return (True, new_level)
        return (False, None)

    @staticmethod
    def xp_to_next_level(total_xp: int) -> int:
        """Calculate how much XP is needed to reach the next level.

        Args:
            total_xp: The user's total XP.

        Returns:
            XP remaining to level up. Returns 0 if at max level.
        """
        current_level = XPService.calculate_level(total_xp)
        if current_level >= MAX_LEVEL:
            return 0
        next_threshold = LEVEL_THRESHOLDS[current_level]
        return next_threshold - total_xp

    @staticmethod
    def xp_progress_percent(total_xp: int) -> float:
        """Calculate percentage progress toward the next level.

        Args:
            total_xp: The user's total XP.

        Returns:
            Percentage from 0.0 to 100.0. Returns 100.0 if at max level.
        """
        current_level = XPService.calculate_level(total_xp)
        if current_level >= MAX_LEVEL:
            return 100.0
        current_threshold = LEVEL_THRESHOLDS[current_level - 1]
        next_threshold = LEVEL_THRESHOLDS[current_level]
        range_size = next_threshold - current_threshold
        progress = total_xp - current_threshold
        return round((progress / range_size) * 100.0, 1)

    @staticmethod
    def calculate_npc_mood_change(
        score: int, current_mood_index: int
    ) -> tuple[int, str]:
        """Determine how NPC mood changes based on turn score.

        Rules:
          score >= 80 -> mood improves 1 step (max = 4 'impressed')
          score 50-79 -> mood stays same
          score < 50  -> mood worsens 1 step (min = 0 'angry')

        Args:
            score: The turn score (0-100).
            current_mood_index: Current index in NPC_MOODS list.

        Returns:
            Tuple of (new_mood_index, new_mood_name).
        """
        if score >= _MOOD_IMPROVE_THRESHOLD:
            new_index = min(current_mood_index + 1, _MOOD_MAX_INDEX)
        elif score < _MOOD_WORSEN_THRESHOLD:
            new_index = max(current_mood_index - 1, _MOOD_MIN_INDEX)
        else:
            new_index = current_mood_index
        return (new_index, NPC_MOODS[new_index])
