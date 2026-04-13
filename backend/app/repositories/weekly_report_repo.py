"""Weekly report repository — data access for weekly analytics reports."""

from datetime import date

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.weekly_report import WeeklyReport
from app.repositories.base import BaseRepository


class WeeklyReportRepository(BaseRepository[WeeklyReport]):
    """Repository for WeeklyReport model."""

    def __init__(self, session: AsyncSession) -> None:
        super().__init__(WeeklyReport, session)

    async def get_for_week(self, user_id: str, week_start: date) -> WeeklyReport | None:
        stmt = select(WeeklyReport).where(
            WeeklyReport.user_id == user_id,
            WeeklyReport.week_start == week_start,
        )
        result = await self.session.execute(stmt)
        return result.scalar_one_or_none()

    async def get_latest(self, user_id: str) -> WeeklyReport | None:
        stmt = (
            select(WeeklyReport)
            .where(WeeklyReport.user_id == user_id)
            .order_by(WeeklyReport.week_start.desc())
            .limit(1)
        )
        result = await self.session.execute(stmt)
        return result.scalar_one_or_none()

    async def get_history(self, user_id: str, limit: int = 8) -> list[WeeklyReport]:
        stmt = (
            select(WeeklyReport)
            .where(WeeklyReport.user_id == user_id)
            .order_by(WeeklyReport.week_start.desc())
            .limit(limit)
        )
        result = await self.session.execute(stmt)
        return list(result.scalars().all())
