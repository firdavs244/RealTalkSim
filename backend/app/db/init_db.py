"""Database initialization — table creation and seed data.

This module is idempotent: safe to run multiple times.
Used by tests (conftest.py) and for manual development setup.
"""

import asyncio

from app.core.logging_config import get_logger
from app.db.session import engine
from app.models import Base  # noqa: F401 — registers all models

logger = get_logger(__name__)


async def init_db() -> None:
    """Create all database tables.

    Uses the async engine to run DDL synchronously within a
    connection context. Does not drop existing tables.
    """
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)
    logger.info("database_tables_created")


def main() -> None:
    """Entry point for manual database initialization."""
    asyncio.run(init_db())


if __name__ == "__main__":
    main()
