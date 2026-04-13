"""Roulette repository — data access for prizes, spin history, and inventory."""

from datetime import date

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.roulette import RoulettePrize, UserInventory, UserRouletteHistory
from app.repositories.base import BaseRepository


class RoulettePrizeRepository(BaseRepository[RoulettePrize]):
    """Repository for RoulettePrize model."""

    def __init__(self, session: AsyncSession) -> None:
        super().__init__(RoulettePrize, session)

    async def get_all_prizes(self) -> list[RoulettePrize]:
        stmt = select(RoulettePrize)
        result = await self.session.execute(stmt)
        return list(result.scalars().all())


class UserRouletteHistoryRepository(BaseRepository[UserRouletteHistory]):
    """Repository for UserRouletteHistory model."""

    def __init__(self, session: AsyncSession) -> None:
        super().__init__(UserRouletteHistory, session)


class UserInventoryRepository(BaseRepository[UserInventory]):
    """Repository for UserInventory model."""

    def __init__(self, session: AsyncSession) -> None:
        super().__init__(UserInventory, session)

    async def get_user_inventory(self, user_id: str) -> list[UserInventory]:
        stmt = select(UserInventory).where(UserInventory.user_id == user_id)
        result = await self.session.execute(stmt)
        return list(result.scalars().all())

    async def get_item(self, user_id: str, item_type: str) -> UserInventory | None:
        stmt = select(UserInventory).where(
            UserInventory.user_id == user_id,
            UserInventory.item_type == item_type,
        )
        result = await self.session.execute(stmt)
        return result.scalar_one_or_none()

    async def add_or_increment(self, user_id: str, item_type: str, quantity: int = 1) -> UserInventory:
        existing = await self.get_item(user_id, item_type)
        if existing:
            existing.quantity += quantity
            await self.session.flush()
            await self.session.refresh(existing)
            return existing
        item = UserInventory(user_id=user_id, item_type=item_type, quantity=quantity)
        self.session.add(item)
        await self.session.flush()
        await self.session.refresh(item)
        return item

    async def decrement(self, user_id: str, item_type: str) -> bool:
        item = await self.get_item(user_id, item_type)
        if not item or item.quantity <= 0:
            return False
        item.quantity -= 1
        await self.session.flush()
        return True
