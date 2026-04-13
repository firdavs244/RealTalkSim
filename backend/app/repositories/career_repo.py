"""Career repository — data access for career ranks and history."""

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.career import CareerHistory, CareerRank
from app.repositories.base import BaseRepository


class CareerRankRepository(BaseRepository[CareerRank]):
    """Repository for CareerRank model."""

    def __init__(self, session: AsyncSession) -> None:
        super().__init__(CareerRank, session)

    async def get_by_level(self, level_order: int) -> CareerRank | None:
        stmt = select(CareerRank).where(CareerRank.level_order == level_order)
        result = await self.session.execute(stmt)
        return result.scalar_one_or_none()

    async def get_all_ordered(self) -> list[CareerRank]:
        stmt = select(CareerRank).order_by(CareerRank.level_order)
        result = await self.session.execute(stmt)
        return list(result.scalars().all())


class CareerHistoryRepository(BaseRepository[CareerHistory]):
    """Repository for CareerHistory model."""

    def __init__(self, session: AsyncSession) -> None:
        super().__init__(CareerHistory, session)

    async def get_user_history(self, user_id: str) -> list[CareerHistory]:
        stmt = (
            select(CareerHistory)
            .where(CareerHistory.user_id == user_id)
            .order_by(CareerHistory.promoted_at)
        )
        result = await self.session.execute(stmt)
        return list(result.scalars().all())
