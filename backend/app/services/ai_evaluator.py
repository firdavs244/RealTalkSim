"""AI Evaluator — scores user responses using GPT-4o-mini with rule-based fallback.

Evaluates vocabulary, grammar, tone, and completeness with CEFR-level awareness.
"""

import json
import re

from openai import APIError, APITimeoutError, RateLimitError

from app.core.ai_client import get_ai_client, get_ai_model
from app.core.constants import (
    SCORE_WEIGHT_COMPLETENESS,
    SCORE_WEIGHT_GRAMMAR,
    SCORE_WEIGHT_TONE,
    SCORE_WEIGHT_VOCABULARY,
)
from app.core.logging_config import get_logger

logger = get_logger(__name__)

_EVALUATOR_SYSTEM_PROMPT = """You are an English language evaluator specializing in CEFR assessment for Uzbek learners.
You must be encouraging but honest. This is a LEARNING tool — your feedback should help the student improve.
The student is an Uzbek speaker learning English — provide error explanations in UZBEK language.

CRITICAL RULES:
1. Score according to the student's CEFR level — don't penalize an A1 student for simple grammar
2. Be consistent — the same response quality should always get similar scores
3. Focus feedback on what the student CAN improve, not just what's wrong
4. For each error, provide the wrong text, correct version, an Uzbek explanation (explanation_uz), and an English grammar rule (rule_en)

Score on 4 axes:
- vocabulary_score (0-{vocab_max}): Did they use required words correctly and naturally?
- grammar_score (0-{grammar_max}): Are sentences grammatically correct for their level?
- tone_score (0-{tone_max}): Is the register appropriate for the situation?
- completeness_score (0-{completeness_max}): Did they fully address what was asked?

Respond ONLY with valid JSON."""

_EVALUATOR_USER_TEMPLATE = """SCENARIO: {scenario_context}
NPC SAID: {npc_message}
STUDENT LEVEL: {user_level}
REQUIRED WORDS: {required_words}
CONVERSATION SO FAR: {conversation_history}

STUDENT'S RESPONSE: "{user_response}"

Return JSON with EXACTLY these fields:
- vocabulary_score: integer 0-{vocab_max}
- grammar_score: integer 0-{grammar_max}
- tone_score: integer 0-{tone_max}
- completeness_score: integer 0-{completeness_max}
- words_used: array of required words the student used correctly
- words_missed: array of required words the student did NOT use
- grammar_feedback: 1-2 sentences about grammar quality
- tone_feedback: 1-2 sentences about tone/register
- suggestion: 1-2 sentences of improvement advice
- improved_version: a rewritten better version of the student's response
- cultural_tip: optional tip about English-speaking culture (empty string if none)
- detected_mistakes: array of objects with type, original, corrected, explanation
- errors: array of objects with "wrong" (original text), "correct" (fixed text), "explanation_uz" (explanation in Uzbek), "rule_en" (English grammar rule name)
- corrected_full: the full student response with all errors corrected"""

_TEMPERATURE = 0.3
_MAX_TOKENS = 800

_EXPECTED_LENGTH_BY_LEVEL: dict[str, int] = {"A1": 15, "A2": 30, "B1": 50}
_FALLBACK_GRAMMAR = 20
_FALLBACK_TONE = 15


