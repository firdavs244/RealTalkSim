"""PvP battle service — matchmaking, turn processing, and scoring.

Orchestrates the complete PvP battle lifecycle:
  1. Matchmaking (join/create queue)
  2. Battle start (assign roles, notify players)
  3. Turn processing (evaluate responses, update scores)
  4. Battle end (determine winner, award XP)
"""

from datetime import datetime, timezone

from app.core.constants import (
    PVP_LOSER_XP_CONSOLATION,
    PVP_MIN_RESPONSE_LENGTH,
    PVP_WINNER_XP_BONUS,
)
from app.core.exceptions import (
    ForbiddenException,
    NotFoundException,
    ValidationException,
)
from app.core.logging_config import get_logger
from app.models.pvp import PvPBattle
from app.models.user import User
from app.repositories.pvp_repo import PvPRepository
from app.repositories.user_repo import UserRepository
from app.services.freemium_service import FreemiumService

logger = get_logger(__name__)

_PVP_MAX_TURNS = 6
_ROLE_PAIRS: list[tuple[str, str]] = [
    ("Customer", "Staff"),
    ("Patient", "Doctor"),
    ("Guest", "Receptionist"),
    ("Traveler", "Agent"),
    ("Student", "Teacher"),
    ("Interviewer", "Candidate"),
]


