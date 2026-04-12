"""Scenario API endpoints — list environments and scenarios."""

from fastapi import APIRouter, Depends, Query
from sqlalchemy.ext.asyncio import AsyncSession

from app.api.deps import get_current_user, get_db
from app.core.constants import ALL_ENVIRONMENTS, ENVIRONMENTS_FREE, ENVIRONMENTS_PREMIUM
from app.models.user import User
from app.repositories.scenario_repo import ScenarioRepository
from app.schemas.scenario import (
    EnvironmentInfo,
    EnvironmentListResponse,
    ScenarioResponse,
)

router = APIRouter()

_ENV_DESCRIPTIONS: dict[str, str] = {
    "office": "Professional workplace conversations",
    "airport": "Travel and airport navigation",
    "school": "Academic and school settings",
    "hospital": "Medical and healthcare conversations",
    "restaurant": "Dining and food ordering",
    "hotel": "Hotel check-in and services",
    "job_interview": "Job interview preparation",
    "shopping_mall": "Shopping and retail interactions",
    "bank": "Banking and financial services",
}


@router.get("/environments", response_model=EnvironmentListResponse)
async def list_environments(
    current_user: User = Depends(get_current_user),
) -> EnvironmentListResponse:
    """List all environments with lock status based on user subscription."""
    envs: list[EnvironmentInfo] = []
    for env_id in ALL_ENVIRONMENTS:
        locked = (
            env_id in ENVIRONMENTS_PREMIUM and not current_user.effective_premium
        )
        envs.append(
            EnvironmentInfo(
                id=env_id,
                name=env_id.replace("_", " ").title(),
                description=_ENV_DESCRIPTIONS.get(env_id, ""),
                locked=locked,
                requires="premium" if env_id in ENVIRONMENTS_PREMIUM else None,
            )
        )
    return EnvironmentListResponse(environments=envs)


@router.get("/", response_model=list[ScenarioResponse])
async def list_scenarios(
    environment: str | None = None,
    difficulty: str | None = None,
    skip: int = Query(default=0, ge=0),
    limit: int = Query(default=20, ge=1, le=100),
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
) -> list[ScenarioResponse]:
    """List available scenarios with optional filters."""
    repo = ScenarioRepository(db)
    scenarios = await repo.get_active(environment, difficulty, skip, limit)
    return [
        ScenarioResponse(
            id=s.id,
            environment=s.environment,
            difficulty=s.difficulty,
            npc_name=s.npc_name,
            npc_role=s.npc_role,
            situation_title=s.situation_title,
            situation_description=s.situation_description,
            npc_opening_line=s.npc_opening_line,
            required_words=s.required_words,
            hint_level_1=s.hint_level_1,
            hint_level_2=s.hint_level_2,
            hint_level_3=s.hint_level_3,
            hint_uzbek=s.hint_uzbek,
            good_outcome_description=s.good_outcome_description,
            bad_outcome_description=s.bad_outcome_description,
            xp_reward=s.xp_reward,
        )
        for s in scenarios
    ]
