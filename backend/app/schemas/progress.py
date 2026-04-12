"""Progress and leaderboard response schemas."""

from pydantic import BaseModel, ConfigDict


class UserStatsResponse(BaseModel):
    """Comprehensive user statistics for the progress page."""

    xp: int
    level: int
    streak_days: int
    conversations_today: int
    daily_limit: int
    average_score: float
    best_score: int
    total_conversations: int
    words_mastered: int
    xp_to_next_level: int
    xp_progress_percent: float
    pvp_wins: int = 0
    pvp_total: int = 0
    environments_completed: list[str] = []
    is_premium: bool = False


class LeaderboardEntry(BaseModel):
    """Single leaderboard entry."""

    rank: int
    user_id: str
    full_name: str
    xp_earned: int
    level: int


class LeaderboardResponse(BaseModel):
    """Monthly leaderboard with user rank."""

    entries: list[LeaderboardEntry]
    user_rank: int | None = None
    month: int
    year: int
    total_participants: int
