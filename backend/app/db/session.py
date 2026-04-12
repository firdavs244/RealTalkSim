"""Async SQLAlchemy engine and session management.

Creates the async engine and session factory based on configuration.
Provides an async generator for FastAPI dependency injection that
handles commit/rollback at the request boundary.
"""

from collections.abc import AsyncGenerator

from sqlalchemy.ext.asyncio import (
    AsyncSession,
    async_sessionmaker,
    create_async_engine,
)

from app.core.config import get_settings

settings = get_settings()

_engine_kwargs: dict[str, int | bool] = {}
if settings.is_testing:
    _engine_kwargs["echo"] = False
else:
    _engine_kwargs["echo"] = settings.DEBUG
    _engine_kwargs["pool_size"] = 20
    _engine_kwargs["max_overflow"] = 10

engine = create_async_engine(
    settings.DATABASE_URL,
    future=True,
    **_engine_kwargs,
)

async_session_factory = async_sessionmaker(
    engine,
    class_=AsyncSession,
    expire_on_commit=False,
)


async def get_async_session() -> AsyncGenerator[AsyncSession, None]:
    """Yield an async database session with automatic commit/rollback.

    The session commits on successful completion and rolls back on
    any exception. Use this as a FastAPI dependency.

    Yields:
        An AsyncSession instance.
    """
    async with async_session_factory() as session:
        try:
            yield session
            await session.commit()
        except Exception:
            await session.rollback()
            raise
