"""Mission service — manages daily missions lifecycle."""

from datetime import date, datetime, timezone

from app.core.constants import ALL_ENVIRONMENTS, MVP_LEVELS
from app.core.exceptions import NotFoundException, ValidationException
from app.core.logging_config import get_logger
from app.repositories.mission_repo import MissionRepository
from app.repositories.user_repo import UserRepository
from app.services.xp_service import XPService

logger = get_logger(__name__)

_MISSION_XP_REWARD = 200

_DAILY_MISSION_TEMPLATES: list[dict[str, str | int | list[str] | bool]] = [
    {
        "title": "First Steps",
        "description": "Complete a conversation at the office",
        "environment": "office",
        "difficulty": "A2",
        "target_words": ["meeting", "deadline", "schedule"],
        "xp_reward": _MISSION_XP_REWARD,
        "is_premium": False,
    },
    {
        "title": "Airport Navigator",
        "description": "Navigate through airport situations",
        "environment": "airport",
        "difficulty": "A2",
        "target_words": ["boarding", "passport", "gate"],
        "xp_reward": _MISSION_XP_REWARD,
        "is_premium": False,
    },
    {
        "title": "Hotel Check-in",
        "description": "Handle hotel check-in conversation",
        "environment": "hotel",
        "difficulty": "B1",
        "target_words": ["reservation", "checkout", "amenities"],
        "xp_reward": int(_MISSION_XP_REWARD * 1.5),
        "is_premium": True,
    },
]


class MissionService:
    """Manages daily mission generation, tracking, and completion."""

    def __init__(
        self,
        mission_repo: MissionRepository,
        user_repo: UserRepository,
    ) -> None:
        """Initialize with required repositories.

        Args:
            mission_repo: Mission repository.
            user_repo: User repository.
        """
        self._mission_repo = mission_repo
        self._user_repo = user_repo

    async def get_today_missions(self, user_id: str) -> list[dict[str, object]]:
        """Get today's missions for a user with completion status.

        Args:
            user_id: The user's ID.

        Returns:
            List of mission info dicts.
        """
        today = date.today()
        missions = await self._mission_repo.get_today_missions(today)
        result: list[dict[str, object]] = []
        for m in missions:
            status = await self._mission_repo.get_user_mission_status(user_id, m.id)
            result.append({
                "id": m.id,
                "title": m.title,
                "description": m.description,
                "environment": m.environment,
                "difficulty": m.difficulty,
                "target_words": m.target_words,
                "xp_reward": m.xp_reward,
                "is_premium": m.is_premium,
                "completed": status.completed if status else False,
                "completed_at": status.completed_at if status and status.completed else None,
            })
        return result

    async def complete_mission(
        self, user_id: str, mission_id: str
    ) -> dict[str, object]:
        """Mark a mission as completed and award XP.

        Args:
            user_id: The user's ID.
            mission_id: The mission ID.

        Returns:
            Dict with completion status and XP info.

        Raises:
            NotFoundException: If mission not found.
            ValidationException: If already completed.
        """
        mission = await self._mission_repo.get_by_id(mission_id)
        if mission is None:
            raise NotFoundException("Mission not found")

        status = await self._mission_repo.get_user_mission_status(user_id, mission_id)
        if status is not None and status.completed:
            raise ValidationException("Mission already completed")

        await self._mission_repo.complete_mission(user_id, mission_id)

        user = await self._user_repo.get_by_id(user_id)
        if user is None:
            raise NotFoundException("User not found")

        old_xp = user.xp
        xp_earned = mission.xp_reward
        await self._user_repo.update_xp(user_id, xp_earned)
        leveled_up, new_level = XPService.check_level_up(old_xp, old_xp + xp_earned)
        if leveled_up and new_level is not None:
            await self._user_repo.update_level(user_id, new_level)

        logger.info(
            "Mission %s completed by user %s, +%d XP",
            mission_id, user_id, xp_earned,
        )

        return {
            "mission_id": mission_id,
            "xp_earned": xp_earned,
            "level_up": leveled_up,
            "new_level": new_level,
        }

    async def generate_daily_missions(self) -> int:
        """Generate daily missions from templates (idempotent).

        Returns:
            Number of missions created.
        """
        today = date.today()
        already_exist = await self._mission_repo.missions_exist_for_date(today)
        if already_exist:
            return 0

        created = 0
        for template in _DAILY_MISSION_TEMPLATES:
            await self._mission_repo.create({
                "title": template["title"],
                "description": str(template["description"]),
                "environment": str(template["environment"]),
                "difficulty": str(template["difficulty"]),
                "target_words": list(template["target_words"]),
                "xp_reward": int(template["xp_reward"]),
                "active_date": today,
                "is_premium": bool(template["is_premium"]),
            })
            created += 1
            logger.debug("Created mission '%s'", template["title"])

        return created
