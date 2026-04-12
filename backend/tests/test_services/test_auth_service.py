"""Tests for app.services.auth_service module."""

from datetime import date, timedelta
from unittest.mock import patch

import pytest

from app.core.exceptions import (
    AlreadyExistsException,
    ForbiddenException,
    UnauthorizedException,
)
from app.core.security import hash_password
from app.repositories.user_repo import UserRepository
from app.schemas.auth import LoginRequest, RegisterRequest
from app.services.auth_service import AuthService


class TestRegister:
    """Registration tests."""

    async def test_register_success_returns_user_and_token(
        self, db_session
    ) -> None:
        """Successful registration returns a user and JWT token."""
        repo = UserRepository(db_session)
        service = AuthService(repo)
        data = RegisterRequest(
            email="new@example.com",
            password="password123",
            full_name="New User",
            preferred_level="A2",
        )
        user, token = await service.register(data)
        assert user.email == "new@example.com"
        assert user.full_name == "New User"
        assert isinstance(token, str)
        assert len(token) > 0

    async def test_register_duplicate_email_raises_already_exists(
        self, db_session
    ) -> None:
        """Registering with an existing email raises AlreadyExistsException."""
        repo = UserRepository(db_session)
        service = AuthService(repo)
        data = RegisterRequest(
            email="dup@example.com",
            password="password123",
            full_name="First User",
        )
        await service.register(data)
        with pytest.raises(AlreadyExistsException):
            await service.register(data)


class TestLogin:
    """Login tests."""

    async def test_login_success_returns_user_and_token(
        self, db_session
    ) -> None:
        """Successful login returns a user and JWT token."""
        repo = UserRepository(db_session)
        service = AuthService(repo)
        await repo.create({
            "email": "login@example.com",
            "hashed_password": hash_password("password123"),
            "full_name": "Login User",
        })
        data = LoginRequest(email="login@example.com", password="password123")
        user, token = await service.login(data)
        assert user.email == "login@example.com"
        assert isinstance(token, str)

    async def test_login_wrong_email_raises_unauthorized(
        self, db_session
    ) -> None:
        """Non-existent email raises UnauthorizedException."""
        repo = UserRepository(db_session)
        service = AuthService(repo)
        data = LoginRequest(
            email="nonexistent@example.com", password="password123"
        )
        with pytest.raises(UnauthorizedException):
            await service.login(data)

    async def test_login_wrong_password_raises_unauthorized(
        self, db_session
    ) -> None:
        """Wrong password raises UnauthorizedException."""
        repo = UserRepository(db_session)
        service = AuthService(repo)
        await repo.create({
            "email": "wrongpw@example.com",
            "hashed_password": hash_password("correctpass"),
            "full_name": "Wrong PW User",
        })
        data = LoginRequest(
            email="wrongpw@example.com", password="wrongpass"
        )
        with pytest.raises(UnauthorizedException):
            await service.login(data)

    async def test_login_inactive_user_raises_forbidden(
        self, db_session
    ) -> None:
        """Deactivated user login raises ForbiddenException."""
        repo = UserRepository(db_session)
        service = AuthService(repo)
        await repo.create({
            "email": "inactive@example.com",
            "hashed_password": hash_password("password123"),
            "full_name": "Inactive User",
            "is_active": False,
        })
        data = LoginRequest(
            email="inactive@example.com", password="password123"
        )
        with pytest.raises(ForbiddenException):
            await service.login(data)


class TestGetCurrentUser:
    """Token-based user retrieval tests."""

    async def test_get_current_user_valid_token(
        self, db_session
    ) -> None:
        """Valid token returns the associated user."""
        repo = UserRepository(db_session)
        service = AuthService(repo)
        reg_data = RegisterRequest(
            email="current@example.com",
            password="password123",
            full_name="Current User",
        )
        user, token = await service.register(reg_data)
        fetched = await service.get_current_user(token)
        assert fetched.id == user.id

    async def test_get_current_user_invalid_token_raises(
        self, db_session
    ) -> None:
        """Invalid token raises UnauthorizedException."""
        repo = UserRepository(db_session)
        service = AuthService(repo)
        with pytest.raises(UnauthorizedException):
            await service.get_current_user("invalid-token")


