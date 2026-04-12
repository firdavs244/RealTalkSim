"""Application-wide constants.

All magic numbers and string literals are defined here.
No other module should contain hardcoded domain values.
"""

# ─── CEFR Language Levels ───────────────────────────────────────────
CEFR_LEVELS: list[str] = ["A1", "A2", "B1", "B2", "C1", "C2"]
MVP_LEVELS: list[str] = ["A1", "A2", "B1"]

# ─── Environments ───────────────────────────────────────────────────
ENVIRONMENTS_FREE: list[str] = ["office", "airport"]
ENVIRONMENTS_PREMIUM: list[str] = [
    "school",
    "hospital",
    "restaurant",
    "hotel",
    "job_interview",
    "shopping_mall",
    "bank",
]
ALL_ENVIRONMENTS: list[str] = ENVIRONMENTS_FREE + ENVIRONMENTS_PREMIUM

# ─── XP System ──────────────────────────────────────────────────────
LEVEL_THRESHOLDS: list[int] = [0, 100, 250, 500, 1000, 1750, 2750, 4000, 5500, 7500]
MAX_LEVEL: int = 10
MIN_XP_REWARD: int = 5

# ─── Scoring ────────────────────────────────────────────────────────
SCORE_WEIGHT_VOCABULARY: int = 30
SCORE_WEIGHT_GRAMMAR: int = 30
SCORE_WEIGHT_TONE: int = 20
SCORE_WEIGHT_COMPLETENESS: int = 20
COMBO_BONUS_PER_WORD: int = 5
HINT_PENALTY_PER_LEVEL: int = 10
SPEED_BONUS_FAST: int = 10       # response < 30 seconds
SPEED_BONUS_MEDIUM: int = 5      # response < 60 seconds

# ─── XP Multipliers ────────────────────────────────────────────────
XP_MULTIPLIER_EXCELLENT: float = 1.5   # score >= 90
XP_MULTIPLIER_GOOD: float = 1.0        # score >= 70
XP_MULTIPLIER_PARTIAL: float = 0.7     # score >= 50
XP_MULTIPLIER_POOR: float = 0.3        # score < 50

# ─── PvP ────────────────────────────────────────────────────────────
PVP_WINNER_XP_BONUS: int = 200
PVP_LOSER_XP_CONSOLATION: int = 100
PVP_TURN_TIME_LIMIT_SECONDS: int = 120
PVP_MIN_RESPONSE_LENGTH: int = 10
PVP_MATCHMAKING_TIMEOUT_SECONDS: int = 30

# ─── Conversation ───────────────────────────────────────────────────
TURNS_PER_LEVEL: dict[str, int] = {
    "A1": 2,
    "A2": 2,
    "B1": 3,
    "B2": 4,
    "C1": 4,
    "C2": 4,
}
MAX_RESPONSE_LENGTH: int = 2000
MIN_RESPONSE_LENGTH: int = 3

# ─── NPC Moods ──────────────────────────────────────────────────────
NPC_MOODS: list[str] = ["angry", "annoyed", "neutral", "pleased", "impressed"]
NPC_MOOD_DEFAULT_INDEX: int = 2  # starts at "neutral"

# ─── Mastery ────────────────────────────────────────────────────────
MASTERY_INCREMENT_CORRECT: int = 5
MASTERY_DECREMENT_INCORRECT: int = 2
MASTERY_MAX: int = 100
MASTERY_MIN: int = 0
MASTERY_THRESHOLD_MASTERED: int = 80

# ─── Mistake Types ──────────────────────────────────────────────────
MISTAKE_TYPES: list[str] = [
    "grammar_tense",
    "grammar_article",
    "grammar_preposition",
    "grammar_word_order",
    "vocabulary_wrong_word",
    "vocabulary_missing",
    "tone_too_casual",
    "tone_too_aggressive",
    "spelling",
]

# ─── Leaderboard ────────────────────────────────────────────────────
LEADERBOARD_TOP_PRIZES: int = 3     # top 3 get premium
LEADERBOARD_RUNNER_UP: int = 10     # top 4-10 get 1 week premium
