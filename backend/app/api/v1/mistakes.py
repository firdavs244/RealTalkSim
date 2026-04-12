"""Mistakes API endpoints — journal and patterns."""

from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession

from app.api.deps import get_current_user, get_db
from app.models.user import User
from app.repositories.mistake_repo import MistakeRepository
from app.schemas.mistake import (
    MistakeEntry,
    MistakeListResponse,
    MistakePatternResponse,
)

router = APIRouter()


@router.get("/", response_model=MistakeListResponse)
async def get_mistakes(
    mistake_type: str | None = None,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
) -> MistakeListResponse:
    """Get the user's mistake journal, optionally filtered by type."""
    repo = MistakeRepository(db)
    mistakes = await repo.get_by_type(current_user.id, mistake_type)
    entries = [
        MistakeEntry(
            id=m.id,
            mistake_type=m.mistake_type,
            original_text=m.original_text,
            corrected_text=m.corrected_text or "",
            explanation=m.explanation or "",
            explanation_uz=getattr(m, "explanation_uz", None),
            occurrence_count=m.occurrence_count,
            is_resolved=m.is_resolved,
        )
        for m in mistakes
    ]
    return MistakeListResponse(mistakes=entries, total=len(entries))


@router.get("/patterns", response_model=MistakePatternResponse)
async def get_recurring_patterns(
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
) -> MistakePatternResponse:
    """Get recurring mistake patterns (3+ occurrences)."""
    repo = MistakeRepository(db)
    patterns = await repo.get_recurring(current_user.id)
    entries = [
        MistakeEntry(
            id=m.id,
            mistake_type=m.mistake_type,
            original_text=m.original_text,
            corrected_text=m.corrected_text or "",
            explanation=m.explanation or "",
            explanation_uz=getattr(m, "explanation_uz", None),
            occurrence_count=m.occurrence_count,
            is_resolved=m.is_resolved,
        )
        for m in patterns
    ]
    return MistakePatternResponse(patterns=entries, total=len(entries))


@router.post("/{mistake_id}/resolve", status_code=200)
async def resolve_mistake(
    mistake_id: str,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
) -> dict[str, str]:
    """Mark a mistake as resolved."""
    repo = MistakeRepository(db)
    resolved = await repo.mark_resolved(mistake_id)
    if not resolved:
        from app.core.exceptions import NotFoundException
        raise NotFoundException("Mistake not found")
    return {"status": "resolved", "mistake_id": mistake_id}