class TestStreak:
    """Login streak logic tests."""

    async def test_streak_first_login_sets_to_1(
        self, db_session
    ) -> None:
        """First login ever sets streak to 1."""
        repo = UserRepository(db_session)
        service = AuthService(repo)
        await repo.create({
            "email": "first@example.com",
            "hashed_password": hash_password("password123"),
            "full_name": "First Login",
        })
        data = LoginRequest(
            email="first@example.com", password="password123"
        )
        user, _ = await service.login(data)
        assert user.streak_days == 1

    async def test_streak_consecutive_day_increments(
        self, db_session
    ) -> None:
        """Logging in on a consecutive day increments the streak."""
        repo = UserRepository(db_session)
        service = AuthService(repo)
        yesterday = date.today() - timedelta(days=1)
        await repo.create({
            "email": "streak@example.com",
            "hashed_password": hash_password("password123"),
            "full_name": "Streak User",
            "streak_days": 3,
            "last_active_date": yesterday,
        })
        data = LoginRequest(
            email="streak@example.com", password="password123"
        )
        user, _ = await service.login(data)
        assert user.streak_days == 4

    async def test_streak_same_day_no_change(
        self, db_session
    ) -> None:
        """Logging in again on the same day does not change the streak."""
        repo = UserRepository(db_session)
        service = AuthService(repo)
        today = date.today()
        await repo.create({
            "email": "sameday@example.com",
            "hashed_password": hash_password("password123"),
            "full_name": "Same Day User",
            "streak_days": 5,
            "last_active_date": today,
            "daily_usage_date": today,
        })
        data = LoginRequest(
            email="sameday@example.com", password="password123"
        )
        user, _ = await service.login(data)
        assert user.streak_days == 5

    async def test_streak_gap_resets_to_1(
        self, db_session
    ) -> None:
        """Missing two or more days resets the streak to 1."""
        repo = UserRepository(db_session)
        service = AuthService(repo)
        three_days_ago = date.today() - timedelta(days=3)
        await repo.create({
            "email": "gap@example.com",
            "hashed_password": hash_password("password123"),
            "full_name": "Gap User",
            "streak_days": 10,
            "last_active_date": three_days_ago,
        })
        data = LoginRequest(
            email="gap@example.com", password="password123"
        )
        user, _ = await service.login(data)
        assert user.streak_days == 1


class TestDailyCounters:
    """Daily counter reset tests."""

    async def test_daily_counters_reset_on_new_day(
        self, db_session
    ) -> None:
        """Counters reset to 0 when logging in on a new day."""
        repo = UserRepository(db_session)
        service = AuthService(repo)
        yesterday = date.today() - timedelta(days=1)
        await repo.create({
            "email": "newday@example.com",
            "hashed_password": hash_password("password123"),
            "full_name": "New Day User",
            "daily_conversations_used": 4,
            "daily_pvp_used": 1,
            "daily_speaking_used": 2,
            "daily_usage_date": yesterday,
            "last_active_date": yesterday,
        })
        data = LoginRequest(
            email="newday@example.com", password="password123"
        )
        user, _ = await service.login(data)
        assert user.daily_conversations_used == 0
        assert user.daily_pvp_used == 0
        assert user.daily_speaking_used == 0

    async def test_daily_counters_no_reset_same_day(
        self, db_session
    ) -> None:
        """Counters are not reset when logging in on the same day."""
        repo = UserRepository(db_session)
        service = AuthService(repo)
        today = date.today()
        await repo.create({
            "email": "keepcount@example.com",
            "hashed_password": hash_password("password123"),
            "full_name": "Keep Count User",
            "daily_conversations_used": 3,
            "daily_pvp_used": 1,
            "daily_speaking_used": 1,
            "daily_usage_date": today,
            "last_active_date": today,
        })
        data = LoginRequest(
            email="keepcount@example.com", password="password123"
        )
        user, _ = await service.login(data)
        assert user.daily_conversations_used == 3
