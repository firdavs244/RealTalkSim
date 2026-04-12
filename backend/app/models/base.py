"""Base SQLAlchemy model and mixins.

All database models inherit from Base and use TimestampMixin for
standard id/created_at/updated_at columns.

UUID Compatibility Note:
    PostgreSQL uses native UUID columns. SQLite (used in tests) does
    not support UUID natively. We use String(36) for the primary key
    so it works with both dialects. UUIDs are stored as hyphenated
    strings ('550e8400-e29b-41d4-a716-446655440000'). This is a
    deliberate trade-off: slight storage inefficiency in production
    for seamless test compatibility without dialect-switching logic.

DateTime Note:
    SQLite does not support timezone-aware datetimes at the DB level.
    We use DateTime(timezone=False) in column definitions and handle
    timezone awareness in Python code (always UTC).
"""

import uuid
from datetime import datetime, timezone

from sqlalchemy import DateTime, String, func
from sqlalchemy.orm import DeclarativeBase, Mapped, mapped_column


class Base(DeclarativeBase):
    """Declarative base for all models."""


class TimestampMixin:
    """Adds id, created_at, updated_at to any model.

    Uses String(36) for UUIDs to maintain SQLite compatibility in tests
    while working correctly with PostgreSQL in production.
    """

    id: Mapped[str] = mapped_column(
        String(36),
        primary_key=True,
        default=lambda: str(uuid.uuid4()),
    )
    created_at: Mapped[datetime] = mapped_column(
        DateTime(),
        server_default=func.now(),
        default=lambda: datetime.now(timezone.utc),
    )
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(),
        server_default=func.now(),
        onupdate=lambda: datetime.now(timezone.utc),
        default=lambda: datetime.now(timezone.utc),
    )
