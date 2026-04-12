"""FastAPI application entry point.

Creates and configures the main application instance with middleware,
exception handlers, logging, and routers.
"""

from contextlib import asynccontextmanager
from collections.abc import AsyncGenerator

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api.v1.router import api_v1_router
from app.api.ws import ws_router
from app.core.config import get_settings
from app.core.exception_handlers import register_exception_handlers
from app.core.logging_config import get_logger, setup_logging

settings = get_settings()
setup_logging(settings.ENVIRONMENT)
logger = get_logger(__name__)


@asynccontextmanager
async def lifespan(application: FastAPI) -> AsyncGenerator[None, None]:
    """Application lifespan handler for startup and shutdown events.

    Initializes database tables, seeds data, and generates daily missions.

    Args:
        application: The FastAPI app instance.
    """
    logger.info(
        "application_started",
        app_name=settings.APP_NAME,
        version=settings.APP_VERSION,
        environment=settings.ENVIRONMENT,
    )

    from app.db.init_db import init_db
    await init_db()
    logger.info("database_initialized")

    if settings.ENVIRONMENT != "testing":
        try:
            from app.db.seed_data import seed_database
            await seed_database()
            logger.info("seed_data_loaded")
        except Exception:
            logger.exception("seed_data_failed")

    yield
    logger.info("application_stopped")


app = FastAPI(
    title="RealTalk Simulator API",
    description=(
        "AI-powered English practice platform with "
        "real-world conversation simulation"
    ),
    version=settings.APP_VERSION,
    lifespan=lifespan,
)

# CORS middleware
if settings.ENVIRONMENT == "production":
    _allowed_origins = ["https://realtalk.uz", "https://www.realtalk.uz"]
else:
    _allowed_origins = ["*"]
app.add_middleware(
    CORSMiddleware,
    allow_origins=_allowed_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

from app.core.rate_limiter import RateLimitMiddleware

app.add_middleware(RateLimitMiddleware)

register_exception_handlers(app)
app.include_router(api_v1_router)
app.include_router(ws_router)


@app.get("/health")
async def health_check() -> dict[str, str]:
    """Return application health status."""
    return {
        "status": "healthy",
        "app": settings.APP_NAME,
        "version": settings.APP_VERSION,
        "environment": settings.ENVIRONMENT,
    }
