"""Mission request and response schemas."""

from datetime import datetime

from pydantic import BaseModel, ConfigDict


class MissionInfo(BaseModel):
    """Single daily mission with user completion status."""

    id: str
    title: str
    description: str
    environment: str
    difficulty: str
    target_words: list[str]
    xp_reward: int
    is_premium: bool
    completed: bool = False
    completed_at: datetime | None = None


class DailyMissionsResponse(BaseModel):
    """Today's missions with completion status."""

    missions: list[MissionInfo]
    date: str


class MissionCompleteResponse(BaseModel):
    """Response after completing a mission."""

    mission_id: str
    xp_earned: int
    message: str
