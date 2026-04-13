"""Weekly Report API endpoints — get/generate reports and AI coaching."""

from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession

from app.api.deps import get_current_user, get_db
from app.models.user import User
from app.repositories.career_repo import CareerRankRepository
from app.repositories.user_repo import UserRepository
from app.repositories.weekly_report_repo import WeeklyReportRepository
from app.services.weekly_report_service import WeeklyReportService

router = APIRouter()


def _build_report_service(db: AsyncSession) -> WeeklyReportService:
    return WeeklyReportService(
        report_repo=WeeklyReportRepository(db),
        user_repo=UserRepository(db),
        rank_repo=CareerRankRepository(db),
    )


@router.get("/latest")
async def get_latest_report(
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
) -> dict:
    """Get the latest weekly report (auto-generates if missing)."""
    svc = _build_report_service(db)
    return await svc.get_latest_report(current_user.id, current_user.is_premium)


@router.get("/history")
async def get_report_history(
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
) -> list[dict]:
    """Get recent weekly report summaries (last 8 weeks)."""
    svc = _build_report_service(db)
    return await svc.get_report_history(current_user.id)


@router.post("/{report_id}/read")
async def mark_report_read(
    report_id: str,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
) -> dict:
    """Mark a report as read."""
    svc = _build_report_service(db)
    await svc.mark_as_read(report_id, current_user.id)
    return {"status": "ok"}
