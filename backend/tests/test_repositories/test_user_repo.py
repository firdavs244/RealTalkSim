"""Tests for app.repositories.user_repo module."""

from datetime import date

import pytest

from app.core.exceptions import NotFoundException
from app.core.security import hash_password
from app.models.user import User
from app.repositories.user_repo import UserRepository


class TestUserRepository:
    """UserRepository CRUD and domain operation tests."""

    async def test_create_user(self, db_session) -> None:
        """Creating a user persists it with all provided fields."""
        repo = UserRepository(db_session)
        user = await repo.create({
            "email": "new@example.com",
            "hashed_password": hash_password("password123"),
            "full_name": "New User",
            "preferred_level": "A1",
        })
        assert user.email == "new@example.com"
        assert user.full_name == "New User"
        assert user.preferred_level == "A1"
        assert user.xp == 0
        assert user.level == 1
        assert user.id is not None

    async def test_get_by_email_found(self, db_session) -> None:
        """get_by_email returns user when email exists."""
        repo = UserRepository(db_session)
        await repo.create({
            "email": "found@example.com",
            "hashed_password": hash_password("password123"),
            "full_name": "Found User",
        })
        user = await repo.get_by_email("found@example.com")
        assert user is not None
        assert user.email == "found@example.com"

    async def test_get_by_email_not_found_returns_none(
        self, db_session
    ) -> None:
        """get_by_email returns None when email does not exist."""
        repo = UserRepository(db_session)
        user = await repo.get_by_email("nonexistent@example.com")
        assert user is None

    async def test_get_by_email_case_insensitive(self, db_session) -> None:
        """get_by_email matches regardless of case."""
        repo = UserRepository(db_session)
        await repo.create({
            "email": "CamelCase@Example.COM",
            "hashed_password": hash_password("password123"),
            "full_name": "Case User",
        })
        user = await repo.get_by_email("camelcase@example.com")
        assert user is not None
        assert user.full_name == "Case User"

    async def test_update_xp_adds_correctly(self, db_session) -> None:
        """update_xp adds positive delta to user's XP."""
        repo = UserRepository(db_session)
        user = await repo.create({
            "email": "xp@example.com",
            "hashed_password": hash_password("password123"),
            "full_name": "XP User",
        })
        updated = await repo.update_xp(user.id, 150)
        assert updated.xp == 150

    async def test_update_xp_user_not_found_raises(
        self, db_session
    ) -> None:
        """update_xp raises NotFoundException for missing user."""
        repo = UserRepository(db_session)
        with pytest.raises(NotFoundException):
            await repo.update_xp("nonexistent-id", 100)

    async def test_get_leaderboard_ordered_by_xp_desc(
        self, db_session
    ) -> None:
        """get_leaderboard returns users ordered by XP descending."""
        repo = UserRepository(db_session)
        await repo.create({
            "email": "low@example.com",
            "hashed_password": hash_password("p"),
            "full_name": "Low",
            "xp": 50,
        })
        await repo.create({
            "email": "high@example.com",
            "hashed_password": hash_password("p"),
            "full_name": "High",
            "xp": 500,
        })
        await repo.create({
            "email": "mid@example.com",
            "hashed_password": hash_password("p"),
            "full_name": "Mid",
            "xp": 200,
        })
        leaders = await repo.get_leaderboard(limit=10)
        assert len(leaders) == 3
        assert leaders[0].full_name == "High"
        assert leaders[1].full_name == "Mid"
        assert leaders[2].full_name == "Low"

    async def test_get_leaderboard_respects_limit(
        self, db_session
    ) -> None:
        """get_leaderboard returns at most 'limit' users."""
        repo = UserRepository(db_session)
        for i in range(5):
            await repo.create({
                "email": f"user{i}@example.com",
                "hashed_password": hash_password("p"),
                "full_name": f"User {i}",
                "xp": i * 100,
            })
        leaders = await repo.get_leaderboard(limit=2)
        assert len(leaders) == 2

    async def test_increment_daily_counter(self, db_session) -> None:
        """increment_daily_counter increases the named counter by 1."""
        repo = UserRepository(db_session)
        user = await repo.create({
            "email": "counter@example.com",
            "hashed_password": hash_password("p"),
            "full_name": "Counter User",
        })
        updated = await repo.increment_daily_counter(
            user.id, "conversations"
        )
        assert updated.daily_conversations_used == 1
        updated = await repo.increment_daily_counter(
            user.id, "conversations"
        )
        assert updated.daily_conversations_used == 2

    async def test_reset_daily_counters(self, db_session) -> None:
        """reset_daily_counters zeros all counters and sets the date."""
        repo = UserRepository(db_session)
        user = await repo.create({
            "email": "reset@example.com",
            "hashed_password": hash_password("p"),
            "full_name": "Reset User",
            "daily_conversations_used": 3,
            "daily_pvp_used": 1,
            "daily_speaking_used": 2,
        })
        today = date(2026, 4, 12)
        updated = await repo.reset_daily_counters(user.id, today)
        assert updated.daily_conversations_used == 0
        assert updated.daily_pvp_used == 0
        assert updated.daily_speaking_used == 0
        assert updated.daily_usage_date == today
