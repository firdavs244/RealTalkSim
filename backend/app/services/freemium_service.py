"""Freemium service — centralized limit checking for free-tier users."""

from app.core.config import get_settings
from app.core.constants import ENVIRONMENTS_PREMIUM
from app.core.exceptions import ForbiddenException, FreemiumLimitException
from app.core.logging_config import get_logger
from app.models.user import User

logger = get_logger(__name__)


class FreemiumService:
    """Checks freemium limits before allowing resource consumption."""

    @staticmethod
    def check_conversation_limit(user: User) -> None:
        """Raise if the user has reached daily conversation limit.

        Args:
            user: The current user.

        Raises:
            FreemiumLimitException: If daily limit reached and user is not premium.
        """
        if user.effective_premium:
            return
        settings = get_settings()
        if user.daily_conversations_used >= settings.FREE_DAILY_CONVERSATIONS:
            logger.info("freemium_limit_hit", user_id=user.id, limit_type="conversations")
            raise FreemiumLimitException(
                f"Daily conversation limit ({settings.FREE_DAILY_CONVERSATIONS}) reached. "
                "Upgrade to Premium for unlimited conversations."
            )

    @staticmethod
    def check_pvp_limit(user: User) -> None:
        """Raise if the user has reached daily PvP limit.

        Args:
            user: The current user.

        Raises:
            FreemiumLimitException: If daily PvP limit reached.
        """
        if user.effective_premium:
            return
        settings = get_settings()
        if user.daily_pvp_used >= settings.FREE_DAILY_PVP:
            logger.info("freemium_limit_hit", user_id=user.id, limit_type="pvp")
            raise FreemiumLimitException(
                f"Daily PvP limit ({settings.FREE_DAILY_PVP}) reached. "
                "Upgrade to Premium for unlimited PvP battles."
            )

    @staticmethod
    def check_speaking_limit(user: User) -> None:
        """Raise if the user has reached daily speaking limit.

        Args:
            user: The current user.

        Raises:
            FreemiumLimitException: If daily speaking limit reached.
        """
        if user.effective_premium:
            return
        settings = get_settings()
        if user.daily_speaking_used >= settings.FREE_DAILY_SPEAKING:
            raise FreemiumLimitException(
                f"Daily speaking limit ({settings.FREE_DAILY_SPEAKING}) reached. "
                "Upgrade to Premium for unlimited speaking exercises."
            )

    @staticmethod
    def check_environment_access(user: User, environment: str) -> None:
        """Raise if environment is premium-only and user is not premium.

        Args:
            user: The current user.
            environment: The requested environment.

        Raises:
            ForbiddenException: If environment requires premium.
        """
        if user.effective_premium:
            return
        if environment in ENVIRONMENTS_PREMIUM:
            raise ForbiddenException(
                f"The '{environment}' environment requires Premium. "
                "Upgrade to access all environments."
            )

    @staticmethod
    def get_user_limits(user: User) -> dict[str, int | bool]:
        """Get current usage and limits for dashboard display.

        Args:
            user: The current user.

        Returns:
            Dict with limit info for each resource type.
        """
        settings = get_settings()
        is_premium = user.effective_premium
        unlimited = 999999
        return {
            "is_premium": is_premium,
            "conversations_used": user.daily_conversations_used,
            "conversations_limit": unlimited if is_premium else settings.FREE_DAILY_CONVERSATIONS,
            "pvp_used": user.daily_pvp_used,
            "pvp_limit": unlimited if is_premium else settings.FREE_DAILY_PVP,
            "speaking_used": user.daily_speaking_used,
            "speaking_limit": unlimited if is_premium else settings.FREE_DAILY_SPEAKING,
        }
