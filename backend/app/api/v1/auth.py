"""Authentication API endpoints — register, login, and profile."""

from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession

from app.api.deps import get_current_user, get_db
from app.core.config import get_settings
from app.models.user import User
from app.repositories.user_repo import UserRepository
from app.schemas.auth import (
    LoginRequest,
    RegisterRequest,
    TokenResponse,
    UserResponse,
)
from app.services.auth_service import AuthService

router = APIRouter()

_UNLIMITED_DAILY_LIMIT = 999999


def _build_user_response(user: User) -> UserResponse:
    """Convert a User model to a UserResponse schema.

    Computes the daily_conversations_limit based on premium status.

    Args:
        user: The User ORM instance.

    Returns:
        A UserResponse Pydantic model.
    """
    settings = get_settings()
    if user.effective_premium:
        daily_limit = _UNLIMITED_DAILY_LIMIT
    else:
        daily_limit = settings.FREE_DAILY_CONVERSATIONS

    return UserResponse(
        id=str(user.id),
        email=user.email,
        full_name=user.full_name,
        preferred_level=user.preferred_level,
        xp=user.xp,
        level=user.level,
        streak_days=user.streak_days,
        is_premium=user.is_premium,
        daily_conversations_used=user.daily_conversations_used,
        daily_conversations_limit=daily_limit,
        created_at=user.created_at,
    )


@router.post("/register", response_model=TokenResponse, status_code=201)
async def register(
    data: RegisterRequest, db: AsyncSession = Depends(get_db)
) -> TokenResponse:
    """Register a new user account.

    Returns a JWT token and user profile on success.
    """
    user_repo = UserRepository(db)
    auth_service = AuthService(user_repo)
    user, token = await auth_service.register(data)
    user_response = _build_user_response(user)
    return TokenResponse(access_token=token, user=user_response)


@router.post("/login", response_model=TokenResponse)
async def login(
    data: LoginRequest, db: AsyncSession = Depends(get_db)
) -> TokenResponse:
    """Authenticate and get an access token."""
    user_repo = UserRepository(db)
    auth_service = AuthService(user_repo)
    user, token = await auth_service.login(data)
    user_response = _build_user_response(user)
    return TokenResponse(access_token=token, user=user_response)


@router.get("/me", response_model=UserResponse)
async def get_me(
    current_user: User = Depends(get_current_user),
) -> UserResponse:
    """Get the current user's profile."""
    return _build_user_response(current_user)
