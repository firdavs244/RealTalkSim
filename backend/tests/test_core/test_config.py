"""Tests for app.core.config module."""

import os

from app.core.config import Settings


class TestSettings:
    """Settings configuration tests."""

    def test_settings_loads_from_env(self) -> None:
        """Settings object loads values from environment variables."""
        settings = Settings()
        assert settings.DATABASE_URL == "sqlite+aiosqlite:///:memory:"
        assert settings.ENVIRONMENT == "testing"
        assert settings.APP_NAME == "RealTalk Simulator"

    def test_is_testing_returns_true_in_test_env(self) -> None:
        """is_testing property returns True when ENVIRONMENT is 'testing'."""
        settings = Settings()
        assert settings.is_testing is True

    def test_is_testing_returns_false_for_development(self) -> None:
        """is_testing property returns False when ENVIRONMENT is not 'testing'."""
        original = os.environ["ENVIRONMENT"]
        os.environ["ENVIRONMENT"] = "development"
        try:
            settings = Settings()
            assert settings.is_testing is False
        finally:
            os.environ["ENVIRONMENT"] = original

    def test_settings_default_values(self) -> None:
        """Default values are applied for optional fields."""
        settings = Settings()
        assert settings.JWT_ALGORITHM == "HS256"
        assert settings.ACCESS_TOKEN_EXPIRE_MINUTES == 30
        assert settings.FREE_DAILY_CONVERSATIONS == 5
        assert settings.FREE_DAILY_PVP == 2
        assert settings.FREE_DAILY_SPEAKING == 2

    def test_settings_debug_flag(self) -> None:
        """DEBUG flag is correctly parsed as boolean."""
        settings = Settings()
        assert settings.DEBUG is True
