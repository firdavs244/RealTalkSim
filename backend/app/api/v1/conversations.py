"""Conversation API endpoints — start, respond, summary, history."""

from fastapi import APIRouter, Depends, Query
from sqlalchemy.ext.asyncio import AsyncSession

from app.api.deps import get_current_user, get_db
from app.models.user import User
from app.repositories.conversation_session_repo import ConversationSessionRepository
from app.repositories.conversation_turn_repo import ConversationTurnRepository
from app.repositories.mistake_repo import MistakeRepository
from app.repositories.scenario_repo import ScenarioRepository
from app.repositories.user_repo import UserRepository
from app.repositories.vocabulary_repo import VocabularyRepository
from app.schemas.conversation import (
    ConversationHistoryResponse,
    FeedbackDetail,
    RespondRequest,
    SessionSummaryResponse,
    StartConversationRequest,
    StartConversationResponse,
    TurnResultResponse,
    TurnSummary,
    WordProgress,
)
from app.services.conversation_service import ConversationService

router = APIRouter()


def _build_conversation_service(db: AsyncSession) -> ConversationService:
    """Create a ConversationService with all required repositories.

    Args:
        db: The async database session.

    Returns:
        ConversationService instance.
    """
    return ConversationService(
        session_repo=ConversationSessionRepository(db),
        turn_repo=ConversationTurnRepository(db),
        scenario_repo=ScenarioRepository(db),
        user_repo=UserRepository(db),
        vocab_repo=VocabularyRepository(db),
        mistake_repo=MistakeRepository(db),
    )


@router.post("/start", response_model=StartConversationResponse, status_code=201)
async def start_conversation(
    data: StartConversationRequest,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
) -> StartConversationResponse:
    """Start a new conversation session."""
    svc = _build_conversation_service(db)
    result = await svc.start_conversation(
        user=current_user,
        environment=data.environment,
        difficulty=data.difficulty,
    )
    return StartConversationResponse(**result)


@router.post("/{session_id}/respond", response_model=TurnResultResponse)
async def respond_to_npc(
    session_id: str,
    data: RespondRequest,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
) -> TurnResultResponse:
    """Send a response to the NPC in an active conversation."""
    svc = _build_conversation_service(db)
    result = await svc.process_user_response(
        session_id=session_id,
        user=current_user,
        user_response=data.user_response,
        mode=data.mode,
        hint_level_used=data.hint_level_used,
        translation_used=data.translation_used,
        response_time_seconds=data.response_time_seconds,
    )

    feedback_data = result.get("feedback", {})
    feedback = FeedbackDetail(
        vocabulary_score=feedback_data.get("vocabulary_score", 0),
        grammar_score=feedback_data.get("grammar_score", 0),
        tone_score=feedback_data.get("tone_score", 0),
        completeness_score=feedback_data.get("completeness_score", 0),
        grammar_feedback=feedback_data.get("grammar_feedback", ""),
        tone_feedback=feedback_data.get("tone_feedback", ""),
        suggestion=feedback_data.get("suggestion", ""),
        improved_version=feedback_data.get("improved_version", ""),
        cultural_tip=feedback_data.get("cultural_tip", ""),
    )

    words_progress = [
        WordProgress(**wp) for wp in result.get("words_progress", [])
    ]

    return TurnResultResponse(
        turn_number=result["turn_number"],
        score=result["score"],
        feedback=feedback,
        npc_next_message=result.get("npc_next_message"),
        npc_mood=result.get("npc_mood", "neutral"),
        combo_count=result.get("combo_count", 0),
        words_progress=words_progress,
        xp_earned=result.get("xp_earned", 0),
        is_final_turn=result.get("is_final_turn", False),
    )


@router.get("/{session_id}/summary", response_model=SessionSummaryResponse)
async def get_session_summary(
    session_id: str,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
) -> SessionSummaryResponse:
    """Get a completed session's summary."""
    svc = _build_conversation_service(db)
    result = await svc.get_session_summary(session_id, current_user.id)

    turns = [
        TurnSummary(
            turn_number=t["turn_number"],
            npc_message=t["npc_message"],
            user_response=t.get("user_response"),
            score=t.get("score"),
            feedback=FeedbackDetail(**t["feedback"]) if t.get("feedback") else None,
        )
        for t in result.get("turns", [])
    ]

    return SessionSummaryResponse(
        session_id=result["session_id"],
        scenario_title=result.get("scenario_title", ""),
        total_score=result.get("total_score", 0),
        xp_earned=result.get("xp_earned", 0),
        level_up=result.get("level_up", False),
        new_level=result.get("new_level"),
        outcome=result.get("outcome", "neutral"),
        outcome_description=result.get("outcome_description", ""),
        turns=turns,
        words_learned=result.get("words_learned", []),
        words_to_review=result.get("words_to_review", []),
        mistake_patterns=result.get("mistake_patterns", []),
        cultural_tips=result.get("cultural_tips", []),
    )


@router.get("/history", response_model=ConversationHistoryResponse)
async def get_conversation_history(
    skip: int = Query(default=0, ge=0),
    limit: int = Query(default=20, ge=1, le=100),
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
) -> ConversationHistoryResponse:
    """Get the user's conversation history (paginated)."""
    svc = _build_conversation_service(db)
    result = await svc.get_conversation_history(current_user.id, skip, limit)
    return ConversationHistoryResponse(**result)
