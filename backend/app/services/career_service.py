"""Career service — promotion checking, career progress, and rank management."""

from app.core.logging_config import get_logger
from app.models.base import utc_now
from app.models.user import User
from app.repositories.career_repo import CareerHistoryRepository, CareerRankRepository
from app.repositories.conversation_session_repo import ConversationSessionRepository
from app.repositories.user_repo import UserRepository

from sqlalchemy import func, select
from app.models.conversation import ConversationSession

logger = get_logger(__name__)


class CareerService:
    """Handles career rank progression and promotion logic."""

    def __init__(
        self,
        rank_repo: CareerRankRepository,
        history_repo: CareerHistoryRepository,
        user_repo: UserRepository,
        session_repo: ConversationSessionRepository,
    ) -> None:
        self._rank_repo = rank_repo
        self._history_repo = history_repo
        self._user_repo = user_repo
        self._session_repo = session_repo

    async def _ensure_career_rank(self, user: User) -> User:
        """Assign Intern rank if user has no career rank."""
        if user.career_rank_id is not None:
            return user
        intern = await self._rank_repo.get_by_level(1)
        if intern:
            user.career_rank_id = intern.id
            user.career_started_at = utc_now()
            await self._user_repo.session.flush()
        return user

    async def check_promotion(self, user_id: str) -> dict | None:
        user = await self._user_repo.get_by_id(user_id)
        if not user:
            return None
        user = await self._ensure_career_rank(user)
        if not user.career_rank_id:
            return None

        current_rank = await self._rank_repo.get_by_id(user.career_rank_id)
        if not current_rank:
            return None

        next_rank = await self._rank_repo.get_by_level(current_rank.level_order + 1)
        if not next_rank:
            return None  # Already CEO

        if next_rank.is_premium_required and not user.effective_premium:
            return {
                "promoted": False,
                "promotion_available": True,
                "requires_premium": True,
                "next_rank": {
                    "name": next_rank.name,
                    "level": next_rank.level_order,
                    "badge": next_rank.badge_icon,
                },
                "progress": self._build_progress(user, next_rank),
            }

        conversations_met = user.successful_conversations >= next_rank.required_conversations

        # Get average score of last 20 completed conversations
        db_session = self._user_repo.session
        stmt = (
            select(func.avg(ConversationSession.final_score))
            .where(
                ConversationSession.user_id == user_id,
                ConversationSession.status == "completed",
                ConversationSession.final_score.isnot(None),
            )
            .order_by(ConversationSession.ended_at.desc())
            .limit(20)
        )
        result = await db_session.execute(stmt)
        avg_score = result.scalar_one_or_none()
        avg_score = round(float(avg_score), 1) if avg_score else 0.0

        score_met = avg_score >= next_rank.min_score_threshold

        if conversations_met and score_met:
            promotion_result = await self.execute_promotion(user_id, next_rank.id)
            return promotion_result

        return {
            "promoted": False,
            "progress": {
                "conversations": {
                    "current": user.successful_conversations,
                    "required": next_rank.required_conversations,
                    "percentage": min(100, int(user.successful_conversations / max(next_rank.required_conversations, 1) * 100)),
                },
                "avg_score": {
                    "current": avg_score,
                    "required": next_rank.min_score_threshold,
                    "met": score_met,
                },
            },
        }

    async def execute_promotion(self, user_id: str, new_rank_id: str) -> dict:
        user = await self._user_repo.get_by_id(user_id)
        if not user:
            return {"promoted": False}

        old_rank_id = user.career_rank_id
        new_rank = await self._rank_repo.get_by_id(new_rank_id)
        if not new_rank:
            return {"promoted": False}

        user.career_rank_id = new_rank_id
        await self._user_repo.session.flush()

        await self._history_repo.create({
            "user_id": user_id,
            "from_rank_id": old_rank_id or new_rank_id,
            "to_rank_id": new_rank_id,
            "promoted_at": utc_now(),
        })

        # Grant XP bonus
        xp_bonus = new_rank.level_order * 200
        await self._user_repo.update_xp(user_id, xp_bonus)

        logger.info(
            "career_promotion",
            user_id=user_id,
            new_rank=new_rank.name,
            xp_bonus=xp_bonus,
        )

        return {
            "promoted": True,
            "new_rank": {
                "name": new_rank.name,
                "level": new_rank.level_order,
                "badge": new_rank.badge_icon,
                "unlocked_scenarios": new_rank.unlocked_scenario_types,
            },
            "xp_bonus": xp_bonus,
        }

    async def get_career_progress(self, user_id: str) -> dict:
        user = await self._user_repo.get_by_id(user_id)
        if not user:
            return {}
        user = await self._ensure_career_rank(user)

        current_rank = None
        if user.career_rank_id:
            current_rank = await self._rank_repo.get_by_id(user.career_rank_id)

        if not current_rank:
            ranks = await self._rank_repo.get_all_ordered()
            current_rank = ranks[0] if ranks else None
            if current_rank:
                user.career_rank_id = current_rank.id
                await self._user_repo.session.flush()

        if not current_rank:
            return {"current_rank": None}

        next_rank = await self._rank_repo.get_by_level(current_rank.level_order + 1)

        # Get avg score
        db_session = self._user_repo.session
        stmt = (
            select(func.avg(ConversationSession.final_score))
            .where(
                ConversationSession.user_id == user_id,
                ConversationSession.status == "completed",
                ConversationSession.final_score.isnot(None),
            )
        )
        result = await db_session.execute(stmt)
        avg_score = result.scalar_one_or_none()
        avg_score = round(float(avg_score), 1) if avg_score else 0.0

        history = await self._history_repo.get_user_history(user_id)
        history_items = []
        for h in history:
            from_r = await self._rank_repo.get_by_id(h.from_rank_id)
            to_r = await self._rank_repo.get_by_id(h.to_rank_id)
            history_items.append({
                "from": from_r.name if from_r else "Unknown",
                "to": to_r.name if to_r else "Unknown",
                "date": h.promoted_at.isoformat() if h.promoted_at else None,
            })

        progress_data: dict = {
            "current_rank": {
                "name": current_rank.name,
                "level": current_rank.level_order,
                "badge": current_rank.badge_icon,
            },
            "next_rank": None,
            "progress": None,
            "unlocked_scenarios": current_rank.unlocked_scenario_types or [],
            "career_history": history_items,
            "next_rank_premium_required": False,
        }

        if next_rank:
            conv_pct = min(100, int(user.successful_conversations / max(next_rank.required_conversations, 1) * 100))
            progress_data["next_rank"] = {
                "name": next_rank.name,
                "level": next_rank.level_order,
                "badge": next_rank.badge_icon,
            }
            progress_data["progress"] = {
                "conversations": {
                    "current": user.successful_conversations,
                    "required": next_rank.required_conversations,
                    "percentage": conv_pct,
                },
                "avg_score": {
                    "current": avg_score,
                    "required": next_rank.min_score_threshold,
                    "met": avg_score >= next_rank.min_score_threshold,
                },
            }
            progress_data["next_rank_premium_required"] = next_rank.is_premium_required

        return progress_data

    async def increment_successful_conversation(self, user_id: str, score: int) -> dict | None:
        user = await self._user_repo.get_by_id(user_id)
        if not user:
            return None
        user = await self._ensure_career_rank(user)

        current_rank = None
        if user.career_rank_id:
            current_rank = await self._rank_repo.get_by_id(user.career_rank_id)

        threshold = current_rank.min_score_threshold if current_rank else 50
        if score >= threshold:
            user.successful_conversations += 1
            await self._user_repo.session.flush()

        return await self.check_promotion(user_id)

    async def get_all_ranks(self) -> list[dict]:
        ranks = await self._rank_repo.get_all_ordered()
        return [
            {
                "id": r.id,
                "name": r.name,
                "level": r.level_order,
                "required_conversations": r.required_conversations,
                "min_score_threshold": r.min_score_threshold,
                "required_cefr": r.required_cefr,
                "unlocked_environments": r.unlocked_environments or [],
                "unlocked_scenario_types": r.unlocked_scenario_types or [],
                "badge_icon": r.badge_icon,
                "is_premium_required": r.is_premium_required,
            }
            for r in ranks
        ]

    def _build_progress(self, user: User, next_rank: object) -> dict:
        return {
            "conversations": {
                "current": user.successful_conversations,
                "required": getattr(next_rank, "required_conversations", 0),
                "percentage": min(100, int(user.successful_conversations / max(getattr(next_rank, "required_conversations", 1), 1) * 100)),
            },
        }