class PvPService:
    """Manages PvP battle lifecycle from queue to completion."""

    def __init__(
        self,
        pvp_repo: PvPRepository,
        user_repo: UserRepository,
    ) -> None:
        """Initialize with required repositories.

        Args:
            pvp_repo: PvP battle repository.
            user_repo: User repository.
        """
        self._pvp_repo = pvp_repo
        self._user_repo = user_repo

    async def join_queue(
        self, user: User, environment: str, difficulty: str
    ) -> dict[str, str]:
        """Join the PvP matchmaking queue.

        Checks for an existing waiting battle in the same environment/difficulty.
        If found, joins as player2. Otherwise, creates a new battle entry.

        Args:
            user: The authenticated user.
            environment: Battle environment.
            difficulty: CEFR difficulty level.

        Returns:
            Dict with battle_id and status ('matched' or 'waiting').

        Raises:
            FreemiumLimitException: If daily PvP limit reached.
            ValidationException: If user already has an active battle.
        """
        FreemiumService.check_pvp_limit(user)

        active = await self._pvp_repo.get_active_battle(user.id)
        if active is not None:
            raise ValidationException(
                "You already have an active battle. "
                "Finish or forfeit it before joining a new one."
            )

        # Increment daily PvP counter for freemium tracking
        await self._user_repo.increment_daily_counter(user.id, "pvp")

        waiting = await self._pvp_repo.get_waiting_battles(
            environment, difficulty
        )
        for battle in waiting:
            if battle.player1_id != user.id:
                return await self._match_player(battle, user)

        return await self._create_queue_entry(user, environment, difficulty)

    async def _create_queue_entry(
        self, user: User, environment: str, difficulty: str
    ) -> dict[str, str]:
        """Create a new waiting battle entry.

        Args:
            user: The player creating the queue entry.
            environment: Battle environment.
            difficulty: CEFR difficulty level.

        Returns:
            Dict with battle_id and status 'waiting'.
        """
        import random

        role_pair = random.choice(_ROLE_PAIRS)  # noqa: S311
        battle = await self._pvp_repo.create({
            "player1_id": user.id,
            "environment": environment,
            "difficulty": difficulty,
            "player1_role": role_pair[0],
            "status": "waiting",
        })
        logger.info(
            "pvp_queue_created",
            battle_id=battle.id,
            user_id=user.id,
            environment=environment,
        )
        return {"battle_id": battle.id, "status": "waiting"}

    async def _match_player(
        self, battle: PvPBattle, user: User
    ) -> dict[str, str]:
        """Match a second player to a waiting battle.

        Args:
            battle: The waiting battle to join.
            user: The joining player.

        Returns:
            Dict with battle_id and status 'matched'.
        """
        import random

        role_pair = next(
            (p for p in _ROLE_PAIRS if p[0] == battle.player1_role),
            random.choice(_ROLE_PAIRS),  # noqa: S311
        )
        now = datetime.now(timezone.utc)
        await self._pvp_repo.update(battle.id, {
            "player2_id": user.id,
            "player2_role": role_pair[1],
            "status": "active",
            "started_at": now,
            "current_turn": 1,
            "conversation_log": [],
        })
        logger.info(
            "pvp_matched",
            battle_id=battle.id,
            player1=battle.player1_id,
            player2=user.id,
        )
        return {"battle_id": battle.id, "status": "matched"}

    async def get_battle(self, battle_id: str) -> PvPBattle:
        """Get a battle by ID.

        Args:
            battle_id: The battle's primary key.

        Returns:
            The PvPBattle instance.

        Raises:
            NotFoundException: If battle not found.
        """
        battle = await self._pvp_repo.get_by_id(battle_id)
        if battle is None:
            raise NotFoundException("Battle not found")
        return battle

    async def get_queue_status(
        self, battle_id: str, user_id: str
    ) -> dict[str, object]:
        """Get the status of a queued/active battle.

        Args:
            battle_id: The battle ID to check.
            user_id: The requesting user's ID.

        Returns:
            Dict with battle_id, status, and opponent info.

        Raises:
            NotFoundException: If battle not found.
            ForbiddenException: If user is not a participant.
        """
        battle = await self.get_battle(battle_id)
        if user_id not in (battle.player1_id, battle.player2_id):
            raise ForbiddenException("You are not a participant in this battle")

        opponent_name: str | None = None
        if battle.player2_id is not None:
            opponent_id = (
                battle.player2_id
                if user_id == battle.player1_id
                else battle.player1_id
            )
            opponent = await self._user_repo.get_by_id(opponent_id)
            if opponent is not None:
                opponent_name = opponent.full_name

        your_player = "player1" if user_id == battle.player1_id else "player2"
        return {
            "battle_id": battle.id,
            "status": battle.status,
            "opponent_name": opponent_name,
            "environment": battle.environment,
            "difficulty": battle.difficulty,
            "current_turn": battle.current_turn,
            "max_turns": _PVP_MAX_TURNS,
            "player1_role": battle.player1_role,
            "player2_role": battle.player2_role,
            "player1_score": battle.player1_score or 0,
            "player2_score": battle.player2_score or 0,
            "your_role": (
                battle.player1_role
                if user_id == battle.player1_id
                else battle.player2_role
            ),
            "your_player": your_player,
        }

    async def process_turn(
        self, battle_id: str, user_id: str, message: str
    ) -> dict[str, object]:
        """Process a player's turn in a PvP battle.

        Validates the message, scores it, appends to conversation log,
        and checks if the battle should end.

        Args:
            battle_id: The battle ID.
            user_id: The submitting player's ID.
            message: The player's message text.

        Returns:
            Dict with turn result including score, feedback, and battle state.

        Raises:
            NotFoundException: If battle not found.
            ForbiddenException: If user is not a participant.
            ValidationException: If battle is not active or message too short.
        """
        battle = await self.get_battle(battle_id)
        if battle.status != "active":
            raise ValidationException("Battle is not active")
        if user_id not in (battle.player1_id, battle.player2_id):
            raise ForbiddenException("You are not a participant")

        # Enforce alternating turns: odd turns → player1, even turns → player2
        is_player1_turn = battle.current_turn % 2 == 1
        if is_player1_turn and user_id != battle.player1_id:
            raise ValidationException("It is not your turn")
        if not is_player1_turn and user_id != battle.player2_id:
            raise ValidationException("It is not your turn")

        if len(message.strip()) < PVP_MIN_RESPONSE_LENGTH:
            raise ValidationException(
                f"Response must be at least {PVP_MIN_RESPONSE_LENGTH} characters"
            )

        turn_score = self._score_message(message, battle.difficulty)

        is_player1 = user_id == battle.player1_id
        log = list(battle.conversation_log or [])
        log.append({
            "turn": battle.current_turn,
            "player": "player1" if is_player1 else "player2",
            "user_id": user_id,
            "message": message,
            "score": turn_score,
            "timestamp": datetime.now(timezone.utc).isoformat(),
        })

        current_p1_score = battle.player1_score or 0
        current_p2_score = battle.player2_score or 0
        if is_player1:
            current_p1_score += turn_score
        else:
            current_p2_score += turn_score

        new_turn = battle.current_turn + 1
        is_final = new_turn > _PVP_MAX_TURNS

        update_data: dict[str, object] = {
            "conversation_log": log,
            "player1_score": current_p1_score,
            "player2_score": current_p2_score,
            "current_turn": new_turn,
        }

        if is_final:
            winner_id = self._determine_winner(
                battle.player1_id,
                battle.player2_id or "",
                current_p1_score,
                current_p2_score,
            )
            update_data["status"] = "completed"
            update_data["winner_id"] = winner_id
            update_data["ended_at"] = datetime.now(timezone.utc)

        await self._pvp_repo.update(battle.id, update_data)

        result: dict[str, object] = {
            "turn": battle.current_turn,
            "turn_score": turn_score,
            "message": message,
            "player1_score": current_p1_score,
            "player2_score": current_p2_score,
            "current_turn": new_turn,
            "is_final": is_final,
            "player": "player1" if is_player1 else "player2",
        }

        if is_final:
            result["winner_id"] = update_data.get("winner_id")
            await self._award_xp(
                battle.player1_id,
                battle.player2_id or "",
                str(update_data.get("winner_id", "")),
            )

        return result

    def _score_message(self, message: str, difficulty: str) -> int:
        """Score a player's message based on length and complexity.

        Simple heuristic scoring — in production, this would use AI evaluation.

        Args:
            message: The player's message text.
            difficulty: The CEFR difficulty level.

        Returns:
            Integer score for the turn (0-100).
        """
        words = message.strip().split()
        word_count = len(words)
        base_score = min(40, word_count * 4)
        avg_word_len = (
            sum(len(w) for w in words) / word_count if word_count > 0 else 0
        )
        complexity = min(30, int(avg_word_len * 5))
        variety_bonus = min(30, len(set(w.lower() for w in words)) * 3)
        total = base_score + complexity + variety_bonus

        difficulty_multiplier = {"A1": 1.2, "A2": 1.0, "B1": 0.9}
        multiplier = difficulty_multiplier.get(difficulty, 1.0)

        return min(100, int(total * multiplier))

    @staticmethod
    def _determine_winner(
        p1_id: str, p2_id: str, p1_score: int, p2_score: int
    ) -> str | None:
        """Determine the battle winner based on scores.

        Args:
            p1_id: Player 1's user ID.
            p2_id: Player 2's user ID.
            p1_score: Player 1's total score.
            p2_score: Player 2's total score.

        Returns:
            Winner's user ID, or None for a draw.
        """
        if p1_score > p2_score:
            return p1_id
        if p2_score > p1_score:
            return p2_id
        return None

    async def _award_xp(
        self, player1_id: str, player2_id: str, winner_id: str
    ) -> None:
        """Award XP to both players after battle completion.

        Args:
            player1_id: Player 1's user ID.
            player2_id: Player 2's user ID.
            winner_id: The winner's user ID (empty string for draw).
        """
        for pid in (player1_id, player2_id):
            if not pid:
                continue
            user = await self._user_repo.get_by_id(pid)
            if user is None:
                continue
            xp_gain = (
                PVP_WINNER_XP_BONUS
                if pid == winner_id
                else PVP_LOSER_XP_CONSOLATION
            )
            if not winner_id:
                xp_gain = (PVP_WINNER_XP_BONUS + PVP_LOSER_XP_CONSOLATION) // 2
            await self._user_repo.update(pid, {"xp": user.xp + xp_gain})
            logger.info(
                "pvp_xp_awarded",
                user_id=pid,
                xp_gain=xp_gain,
                is_winner=pid == winner_id,
            )

    async def forfeit(self, battle_id: str, user_id: str) -> dict[str, str]:
        """Forfeit a battle, awarding the win to the opponent.

        Args:
            battle_id: The battle ID.
            user_id: The forfeiting player's ID.

        Returns:
            Dict with battle_id, status, and winner_id.

        Raises:
            NotFoundException: If battle not found.
            ForbiddenException: If user is not a participant.
            ValidationException: If battle is already completed.
        """
        battle = await self.get_battle(battle_id)
        if user_id not in (battle.player1_id, battle.player2_id):
            raise ForbiddenException("You are not a participant")
        if battle.status == "completed":
            raise ValidationException("Battle is already completed")

        winner_id = (
            battle.player2_id
            if user_id == battle.player1_id
            else battle.player1_id
        )
        await self._pvp_repo.update(battle.id, {
            "status": "completed",
            "winner_id": winner_id,
            "ended_at": datetime.now(timezone.utc),
        })

        if winner_id:
            await self._award_xp(
                battle.player1_id,
                battle.player2_id or "",
                winner_id,
            )

        return {
            "battle_id": battle.id,
            "status": "completed",
            "winner_id": winner_id or "",
        }

    async def get_history(
        self, user_id: str, skip: int = 0, limit: int = 20
    ) -> dict[str, object]:
        """Get a user's PvP battle history.

        Args:
            user_id: The user's ID.
            skip: Records to skip.
            limit: Max records to return.

        Returns:
            Dict with battles list and total count.
        """
        battles = await self._pvp_repo.get_user_history(user_id, skip, limit)
        result: list[dict[str, object]] = []
        for b in battles:
            opponent_id = (
                b.player2_id if user_id == b.player1_id else b.player1_id
            )
            opponent = await self._user_repo.get_by_id(opponent_id or "")
            is_p1 = user_id == b.player1_id
            result.append({
                "battle_id": b.id,
                "opponent_name": opponent.full_name if opponent else "Unknown",
                "player_score": b.player1_score if is_p1 else b.player2_score,
                "opponent_score": b.player2_score if is_p1 else b.player1_score,
                "won": b.winner_id == user_id,
                "environment": b.environment,
                "difficulty": b.difficulty,
                "played_at": b.ended_at,
            })
        return {"battles": result, "total": len(result)}

    async def cancel_queue(self, battle_id: str, user_id: str) -> bool:
        """Cancel a waiting queue entry.

        Args:
            battle_id: The battle to cancel.
            user_id: The requesting user's ID.

        Returns:
            True if cancelled successfully.

        Raises:
            NotFoundException: If battle not found.
            ForbiddenException: If user is not player1.
            ValidationException: If battle is not in waiting status.
        """
        battle = await self.get_battle(battle_id)
        if battle.player1_id != user_id:
            raise ForbiddenException("Only the queue creator can cancel")
        if battle.status != "waiting":
            raise ValidationException("Can only cancel waiting battles")
        await self._pvp_repo.update(battle.id, {"status": "cancelled"})
        return True
