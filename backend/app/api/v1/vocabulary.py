"""Vocabulary API endpoints — list, stats, and weak words."""

from fastapi import APIRouter, Depends, Query
from sqlalchemy.ext.asyncio import AsyncSession

from app.api.deps import get_current_user, get_db
from app.models.user import User
from app.repositories.vocabulary_repo import VocabularyRepository
from app.schemas.vocabulary import (
    VocabularyListResponse,
    VocabularyStatsResponse,
    WordResponse,
)
from app.services.vocabulary_service import VocabularyService

router = APIRouter()


@router.get("/", response_model=VocabularyListResponse)
async def get_vocabulary(
    search: str | None = None,
    mastery_filter: str | None = None,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
) -> VocabularyListResponse:
    """Get the user's vocabulary list with optional filters."""
    repo = VocabularyRepository(db)
    svc = VocabularyService(repo)
    result = await svc.get_user_vocabulary(
        user_id=current_user.id,
        search_query=search,
        mastery_filter=mastery_filter,
    )
    words = [
        WordResponse(
            id=w.id,
            word=w.word,
            translation=w.translation or "",
            example_sentence=w.example_sentence,
            mastery_level=w.mastery_level,
            times_correct=w.times_correct,
            times_incorrect=w.times_incorrect,
            usage_count=w.usage_count,
            source_environment=w.source_environment,
            last_practiced=w.last_practiced,
        )
        for w in result["words"]
    ]
    return VocabularyListResponse(
        words=words,
        total=result["total"],
        mastered=result["mastered"],
        learning=result["learning"],
    )


@router.get("/stats", response_model=VocabularyStatsResponse)
async def get_vocabulary_stats(
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
) -> VocabularyStatsResponse:
    """Get vocabulary statistics summary."""
    repo = VocabularyRepository(db)
    svc = VocabularyService(repo)
    result = await svc.get_vocabulary_stats(current_user.id)
    return VocabularyStatsResponse(**result)


@router.get("/weak", response_model=list[WordResponse])
async def get_weak_words(
    limit: int = Query(default=10, ge=1, le=50),
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
) -> list[WordResponse]:
    """Get words that need the most practice."""
    repo = VocabularyRepository(db)
    weak = await repo.get_weak_words(current_user.id, limit=limit)
    return [
        WordResponse(
            id=w.id,
            word=w.word,
            translation=w.translation or "",
            example_sentence=w.example_sentence,
            mastery_level=w.mastery_level,
            times_correct=w.times_correct,
            times_incorrect=w.times_incorrect,
            usage_count=w.usage_count,
            source_environment=w.source_environment,
            last_practiced=w.last_practiced,
        )
        for w in weak
    ]
