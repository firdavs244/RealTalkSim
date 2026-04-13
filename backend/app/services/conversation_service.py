"""Conversation service — orchestrates the complete conversation flow.

This is the main coordinator for starting conversations, processing responses,
and generating summaries. Delegates to AI services for evaluation and NPC responses.
"""

from datetime import datetime

from app.core.constants import TURNS_PER_LEVEL
from app.core.exceptions import NotFoundException, ValidationException
from app.core.logging_config import get_logger
from app.models.conversation import ConversationSession
from app.models.user import User
from app.repositories.conversation_session_repo import ConversationSessionRepository
from app.repositories.conversation_turn_repo import ConversationTurnRepository
from app.repositories.scenario_repo import ScenarioRepository
from app.repositories.user_repo import UserRepository
from app.repositories.vocabulary_repo import VocabularyRepository
from app.repositories.mistake_repo import MistakeRepository
from app.repositories.career_repo import CareerRankRepository, CareerHistoryRepository
from app.services.ai_conversation_manager import AIConversationManager
from app.services.ai_evaluator import AIEvaluator
from app.services.ai_scenario_generator import AIScenarioGenerator
from app.services.career_service import CareerService
from app.services.freemium_service import FreemiumService
from app.services.xp_service import XPService

from app.models.base import utc_now

logger = get_logger(__name__)

_DEFAULT_XP_REWARD = 100


