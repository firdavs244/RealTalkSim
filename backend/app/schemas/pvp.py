"""PvP battle request and response schemas."""

from datetime import datetime

from pydantic import BaseModel, ConfigDict, Field, field_validator

from app.core.constants import ALL_ENVIRONMENTS, MVP_LEVELS


class PvPQueueRequest(BaseModel):
    """Request to join PvP matchmaking queue."""

    environment: str
    difficulty: str = Field(default="A2")

    @field_validator("environment")
    @classmethod
    def validate_environment(cls, value: str) -> str:
        """Ensure environment is valid.

        Args:
            value: The provided environment.

        Returns:
            The validated environment string.
        """
        if value not in ALL_ENVIRONMENTS:
            raise ValueError(f"environment must be one of {ALL_ENVIRONMENTS}")
        return value

    @field_validator("difficulty")
    @classmethod
    def validate_difficulty(cls, value: str) -> str:
        """Ensure difficulty is a valid MVP level.

        Args:
            value: The provided difficulty.

        Returns:
            The validated difficulty string.
        """
        if value not in MVP_LEVELS:
            raise ValueError(f"difficulty must be one of {MVP_LEVELS}")
        return value


class PvPQueueResponse(BaseModel):
    """Response after joining PvP queue."""

    battle_id: str
    status: str


class PvPQueueStatusResponse(BaseModel):
    """Status of a queued PvP battle."""

    battle_id: str
    status: str
    opponent_name: str | None = None


class PvPBattleInfo(BaseModel):
    """Summary of a completed PvP battle."""

    battle_id: str
    opponent_name: str
    player_score: int | None
    opponent_score: int | None
    won: bool
    environment: str
    difficulty: str
    played_at: datetime | None

    model_config = ConfigDict(from_attributes=True)


class PvPHistoryResponse(BaseModel):
    """List of past PvP battles."""

    battles: list[PvPBattleInfo]
    total: int
