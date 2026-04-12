"""Scenario request and response schemas."""

from pydantic import BaseModel, ConfigDict, Field, field_validator

from app.core.constants import ALL_ENVIRONMENTS, MVP_LEVELS


class GenerateScenarioRequest(BaseModel):
    """Request to generate a new AI scenario."""

    environment: str
    difficulty: str = Field(default="A2")

    @field_validator("environment")
    @classmethod
    def validate_environment(cls, value: str) -> str:
        """Ensure environment is in ALL_ENVIRONMENTS.

        Args:
            value: The provided environment.

        Returns:
            The validated environment string.

        Raises:
            ValueError: If environment is not recognized.
        """
        if value not in ALL_ENVIRONMENTS:
            raise ValueError(
                f"environment must be one of {ALL_ENVIRONMENTS}, got '{value}'"
            )
        return value

    @field_validator("difficulty")
    @classmethod
    def validate_difficulty(cls, value: str) -> str:
        """Ensure difficulty is a valid MVP level.

        Args:
            value: The provided difficulty.

        Returns:
            The validated difficulty string.

        Raises:
            ValueError: If difficulty is not in MVP_LEVELS.
        """
        if value not in MVP_LEVELS:
            raise ValueError(
                f"difficulty must be one of {MVP_LEVELS}, got '{value}'"
            )
        return value


class ScenarioResponse(BaseModel):
    """Full scenario data for the client."""

    id: str
    environment: str
    difficulty: str
    npc_name: str
    npc_role: str
    situation_title: str
    situation_description: str
    npc_opening_line: str
    required_words: list[str]
    hint_level_1: str
    hint_level_2: str
    hint_level_3: str
    hint_uzbek: str
    good_outcome_description: str
    bad_outcome_description: str
    xp_reward: int

    model_config = ConfigDict(from_attributes=True)


class EnvironmentInfo(BaseModel):
    """Single environment with access info."""

    id: str
    name: str
    description: str
    locked: bool
    requires: str | None = None


class EnvironmentListResponse(BaseModel):
    """List of all environments with lock status."""

    environments: list[EnvironmentInfo]
