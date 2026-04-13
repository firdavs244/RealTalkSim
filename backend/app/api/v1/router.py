"""API v1 router — combines all v1 endpoint routers."""

from fastapi import APIRouter

from app.api.v1.auth import router as auth_router
from app.api.v1.conversations import router as conversations_router
from app.api.v1.missions import router as missions_router
from app.api.v1.mistakes import router as mistakes_router
from app.api.v1.progress import router as progress_router
from app.api.v1.scenarios import router as scenarios_router
from app.api.v1.pvp import router as pvp_router
from app.api.v1.translate import router as translate_router
from app.api.v1.vocabulary import router as vocabulary_router
from app.api.v1.career import router as career_router
from app.api.v1.roulette import router as roulette_router
from app.api.v1.reports import router as reports_router

api_v1_router = APIRouter(prefix="/api/v1")
api_v1_router.include_router(
    auth_router, prefix="/auth", tags=["Authentication"]
)
api_v1_router.include_router(
    scenarios_router, prefix="/scenarios", tags=["Scenarios"]
)
api_v1_router.include_router(
    conversations_router, prefix="/conversations", tags=["Conversations"]
)
api_v1_router.include_router(
    vocabulary_router, prefix="/vocabulary", tags=["Vocabulary"]
)
api_v1_router.include_router(
    mistakes_router, prefix="/mistakes", tags=["Mistakes"]
)
api_v1_router.include_router(
    progress_router, prefix="/progress", tags=["Progress"]
)
api_v1_router.include_router(
    missions_router, prefix="/missions", tags=["Missions"]
)
api_v1_router.include_router(
    translate_router, prefix="/translate", tags=["Translation"]
)
api_v1_router.include_router(
    pvp_router, prefix="/pvp", tags=["PvP Battles"]
)
api_v1_router.include_router(
    career_router, prefix="/career", tags=["Career Mode"]
)
api_v1_router.include_router(
    roulette_router, prefix="/roulette", tags=["Daily Roulette"]
)
api_v1_router.include_router(
    reports_router, prefix="/reports", tags=["Weekly Reports"]
)
