"""Authentication service — registration, login, and session management."""

from datetime import date, timedelta

from app.core.exceptions import (
    AlreadyExistsException,
    ForbiddenException,
    UnauthorizedException,
)
from app.core.logging_config import get_logger
from app.core.security import (
    create_access_token,
    hash_password,
    verify_access_token,
    verify_password,
)
from app.models.user import User
from app.repositories.user_repo import UserRepository
from app.schemas.auth import LoginRequest, RegisterRequest

logger = get_logger(__name__)

_LOGIN_FAILURE_MESSAGE = "Invalid email or password"
_ONE_DAY = timedelta(days=1)


class AuthService:
    """Handles user registration, login, and session management.

    All authentication business logic lives here. The API layer
    delegates to this service and only handles HTTP concerns.
    """

    def __init__(self, user_repo: UserRepository) -> None:
        """Initialize with a UserRepository.

        Args:
            user_repo: Repository for user data access.
        """
        self._user_repo = user_repo

    async def register(self, data: RegisterRequest) -> tuple[User, str]:
        """Register a new user account.

        Args:
            data: Registration payload with email, password, name, level.

        Returns:
            Tuple of (created User, JWT token string).

        Raises:
            AlreadyExistsException: If email is already registered.
        """
        existing = await self._user_repo.get_by_email(data.email)
        if existing is not None:
            raise AlreadyExistsException("Email already registered")

        hashed = hash_password(data.password)
        user = await self._user_repo.create({
            "email": data.email,
            "hashed_password": hashed,
            "full_name": data.full_name,
            "preferred_level": data.preferred_level,
        })

        token = create_access_token(subject=str(user.id))
        logger.info("user_registered", user_id=user.id, email=data.email)
        return (user, token)

    async def login(self, data: LoginRequest) -> tuple[User, str]:
        """Authenticate a user and return a token.

        Uses the same error message for invalid email and wrong password
        to prevent user enumeration attacks.

        Args:
            data: Login payload with email and password.

        Returns:
            Tuple of (authenticated User, JWT token string).

        Raises:
            UnauthorizedException: If email not found or password wrong.
            ForbiddenException: If the account is deactivated.
        """
        user = await self._user_repo.get_by_email(data.email)
        if user is None:
            raise UnauthorizedException(_LOGIN_FAILURE_MESSAGE)

        if not verify_password(data.password, user.hashed_password):
            raise UnauthorizedException(_LOGIN_FAILURE_MESSAGE)

        if not user.is_active:
            raise ForbiddenException("Account is deactivated")

        user = await self._update_streak(user)
        user = await self._maybe_reset_daily_counters(user)

        token = create_access_token(subject=str(user.id))
        logger.info("user_logged_in", user_id=user.id)
        return (user, token)

    async def get_current_user(self, token: str) -> User:
        """Get the user associated with a JWT token.

        Args:
            token: The JWT string from the Authorization header.

        Returns:
            The authenticated User instance.

        Raises:
            UnauthorizedException: If token is invalid or user not found.
            ForbiddenException: If the account is deactivated.
        """
        payload = verify_access_token(token)
        user_id = payload["sub"]

        user = await self._user_repo.get_by_id(user_id)
        if user is None:
            raise UnauthorizedException("User not found")

        if not user.is_active:
            raise ForbiddenException("Account is deactivated")

        return user

    async def _update_streak(self, user: User) -> User:
        """Update the user's login streak based on last active date.

        Logic:
          - First login ever -> streak = 1
          - Same day -> no change
          - Consecutive day -> streak + 1
          - Gap of 2+ days -> streak = 1

        Args:
            user: The user to update.

        Returns:
            The (possibly updated) user.
        """
        today = date.today()

        if user.last_active_date is None:
            new_streak = 1
        elif user.last_active_date == today:
            return user
        elif user.last_active_date == today - _ONE_DAY:
            new_streak = user.streak_days + 1
        else:
            new_streak = 1

        return await self._user_repo.update_streak(
            user.id, new_streak, today
        )

    async def _maybe_reset_daily_counters(self, user: User) -> User:
        """Reset daily usage counters if the date has changed.

        Args:
            user: The user to check and possibly reset.

        Returns:
            The (possibly updated) user.
        """
        today = date.today()
        if user.daily_usage_date is None or user.daily_usage_date != today:
            return await self._user_repo.reset_daily_counters(
                user.id, today
            )
        return user
