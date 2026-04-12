"""Scenario repository — data access for conversation scenarios."""

from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.scenario import Scenario
from app.repositories.base import BaseRepository


class ScenarioRepository(BaseRepository[Scenario]):
    """Repository for Scenario model with filtering and random selection."""

    def __init__(self, session: AsyncSession) -> None:
        """Initialize with a database session.

        Args:
            session: The async database session.
        """
        super().__init__(Scenario, session)

    async def get_active(
        self,
        environment: str | None = None,
        difficulty: str | None = None,
        skip: int = 0,
        limit: int = 20,
    ) -> list[Scenario]:
        """Get active scenarios with optional environment/difficulty filters.

        Args:
            environment: Filter by environment name (optional).
            difficulty: Filter by CEFR difficulty level (optional).
            skip: Number of records to skip.
            limit: Maximum number of records to return.

        Returns:
            List of active Scenario instances matching the filters.
        """
        stmt = select(Scenario).where(Scenario.is_active.is_(True))
        if environment is not None:
            stmt = stmt.where(Scenario.environment == environment)
        if difficulty is not None:
            stmt = stmt.where(Scenario.difficulty == difficulty)
        stmt = stmt.offset(skip).limit(limit)
        result = await self.session.execute(stmt)
        return list(result.scalars().all())

    async def get_random_active(
        self,
        environment: str,
        difficulty: str,
    ) -> Scenario | None:
        """Get a random active scenario for the given environment and difficulty.

        Used as AI fallback when scenario generation fails.

        Args:
            environment: The environment name.
            difficulty: The CEFR difficulty level.

        Returns:
            A random Scenario, or None if no matching scenarios exist.
        """
        stmt = (
            select(Scenario)
            .where(
                Scenario.is_active.is_(True),
                Scenario.environment == environment,
                Scenario.difficulty == difficulty,
            )
            .order_by(func.random())
            .limit(1)
        )
        result = await self.session.execute(stmt)
        return result.scalar_one_or_none()

    async def count_by_environment(self, environment: str) -> int:
        """Count active scenarios in a given environment.

        Args:
            environment: The environment name.

        Returns:
            Count of active scenarios.
        """
        stmt = (
            select(func.count())
            .select_from(Scenario)
            .where(
                Scenario.is_active.is_(True),
                Scenario.environment == environment,
            )
        )
        result = await self.session.execute(stmt)
        return result.scalar_one()
