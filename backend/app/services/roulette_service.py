"""Roulette service — daily spin logic, prize selection, and inventory management."""

import random
from datetime import date, timedelta

from app.core.exceptions import ValidationException
from app.core.logging_config import get_logger
from app.models.base import utc_now
from app.repositories.roulette_repo import (
    RoulettePrizeRepository,
    UserInventoryRepository,
    UserRouletteHistoryRepository,
)
from app.repositories.user_repo import UserRepository
from app.services.xp_service import XPService

logger = get_logger(__name__)


class RouletteService:
    """Handles daily roulette spins, prize selection, and inventory."""

    def __init__(
        self,
        prize_repo: RoulettePrizeRepository,
        history_repo: UserRouletteHistoryRepository,
        inventory_repo: UserInventoryRepository,
        user_repo: UserRepository,
    ) -> None:
        self._prize_repo = prize_repo
        self._history_repo = history_repo
        self._inventory_repo = inventory_repo
        self._user_repo = user_repo

    async def can_spin(self, user_id: str) -> dict:
        user = await self._user_repo.get_by_id(user_id)
        if not user:
            return {"can_spin": False, "spins_remaining": 0, "max_spins": 0}

        today = date.today()
        if user.last_roulette_date != today:
            user.roulette_spins_today = 0
            user.last_roulette_date = today
            await self._user_repo.session.flush()

        max_spins = 3 if user.effective_premium else 1
        remaining = max(0, max_spins - user.roulette_spins_today)

        tomorrow = today + timedelta(days=1)
        next_reset = f"{tomorrow.isoformat()}T00:00:00Z"

        return {
            "can_spin": remaining > 0,
            "spins_remaining": remaining,
            "max_spins": max_spins,
            "next_reset": next_reset,
        }

    async def spin(self, user_id: str) -> dict:
        spin_status = await self.can_spin(user_id)
        if not spin_status["can_spin"]:
            raise ValidationException("No spins remaining today")

        user = await self._user_repo.get_by_id(user_id)
        if not user:
            raise ValidationException("User not found")

        prizes = await self._prize_repo.get_all_prizes()
        if not prizes:
            raise ValidationException("No prizes configured")

        is_premium = user.effective_premium
        weights = [
            p.probability_premium if is_premium else p.probability_free
            for p in prizes
        ]
        # Filter out zero-probability prizes
        valid = [(p, w) for p, w in zip(prizes, weights) if w > 0]
        if not valid:
            raise ValidationException("No eligible prizes")

        selected_prizes, selected_weights = zip(*valid)
        winner = random.choices(list(selected_prizes), weights=list(selected_weights), k=1)[0]

        # Apply prize
        level_up = False
        if winner.prize_type == "xp":
            old_xp = user.xp
            await self._user_repo.update_xp(user_id, winner.value)
            leveled_up, new_level = XPService.check_level_up(old_xp, old_xp + winner.value)
            if leveled_up and new_level is not None:
                await self._user_repo.update_level(user_id, new_level)
                level_up = True
        elif winner.prize_type in ("streak_freeze", "hint_token", "xp_boost"):
            await self._inventory_repo.add_or_increment(user_id, winner.prize_type, winner.value)
        elif winner.prize_type == "premium_trial":
            now = utc_now()
            days = winner.value
            if user.premium_expires_at and user.premium_expires_at > now:
                user.premium_expires_at = user.premium_expires_at + timedelta(days=days)
            else:
                user.is_premium = True
                user.premium_expires_at = now + timedelta(days=days)
            await self._user_repo.session.flush()

        # Record spin
        user.roulette_spins_today += 1
        await self._user_repo.session.flush()

        await self._history_repo.create({
            "user_id": user_id,
            "prize_id": winner.id,
            "spun_at": utc_now(),
        })

        user = await self._user_repo.get_by_id(user_id)
        max_spins = 3 if user.effective_premium else 1
        remaining = max(0, max_spins - user.roulette_spins_today)

        logger.info("roulette_spin", user_id=user_id, prize=winner.name, rarity=winner.rarity)

        return {
            "prize": {
                "id": winner.id,
                "name": winner.name,
                "type": winner.prize_type,
                "value": winner.value,
                "rarity": winner.rarity,
                "icon": winner.icon,
                "description_uz": winner.description_uz,
            },
            "spins_remaining": remaining,
            "user_xp_new": user.xp if user else 0,
            "level_up": level_up,
        }

    async def get_prizes_list(self) -> list[dict]:
        prizes = await self._prize_repo.get_all_prizes()
        return [
            {
                "id": p.id,
                "name": p.name,
                "type": p.prize_type,
                "value": p.value,
                "rarity": p.rarity,
                "icon": p.icon,
                "description_uz": p.description_uz,
            }
            for p in prizes
        ]

    async def get_inventory(self, user_id: str) -> list[dict]:
        items = await self._inventory_repo.get_user_inventory(user_id)
        return [
            {
                "item_type": item.item_type,
                "quantity": item.quantity,
            }
            for item in items
        ]
