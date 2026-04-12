"""PvP battle repository — data access for player vs player battles."""

from uuid import UUID

from sqlalchemy import or_, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.pvp import PvPBattle
from app.repositories.base import BaseRepository


class PvPRepository(BaseRepository[PvPBattle]):
    """Repository for PvPBattle with matchmaking and history queries."""

    def __init__(self, session: AsyncSession) -> None:
        """Initialize with a database session.

        Args:
            session: The async database session.
        """
        super().__init__(PvPBattle, session)

    async def get_waiting_battles(
        self,
        environment: str | None = None,
        difficulty: str | None = None,
    ) -> list[PvPBattle]:
        """Get battles waiting for a second player.

        Args:
            environment: Optional environment filter.
            difficulty: Optional difficulty filter.

        Returns:
            List of waiting PvPBattle instances.
        """
        stmt = select(PvPBattle).where(PvPBattle.status == "waiting")
        if environment is not None:
            stmt = stmt.where(PvPBattle.environment == environment)
        if difficulty is not None:
            stmt = stmt.where(PvPBattle.difficulty == difficulty)
        stmt = stmt.order_by(PvPBattle.created_at.asc())
        result = await self.session.execute(stmt)
        return list(result.scalars().all())

    async def get_active_battle(
        self, user_id: UUID | str
    ) -> PvPBattle | None:
        """Get a user's currently active battle.

        Args:
            user_id: The user's primary key.

        Returns:
            Active PvPBattle, or None.
        """
        uid = str(user_id)
        stmt = select(PvPBattle).where(
            PvPBattle.status.in_(["waiting", "active"]),
            or_(
                PvPBattle.player1_id == uid,
                PvPBattle.player2_id == uid,
            ),
        )
        result = await self.session.execute(stmt)
        return result.scalar_one_or_none()

    async def get_user_history(
        self,
        user_id: UUID | str,
        skip: int = 0,
        limit: int = 20,
    ) -> list[PvPBattle]:
        """Get a user's battle history (completed battles).

        Args:
            user_id: The user's primary key.
            skip: Number of records to skip.
            limit: Maximum number of records to return.

        Returns:
            List of completed PvPBattle instances, newest first.
        """
        uid = str(user_id)
        stmt = (
            select(PvPBattle)
            .where(
                PvPBattle.status == "completed",
                or_(
                    PvPBattle.player1_id == uid,
                    PvPBattle.player2_id == uid,
                ),
            )
            .order_by(PvPBattle.created_at.desc())
            .offset(skip)
            .limit(limit)
        )
        result = await self.session.execute(stmt)
        return list(result.scalars().all())