class ConversationService:
    """Orchestrates the complete conversation lifecycle."""

    def __init__(
        self,
        session_repo: ConversationSessionRepository,
        turn_repo: ConversationTurnRepository,
        scenario_repo: ScenarioRepository,
        user_repo: UserRepository,
        vocab_repo: VocabularyRepository,
        mistake_repo: MistakeRepository,
    ) -> None:
        """Initialize with all required repositories.

        Args:
            session_repo: Conversation session repository.
            turn_repo: Conversation turn repository.
            scenario_repo: Scenario repository.
            user_repo: User repository.
            vocab_repo: Vocabulary repository.
            mistake_repo: Mistake repository.
        """
        self._session_repo = session_repo
        self._turn_repo = turn_repo
        self._scenario_repo = scenario_repo
        self._user_repo = user_repo
        self._vocab_repo = vocab_repo
        self._mistake_repo = mistake_repo
        self._evaluator = AIEvaluator()
        self._npc_manager = AIConversationManager()
        self._scenario_gen = AIScenarioGenerator()
        self._career_service = CareerService(
            rank_repo=CareerRankRepository(session_repo.session),
            history_repo=CareerHistoryRepository(session_repo.session),
            session_repo=session_repo,
            user_repo=user_repo,
        )

    async def start_conversation(
        self,
        user: User,
        environment: str,
        difficulty: str,
    ) -> dict[str, object]:
        """Start a new conversation session.

        Args:
            user: The authenticated user.
            environment: Conversation environment.
            difficulty: CEFR difficulty level.

        Returns:
            Dict with session info, scenario data, and first NPC message.

        Raises:
            FreemiumLimitException: If daily limit reached.
            ForbiddenException: If environment requires premium.
            NotFoundException: If no scenario available (AI + DB fallback both fail).
        """
        FreemiumService.check_conversation_limit(user)
        FreemiumService.check_environment_access(user, environment)

        await self._session_repo.abandon_active(user.id)

        scenario = await self._get_or_generate_scenario(
            environment, difficulty, user.id
        )

        max_turns = TURNS_PER_LEVEL.get(difficulty, 2)
        session = await self._session_repo.create({
            "user_id": user.id,
            "scenario_id": scenario.id,
            "status": "active",
            "max_turns": max_turns,
            "current_turn": 1,
            "npc_mood": "neutral",
            "npc_mood_index": 2,
            "mode": "write",
        })

        await self._turn_repo.create({
            "session_id": session.id,
            "turn_number": 1,
            "npc_message": scenario.npc_opening_line,
        })

        await self._user_repo.increment_daily_counter(user.id, "conversations")

        logger.info(
            "conversation_started",
            session_id=session.id,
            user_id=user.id,
            environment=environment,
            difficulty=difficulty,
        )

        return {
            "session_id": session.id,
            "npc_name": scenario.npc_name,
            "npc_role": scenario.npc_role,
            "situation_title": scenario.situation_title,
            "situation_description": scenario.situation_description,
            "npc_opening_line": scenario.npc_opening_line,
            "required_words": scenario.required_words,
            "hint_level_1": scenario.hint_level_1,
            "hint_level_2": scenario.hint_level_2,
            "hint_level_3": scenario.hint_level_3,
            "hint_uzbek": scenario.hint_uzbek,
            "max_turns": max_turns,
            "current_turn": 1,
        }

    async def process_user_response(
        self,
        session_id: str,
        user: User,
        user_response: str,
        mode: str,
        hint_level_used: int,
        translation_used: bool,
        response_time_seconds: int | None,
    ) -> dict[str, object]:
        """Process a user's response in a conversation turn.

        Args:
            session_id: The conversation session ID.
            user: The authenticated user.
            user_response: The user's response text.
            mode: "write" or "speak".
            hint_level_used: 0-3 hint level used.
            translation_used: Whether Uzbek translation was used.
            response_time_seconds: Time taken to respond.

        Returns:
            Dict with score, feedback, NPC response, and turn status.

        Raises:
            NotFoundException: If session not found.
            ValidationException: If session not active or not owned by user.
        """
        session = await self._session_repo.get_by_id(session_id)
        if session is None:
            raise NotFoundException("Conversation session not found")
        if session.user_id != user.id:
            raise ValidationException("Session does not belong to this user")
        if session.status != "active":
            raise ValidationException("Session is not active")

        current_turn = await self._turn_repo.get_latest_turn(session_id)
        if current_turn is None:
            raise ValidationException("No turn found for this session")
        if current_turn.user_response is not None:
            raise ValidationException("Already responded to this turn")

        scenario = await self._scenario_repo.get_by_id(session.scenario_id)
        if scenario is None:
            raise NotFoundException("Scenario not found")

        history = await self._build_conversation_history(session_id)
        try:
            evaluation = await self._evaluator.evaluate_response(
                scenario_context=scenario.situation_description,
                npc_message=current_turn.npc_message,
                required_words=scenario.required_words,
                user_response=user_response,
                user_level=user.preferred_level,
                conversation_history=history,
            )
        except Exception:
            logger.warning(
                "ai_evaluation_failed",
                session_id=session_id,
                user_id=user.id,
            )
            evaluation = self._evaluator.fallback_evaluate(
                scenario.required_words, user_response, user.preferred_level
            )

        try:
            score = (
                int(evaluation.get("vocabulary_score", 15))
                + int(evaluation.get("grammar_score", 15))
                + int(evaluation.get("tone_score", 15))
                + int(evaluation.get("completeness_score", 15))
            )
        except (ValueError, TypeError):
            score = 60

        words_used = list(evaluation.get("words_used", []))
        words_missed = list(evaluation.get("words_missed", []))
        combo_count = len(words_used)

        new_mood_index, new_mood = XPService.calculate_npc_mood_change(
            score, session.npc_mood_index
        )

        xp_earned = XPService.calculate_xp_reward(
            base_xp=scenario.xp_reward,
            score=score,
            combo_count=combo_count,
            hint_level=hint_level_used,
            response_seconds=response_time_seconds,
        )

        current_turn.user_response = user_response
        current_turn.response_mode = mode
        current_turn.hint_level_used = hint_level_used
        current_turn.translation_used = translation_used
        current_turn.response_time_seconds = response_time_seconds
        current_turn.score = score
        current_turn.feedback = evaluation
        current_turn.words_used = words_used
        current_turn.words_missed = words_missed
        current_turn.combo_count = combo_count
        await self._session_repo.session.flush()

        session.npc_mood = new_mood
        session.npc_mood_index = new_mood_index
        await self._session_repo.session.flush()

        from app.services.vocabulary_service import VocabularyService
        from app.services.mistake_service import MistakeService

        vocab_svc = VocabularyService(self._vocab_repo)
        await vocab_svc.update_mastery_batch(
            user.id, words_used, words_missed, scenario.environment
        )

        detected_mistakes = list(evaluation.get("detected_mistakes", []))
        if detected_mistakes:
            mistake_svc = MistakeService(self._mistake_repo)
            await mistake_svc.log_mistakes(user.id, detected_mistakes)

        is_final = session.current_turn >= session.max_turns

        if is_final:
            return await self._finalize_session(
                session, user, scenario, xp_earned, score, evaluation
            )

        history_for_npc = await self._build_npc_history(session_id)

        # Get career rank name for NPC personality adjustment
        career_rank_name = None
        if user.career_rank_id:
            rank = await self._career_service._rank_repo.get_by_id(user.career_rank_id)
            if rank:
                career_rank_name = rank.name

        npc_next = await self._npc_manager.generate_npc_response(
            npc_personality_prompt=scenario.npc_personality_prompt,
            conversation_history=history_for_npc,
            user_last_response=user_response,
            user_score=score,
            npc_mood=new_mood,
            turn_number=session.current_turn,
            max_turns=session.max_turns,
            user_level=user.preferred_level,
            career_rank=career_rank_name,
        )

        session.current_turn += 1
        await self._session_repo.session.flush()

        await self._turn_repo.create({
            "session_id": session.id,
            "turn_number": session.current_turn,
            "npc_message": npc_next,
        })

        old_xp = user.xp
        await self._user_repo.update_xp(user.id, xp_earned)
        leveled_up, new_level = XPService.check_level_up(old_xp, old_xp + xp_earned)
        if leveled_up and new_level is not None:
            await self._user_repo.update_level(user.id, new_level)

        words_progress = [
            {"word": w, "used": w in words_used, "mastery_change": 5 if w in words_used else -2}
            for w in scenario.required_words
        ]

        return {
            "turn_number": current_turn.turn_number,
            "score": score,
            "feedback": {
                "vocabulary_score": evaluation["vocabulary_score"],
                "grammar_score": evaluation["grammar_score"],
                "tone_score": evaluation["tone_score"],
                "completeness_score": evaluation["completeness_score"],
                "grammar_feedback": evaluation.get("grammar_feedback", ""),
                "tone_feedback": evaluation.get("tone_feedback", ""),
                "suggestion": evaluation.get("suggestion", ""),
                "improved_version": evaluation.get("improved_version", ""),
                "cultural_tip": evaluation.get("cultural_tip", ""),
            },
            "npc_next_message": npc_next,
            "npc_mood": new_mood,
            "combo_count": combo_count,
            "words_progress": words_progress,
            "xp_earned": xp_earned,
            "is_final_turn": False,
        }

    async def _finalize_session(
        self,
        session: ConversationSession,
        user: User,
        scenario: object,
        last_xp: int,
        last_score: int,
        last_evaluation: dict[str, object],
    ) -> dict[str, object]:
        """Complete a session and generate summary.

        Args:
            session: The conversation session.
            user: The user.
            scenario: The scenario object.
            last_xp: XP earned on the last turn.
            last_score: Score on the last turn.
            last_evaluation: Evaluation from the last turn.

        Returns:
            Dict with full session summary.
        """
        turns = await self._turn_repo.get_session_turns(session.id)
        scores = [t.score for t in turns if t.score is not None]
        avg_score = int(sum(scores) / max(len(scores), 1))

        total_xp = sum(
            XPService.calculate_xp_reward(
                base_xp=getattr(scenario, "xp_reward", _DEFAULT_XP_REWARD),
                score=t.score or 0,
                combo_count=t.combo_count,
                hint_level=t.hint_level_used,
                response_seconds=t.response_time_seconds,
            )
            for t in turns if t.score is not None
        )

        history_for_outcome = await self._build_npc_history(session.id)
        outcome = await self._npc_manager.generate_outcome(
            history_for_outcome, float(avg_score), session.npc_mood
        )

        session.status = "completed"
        session.final_score = avg_score
        session.total_xp_earned = total_xp
        session.outcome = outcome["outcome"]
        session.outcome_description = outcome["description"]
        session.ended_at = utc_now()
        await self._session_repo.session.flush()

        # Only award the XP for the final turn here — earlier turns'
        # XP was already awarded incrementally in process_user_response.
        old_xp = user.xp
        await self._user_repo.update_xp(user.id, last_xp)
        leveled_up, new_level = XPService.check_level_up(old_xp, old_xp + last_xp)
        if leveled_up and new_level is not None:
            await self._user_repo.update_level(user.id, new_level)

        # Career progression check
        promotion_result = await self._career_service.increment_successful_conversation(
            user.id, avg_score
        )

        all_words_used: list[str] = []
        all_words_missed: list[str] = []
        all_cultural_tips: list[str] = []
        all_mistake_types: list[str] = []

        for turn in turns:
            if turn.words_used:
                all_words_used.extend(turn.words_used)
            if turn.words_missed:
                all_words_missed.extend(turn.words_missed)
            if turn.feedback:
                tip = turn.feedback.get("cultural_tip", "")
                if tip:
                    all_cultural_tips.append(str(tip))
                mistakes = turn.feedback.get("detected_mistakes", [])
                for m in mistakes:
                    if isinstance(m, dict):
                        all_mistake_types.append(str(m.get("type", "")))

        return {
            "session_id": session.id,
            "scenario_title": getattr(scenario, "situation_title", ""),
            "turn_number": session.max_turns,
            "score": avg_score,
            "total_score": avg_score,
            "xp_earned": total_xp,
            "level_up": leveled_up,
            "new_level": new_level,
            "outcome": outcome["outcome"],
            "outcome_description": outcome["description"],
            "npc_next_message": None,
            "npc_mood": session.npc_mood,
            "combo_count": 0,
            "words_progress": [],
            "feedback": {
                "vocabulary_score": last_evaluation.get("vocabulary_score", 0),
                "grammar_score": last_evaluation.get("grammar_score", 0),
                "tone_score": last_evaluation.get("tone_score", 0),
                "completeness_score": last_evaluation.get("completeness_score", 0),
                "grammar_feedback": last_evaluation.get("grammar_feedback", ""),
                "tone_feedback": last_evaluation.get("tone_feedback", ""),
                "suggestion": last_evaluation.get("suggestion", ""),
                "improved_version": last_evaluation.get("improved_version", ""),
                "cultural_tip": last_evaluation.get("cultural_tip", ""),
            },
            "turns": [
                {
                    "turn_number": t.turn_number,
                    "npc_message": t.npc_message,
                    "user_response": t.user_response,
                    "score": t.score,
                    "feedback": t.feedback,
                }
                for t in turns
            ],
            "words_learned": list(set(all_words_used)),
            "words_to_review": list(set(all_words_missed)),
            "mistake_patterns": list(set(all_mistake_types)),
            "cultural_tips": all_cultural_tips,
            "is_final_turn": True,
            "promotion": promotion_result,
        }

    async def get_session_summary(
        self, session_id: str, user_id: str
    ) -> dict[str, object]:
        """Get a completed session's summary.

        Args:
            session_id: The session ID.
            user_id: The requesting user's ID.

        Returns:
            Session summary dict.

        Raises:
            NotFoundException: If session not found.
            ValidationException: If session not completed or not owned by user.
        """
        session = await self._session_repo.get_by_id(session_id)
        if session is None:
            raise NotFoundException("Session not found")
        if session.user_id != user_id:
            raise ValidationException("Session does not belong to this user")
        if session.status != "completed":
            raise ValidationException("Session is not completed yet")

        scenario = await self._scenario_repo.get_by_id(session.scenario_id)
        turns = await self._turn_repo.get_session_turns(session_id)

        all_words_used: list[str] = []
        all_words_missed: list[str] = []
        all_cultural_tips: list[str] = []
        all_mistake_types: list[str] = []

        for turn in turns:
            if turn.words_used:
                all_words_used.extend(turn.words_used)
            if turn.words_missed:
                all_words_missed.extend(turn.words_missed)
            if turn.feedback:
                tip = turn.feedback.get("cultural_tip", "")
                if tip:
                    all_cultural_tips.append(str(tip))
                mistakes = turn.feedback.get("detected_mistakes", [])
                for m in mistakes:
                    if isinstance(m, dict):
                        all_mistake_types.append(str(m.get("type", "")))

        return {
            "session_id": session.id,
            "scenario_title": scenario.situation_title if scenario else "",
            "total_score": session.final_score or 0,
            "xp_earned": session.total_xp_earned or 0,
            "level_up": False,
            "new_level": None,
            "outcome": session.outcome or "neutral",
            "outcome_description": session.outcome_description or "",
            "turns": [
                {
                    "turn_number": t.turn_number,
                    "npc_message": t.npc_message,
                    "user_response": t.user_response,
                    "score": t.score,
                    "feedback": t.feedback,
                }
                for t in turns
            ],
            "words_learned": list(set(all_words_used)),
            "words_to_review": list(set(all_words_missed)),
            "mistake_patterns": list(set(all_mistake_types)),
            "cultural_tips": all_cultural_tips,
        }

    async def get_conversation_history(
        self, user_id: str, skip: int = 0, limit: int = 20
    ) -> dict[str, object]:
        """Get paginated conversation history.

        Args:
            user_id: The user's ID.
            skip: Pagination offset.
            limit: Maximum results.

        Returns:
            Dict with conversations list and total count.
        """
        sessions = await self._session_repo.get_user_sessions(user_id, skip, limit)
        total = await self._session_repo.count_completed(user_id)

        items = []
        for s in sessions:
            scenario = await self._scenario_repo.get_by_id(s.scenario_id)
            items.append({
                "session_id": s.id,
                "scenario_title": scenario.situation_title if scenario else "",
                "environment": scenario.environment if scenario else "",
                "difficulty": scenario.difficulty if scenario else "",
                "final_score": s.final_score,
                "xp_earned": s.total_xp_earned,
                "status": s.status,
                "completed_at": s.ended_at,
            })

        return {"conversations": items, "total": total}

    async def _get_or_generate_scenario(
        self, environment: str, difficulty: str, user_id: str
    ) -> object:
        """Generate a scenario via AI, falling back to DB seed data.

        Args:
            environment: The environment.
            difficulty: CEFR level.
            user_id: User ID for weak word lookup.

        Returns:
            A Scenario instance.

        Raises:
            NotFoundException: If both AI and DB fallback fail.
        """
        weak_words = await self._vocab_repo.get_weak_words(user_id, limit=5)
        weak_word_list = [w.word for w in weak_words] if weak_words else None

        ai_result = await self._scenario_gen.generate_scenario(
            environment, difficulty, weak_word_list
        )

        if ai_result is not None:
            scenario = await self._scenario_repo.create({
                "environment": environment,
                "difficulty": difficulty,
                "npc_name": ai_result["npc_name"],
                "npc_role": ai_result["npc_role"],
                "npc_personality_prompt": ai_result["npc_personality_prompt"],
                "situation_title": ai_result["situation_title"],
                "situation_description": ai_result["situation_description"],
                "npc_opening_line": ai_result["npc_opening_line"],
                "required_words": ai_result["required_words"],
                "hint_level_1": ai_result["hint_level_1"],
                "hint_level_2": ai_result["hint_level_2"],
                "hint_level_3": ai_result["hint_level_3"],
                "hint_uzbek": ai_result["hint_uzbek"],
                "good_outcome_description": ai_result["good_outcome_description"],
                "bad_outcome_description": ai_result["bad_outcome_description"],
                "xp_reward": _DEFAULT_XP_REWARD,
                "is_generated": True,
            })
            return scenario

        fallback = await self._scenario_repo.get_random_active(
            environment, difficulty
        )
        if fallback is not None:
            return fallback

        raise NotFoundException(
            f"No scenarios available for {environment}/{difficulty}. "
            "Please try a different environment or difficulty."
        )

    async def _build_conversation_history(self, session_id: str) -> str:
        """Build conversation history as text for AI evaluation.

        Args:
            session_id: The session ID.

        Returns:
            Formatted conversation history string.
        """
        turns = await self._turn_repo.get_session_turns(session_id)
        parts: list[str] = []
        for turn in turns:
            parts.append(f"NPC: {turn.npc_message}")
            if turn.user_response:
                parts.append(f"User: {turn.user_response}")
        return "\n".join(parts)

    async def _build_npc_history(
        self, session_id: str
    ) -> list[dict[str, str]]:
        """Build conversation history as role/content pairs for AI NPC.

        Args:
            session_id: The session ID.

        Returns:
            List of role/content dicts.
        """
        turns = await self._turn_repo.get_session_turns(session_id)
        history: list[dict[str, str]] = []
        for turn in turns:
            history.append({"role": "npc", "content": turn.npc_message})
            if turn.user_response:
                history.append({"role": "user", "content": turn.user_response})
        return history