class AIEvaluator:
    """Evaluates user responses via AI with rule-based fallback."""

    def __init__(self) -> None:
        """Initialize the AI client."""
        self._client = get_ai_client()
        self._model = get_ai_model()

    async def evaluate_response(
        self,
        scenario_context: str,
        npc_message: str,
        required_words: list[str],
        user_response: str,
        user_level: str,
        conversation_history: str = "",
    ) -> dict[str, object]:
        """Evaluate a user's response, falling back to rule-based if AI fails.

        Args:
            scenario_context: Description of the scenario.
            npc_message: What the NPC just said.
            required_words: Words the user should try to use.
            user_response: The user's response text.
            user_level: CEFR level (A1, A2, B1).
            conversation_history: Previous turns as text.

        Returns:
            Dict with scores, feedback, words used/missed, and mistakes.
        """
        system_prompt = _EVALUATOR_SYSTEM_PROMPT.format(
            vocab_max=SCORE_WEIGHT_VOCABULARY,
            grammar_max=SCORE_WEIGHT_GRAMMAR,
            tone_max=SCORE_WEIGHT_TONE,
            completeness_max=SCORE_WEIGHT_COMPLETENESS,
        )
        user_prompt = _EVALUATOR_USER_TEMPLATE.format(
            scenario_context=scenario_context,
            npc_message=npc_message,
            user_level=user_level,
            required_words=", ".join(required_words),
            conversation_history=conversation_history or "(first turn)",
            user_response=user_response,
            vocab_max=SCORE_WEIGHT_VOCABULARY,
            grammar_max=SCORE_WEIGHT_GRAMMAR,
            tone_max=SCORE_WEIGHT_TONE,
            completeness_max=SCORE_WEIGHT_COMPLETENESS,
        )

        try:
            response = await self._client.chat.completions.create(
                model=self._model,
                messages=[
                    {"role": "system", "content": system_prompt},
                    {"role": "user", "content": user_prompt},
                ],
                response_format={"type": "json_object"},
                temperature=_TEMPERATURE,
                max_tokens=_MAX_TOKENS,
            )
            content = response.choices[0].message.content
            if content is None:
                logger.warning("ai_evaluator_empty_response")
                return self.fallback_evaluate(required_words, user_response, user_level)

            parsed = json.loads(content)
            return self._normalize_evaluation(parsed, required_words, user_response)

        except (APIError, APITimeoutError, RateLimitError) as exc:
            logger.error("ai_evaluator_api_error", error=str(exc))
            return self.fallback_evaluate(required_words, user_response, user_level)
        except json.JSONDecodeError as exc:
            logger.error("ai_evaluator_json_error", error=str(exc))
            return self.fallback_evaluate(required_words, user_response, user_level)
        except Exception as exc:
            logger.error("ai_evaluator_unexpected_error", error=str(exc))
            return self.fallback_evaluate(required_words, user_response, user_level)

    def _normalize_evaluation(
        self,
        data: dict[str, object],
        required_words: list[str],
        user_response: str,
    ) -> dict[str, object]:
        """Normalize AI response, ensuring all fields exist with valid types.

        Args:
            data: Parsed AI response.
            required_words: The required words list.
            user_response: The user's response text.

        Returns:
            Normalized evaluation dict.
        """
        words_used, words_missed = self._check_words(required_words, user_response)
        errors_raw = data.get("errors", [])
        errors = []
        if isinstance(errors_raw, list):
            for e in errors_raw:
                if isinstance(e, dict):
                    errors.append({
                        "wrong": str(e.get("wrong", "")),
                        "correct": str(e.get("correct", "")),
                        "explanation_uz": str(e.get("explanation_uz", "")),
                        "rule_en": str(e.get("rule_en", "")),
                    })
        return {
            "vocabulary_score": min(int(data.get("vocabulary_score", 0)), SCORE_WEIGHT_VOCABULARY),
            "grammar_score": min(int(data.get("grammar_score", 0)), SCORE_WEIGHT_GRAMMAR),
            "tone_score": min(int(data.get("tone_score", 0)), SCORE_WEIGHT_TONE),
            "completeness_score": min(int(data.get("completeness_score", 0)), SCORE_WEIGHT_COMPLETENESS),
            "words_used": data.get("words_used", words_used),
            "words_missed": data.get("words_missed", words_missed),
            "grammar_feedback": str(data.get("grammar_feedback", "")),
            "tone_feedback": str(data.get("tone_feedback", "")),
            "suggestion": str(data.get("suggestion", "")),
            "improved_version": str(data.get("improved_version", "")),
            "cultural_tip": str(data.get("cultural_tip", "")),
            "detected_mistakes": data.get("detected_mistakes", []),
            "errors": errors,
            "corrected_full": str(data.get("corrected_full", "")),
        }

    @staticmethod
    def fallback_evaluate(
        required_words: list[str],
        user_response: str,
        user_level: str,
    ) -> dict[str, object]:
        """Rule-based fallback evaluation when AI is unavailable.

        Args:
            required_words: Words the user should use.
            user_response: The user's response text.
            user_level: CEFR level (A1, A2, B1).

        Returns:
            Evaluation dict with scores and basic feedback.
        """
        words_used, words_missed = AIEvaluator._check_words(
            required_words, user_response
        )

        total_required = max(len(required_words), 1)
        vocab_score = int((len(words_used) / total_required) * SCORE_WEIGHT_VOCABULARY)

        expected_len = _EXPECTED_LENGTH_BY_LEVEL.get(user_level, 30)
        response_len = len(user_response.split())
        completeness_ratio = min(response_len / max(expected_len, 1), 1.0)
        completeness_score = int(completeness_ratio * SCORE_WEIGHT_COMPLETENESS)

        return {
            "vocabulary_score": vocab_score,
            "grammar_score": _FALLBACK_GRAMMAR,
            "tone_score": _FALLBACK_TONE,
            "completeness_score": completeness_score,
            "words_used": words_used,
            "words_missed": words_missed,
            "grammar_feedback": "AI evaluation temporarily unavailable. Basic scoring applied.",
            "tone_feedback": "Tone assessment requires AI evaluation.",
            "suggestion": "Try to use more of the required vocabulary words in your response.",
            "improved_version": "",
            "cultural_tip": "",
            "detected_mistakes": [],
            "errors": [],
            "corrected_full": "",
        }

    @staticmethod
    def _check_words(
        required_words: list[str], user_response: str
    ) -> tuple[list[str], list[str]]:
        """Check which required words appear in the response.

        Uses word boundary detection for accurate matching.

        Args:
            required_words: Words to check for.
            user_response: The text to search in.

        Returns:
            Tuple of (words_used, words_missed).
        """
        response_lower = user_response.lower()
        used: list[str] = []
        missed: list[str] = []
        for word in required_words:
            pattern = r"\b" + re.escape(word.lower()) + r"\b"
            if re.search(pattern, response_lower):
                used.append(word)
            else:
                missed.append(word)
        return (used, missed)
