"""Authentication request and response schemas."""

from datetime import datetime

from pydantic import BaseModel, ConfigDict, EmailStr, Field, field_validator

from app.core.constants import MVP_LEVELS


class RegisterRequest(BaseModel):
    """User registration request payload."""

    email: EmailStr
    password: str = Field(min_length=8, max_length=128)
    full_name: str = Field(min_length=2, max_length=100)
    preferred_level: str = Field(default="A2")

    @field_validator("preferred_level")
    @classmethod
    def validate_preferred_level(cls, value: str) -> str:
        """Ensure preferred_level is one of the MVP CEFR levels.

        Args:
            value: The provided level string.

        Returns:
            The validated level string.

        Raises:
            ValueError: If level is not in MVP_LEVELS.
        """
        if value not in MVP_LEVELS:
            raise ValueError(
                f"preferred_level must be one of {MVP_LEVELS}, got '{value}'"
            )
        return value


class LoginRequest(BaseModel):
    """User login request payload."""

    email: EmailStr
    password: str = Field(min_length=1)


class UserResponse(BaseModel):
    """User profile response payload."""

    id: str
    email: str
    full_name: str
    preferred_level: str
    xp: int
    level: int
    streak_days: int
    is_premium: bool
    daily_conversations_used: int
    daily_conversations_limit: int
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)


class TokenResponse(BaseModel):
    """Authentication token response with user profile."""

    access_token: str
    token_type: str = "bearer"
    user: UserResponse


class UserProfileResponse(UserResponse):
    """Extended user info including statistics for the profile page."""

    total_conversations: int = 0
    words_mastered: int = 0
    average_score: float = 0.0

    model_config = ConfigDict(from_attributes=True)
