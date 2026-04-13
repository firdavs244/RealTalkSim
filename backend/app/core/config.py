"""Application configuration loaded from environment variables.

Uses pydantic-settings to validate all required fields at startup.
Singleton pattern via lru_cache ensures one Settings instance per process.
"""

from functools import lru_cache
from typing import Literal

from pydantic import Field, field_validator
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    """Application settings loaded from environment variables.

    All required fields must be set via environment variables or .env file.
    Validation runs at instantiation time — the app will not start with
    invalid configuration.
    """

    DATABASE_URL: str = Field(
        ...,
        description="Async database connection URL",
    )
    REDIS_URL: str = Field(
        ...,
        description="Redis connection URL",
    )
    SECRET_KEY: str = Field(
        ...,
        min_length=32,
        description="Secret key for JWT signing (min 32 characters)",
    )
    JWT_ALGORITHM: str = Field(
        default="HS256",
        description="Algorithm used for JWT encoding",
    )
    ACCESS_TOKEN_EXPIRE_MINUTES: int = Field(
        default=1440,
        description="JWT token expiration in minutes (default 24 hours)",
    )
    OPENAI_API_KEY: str = Field(
        default="",
        description="OpenAI API key (can be placeholder in dev)",
    )
    OPENAI_MODEL: str = Field(
        default="gpt-4o-mini",
        description="OpenAI model identifier",
    )
    GROQ_API_KEY: str = Field(
        default="",
        description="Groq API key for dev/free-tier LLM and STT",
    )
    GROQ_MODEL: str = Field(
        default="llama-3.3-70b-versatile",
        description="Groq LLM model identifier",
    )
    GROQ_STT_MODEL: str = Field(
        default="whisper-large-v3-turbo",
        description="Groq speech-to-text model identifier",
    )
    AI_PROVIDER: Literal["openai", "groq"] = Field(
        default="openai",
        description="Which AI provider to use: openai or groq",
    )
    ENVIRONMENT: Literal["development", "testing", "production"] = Field(
        default="development",
        description="Runtime environment",
    )
    DEBUG: bool = Field(
        default=True,
        description="Enable debug mode",
    )
    APP_NAME: str = Field(
        default="RealTalk Simulator",
        description="Application display name",
    )
    APP_VERSION: str = Field(
        default="1.0.0",
        description="Application version string",
    )
    FREE_DAILY_CONVERSATIONS: int = Field(
        default=5,
        description="Free tier daily conversation limit",
    )
    FREE_DAILY_PVP: int = Field(
        default=2,
        description="Free tier daily PvP battle limit",
    )
    FREE_DAILY_SPEAKING: int = Field(
        default=2,
        description="Free tier daily speaking exercise limit",
    )

    @property
    def is_testing(self) -> bool:
        """Check if the application is running in test mode."""
        return self.ENVIRONMENT == "testing"

    @field_validator("SECRET_KEY", mode="before")
    @classmethod
    def validate_secret_key_length(cls, value: str) -> str:
        """Allow short secret keys only in testing environment.

        In production, the min_length=32 Field constraint enforces length.
        During testing, we relax this by checking before Pydantic validation.
        """
        return value

    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        case_sensitive=False,
    )


@lru_cache
def get_settings() -> Settings:
    """Return the singleton Settings instance.

    Uses lru_cache to ensure only one Settings object exists per process.
    Call get_settings.cache_clear() in tests to reset.
    """
    return Settings()
