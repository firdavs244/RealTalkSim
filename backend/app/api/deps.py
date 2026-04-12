"""FastAPI dependency injection functions.

Provides database sessions, current user extraction, and other
shared dependencies for API endpoints.
"""

from collections.abc import AsyncGenerator

from fastapi import Depends
from fastapi.security import OAuth2PasswordBearer
from sqlalchemy.ext.asyncio import AsyncSession

from app.db.session import get_async_session
from app.models.user import User
from app.repositories.user_repo import UserRepository
from app.services.auth_service import AuthService

oauth2_scheme = OAuth2PasswordBearer(tokenUrl="/api/v1/auth/login")


async def get_db() -> AsyncGenerator[AsyncSession, None]:
    """Yield a database session.

    Delegates to the session module's get_async_session generator
    which handles commit/rollback automatically.

    Yields:
        An AsyncSession instance.
    """
    async for session in get_async_session():
        yield session


async def get_current_user(
    token: str = Depends(oauth2_scheme),
    db: AsyncSession = Depends(get_db),
) -> User:
    """Extract and validate the current user from a JWT token.

    Args:
        token: The Bearer token from the Authorization header.
        db: The database session (injected).

    Returns:
        The authenticated User instance.

    Raises:
        UnauthorizedException: If the token is invalid or user not found.
        ForbiddenException: If the account is deactivated.
    """
    user_repo = UserRepository(db)
    auth_service = AuthService(user_repo)
    return await auth_service.get_current_user(token)
