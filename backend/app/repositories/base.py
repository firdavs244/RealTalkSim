"""Base repository with generic async CRUD operations.

All specific repositories extend this class to inherit standard
create, read, update, delete functionality. Custom query methods
are added in subclasses.
"""

from typing import Generic, TypeVar
from uuid import UUID

from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.base import Base

ModelType = TypeVar("ModelType", bound=Base)


class BaseRepository(Generic[ModelType]):
    """Generic async CRUD repository for SQLAlchemy models.

    Uses session.flush() instead of session.commit() so that the
    session dependency handles commit/rollback at the request boundary.
    This ensures atomicity across multiple operations in one request.

    Args:
        model: The SQLAlchemy model class.
        session: The async database session.
    """

    def __init__(self, model: type[ModelType], session: AsyncSession) -> None:
        """Initialize with a model class and database session.

        Args:
            model: The SQLAlchemy model class to operate on.
            session: The async database session.
        """
        self.model = model
        self.session = session

    async def get_by_id(self, id: UUID | str) -> ModelType | None:
        """Get a single record by ID.

        Args:
            id: The record's primary key.

        Returns:
            The model instance, or None if not found.
        """
        stmt = select(self.model).where(self.model.id == str(id))
        result = await self.session.execute(stmt)
        return result.scalar_one_or_none()

    async def get_all(
        self, skip: int = 0, limit: int = 100
    ) -> list[ModelType]:
        """Get a paginated list of records.

        Args:
            skip: Number of records to skip (offset).
            limit: Maximum number of records to return.

        Returns:
            List of model instances.
        """
        stmt = select(self.model).offset(skip).limit(limit)
        result = await self.session.execute(stmt)
        return list(result.scalars().all())

    async def create(self, data: dict[str, object]) -> ModelType:
        """Create a new record from a dictionary of field values.

        Args:
            data: Dictionary mapping column names to values.

        Returns:
            The newly created model instance with generated fields populated.
        """
        instance = self.model(**data)
        self.session.add(instance)
        await self.session.flush()
        await self.session.refresh(instance)
        return instance

    async def update(
        self, id: UUID | str, data: dict[str, object]
    ) -> ModelType | None:
        """Update a record by ID with the provided fields.

        Only updates fields present in the data dict.

        Args:
            id: The record's primary key.
            data: Dictionary of fields to update.

        Returns:
            The updated model instance, or None if not found.
        """
        instance = await self.get_by_id(id)
        if instance is None:
            return None
        for key, value in data.items():
            setattr(instance, key, value)
        await self.session.flush()
        await self.session.refresh(instance)
        return instance

    async def delete(self, id: UUID | str) -> bool:
        """Delete a record by ID.

        Args:
            id: The record's primary key.

        Returns:
            True if the record was deleted, False if not found.
        """
        instance = await self.get_by_id(id)
        if instance is None:
            return False
        await self.session.delete(instance)
        await self.session.flush()
        return True

    async def count(self) -> int:
        """Count total records of this model type.

        Returns:
            The total number of records.
        """
        stmt = select(func.count()).select_from(self.model)
        result = await self.session.execute(stmt)
        return result.scalar_one()
