"""Test configuration and fixtures.

Uses SQLite (aiosqlite) for fast, isolated tests.
Each test function gets a fresh in-memory database.
"""

import os

# Set test environment variables BEFORE any app imports
os.environ["DATABASE_URL"] = "sqlite+aiosqlite:///:memory:"
os.environ["REDIS_URL"] = "redis://localhost:6379/1"
os.environ["SECRET_KEY"] = "test-secret-key-not-for-production-use-only"
os.environ["JWT_ALGORITHM"] = "HS256"
os.environ["ACCESS_TOKEN_EXPIRE_MINUTES"] = "30"
os.environ["OPENAI_API_KEY"] = "sk-test-fake-key"
os.environ["OPENAI_MODEL"] = "gpt-4o-mini"
os.environ["ENVIRONMENT"] = "testing"
os.environ["DEBUG"] = "true"
os.environ["APP_NAME"] = "RealTalk Simulator"
os.environ["APP_VERSION"] = "1.0.0-test"
os.environ["FREE_DAILY_CONVERSATIONS"] = "5"
os.environ["FREE_DAILY_PVP"] = "2"
os.environ["FREE_DAILY_SPEAKING"] = "2"

from collections.abc import AsyncGenerator

import httpx
import pytest
from sqlalchemy.ext.asyncio import (
    AsyncSession,
    async_sessionmaker,
    create_async_engine,
)

from app.core.config import get_settings
from app.core.security import create_access_token, hash_password

# Clear cached settings so test env vars are picked up
get_settings.cache_clear()

from app.models.base import Base
from app.models import (  # noqa: F401 — register all models for metadata
    User, Scenario, ConversationSession, ConversationTurn,
    UserVocabulary, MistakeLog, DailyMission, UserMission,
    PvPBattle, LeaderboardSnapshot,
)


@pytest.fixture
async def db_engine():
    """Create an async SQLite engine for testing.

    Creates all tables before yielding and drops them after.
    Each test gets a fresh in-memory database.
    """
    engine = create_async_engine(
        "sqlite+aiosqlite:///:memory:",
        echo=False,
    )
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)
    yield engine
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.drop_all)
    await engine.dispose()


@pytest.fixture
async def db_session(db_engine) -> AsyncGenerator[AsyncSession, None]:
    """Create an async session for testing.

    Yields a session bound to the test engine. Does not auto-commit
    so tests can control transaction boundaries.
    """
    session_factory = async_sessionmaker(
        db_engine,
        class_=AsyncSession,
        expire_on_commit=False,
    )
    async with session_factory() as session:
        yield session


@pytest.fixture
async def client(db_session) -> AsyncGenerator[httpx.AsyncClient, None]:
    """Create a test HTTP client with dependency overrides.

    Overrides the database session dependency so all requests
    use the test database.
    """
    from app.api.deps import get_db
    from app.main import app

    async def override_get_db() -> AsyncGenerator[AsyncSession, None]:
        """Yield the test session without commit/rollback wrapper."""
        yield db_session

    app.dependency_overrides[get_db] = override_get_db

    async with httpx.AsyncClient(
        transport=httpx.ASGITransport(app=app),
        base_url="http://test",
    ) as test_client:
        yield test_client

    app.dependency_overrides.clear()


@pytest.fixture
async def user_repo(db_session) -> "UserRepository":
    """Create a UserRepository with the test session."""
    from app.repositories.user_repo import UserRepository

    return UserRepository(db_session)


@pytest.fixture
async def auth_service(user_repo) -> "AuthService":
    """Create an AuthService with the test UserRepository."""
    from app.services.auth_service import AuthService

    return AuthService(user_repo)


@pytest.fixture
async def test_user(db_session) -> "User":
    """Create and return a test user in the database."""
    from app.models.user import User

    user = User(
        email="test@example.com",
        hashed_password=hash_password("testpass123"),
        full_name="Test User",
        preferred_level="A2",
    )
    db_session.add(user)
    await db_session.flush()
    await db_session.refresh(user)
    return user


@pytest.fixture
async def auth_headers(test_user) -> dict[str, str]:
    """Create authorization headers with a valid JWT token."""
    token = create_access_token(subject=str(test_user.id))
    return {"Authorization": f"Bearer {token}"}


@pytest.fixture
async def authenticated_client(
    client: httpx.AsyncClient, auth_headers: dict[str, str]
) -> httpx.AsyncClient:
    """HTTP client with auth headers pre-set."""
    client.headers.update(auth_headers)
    return client
