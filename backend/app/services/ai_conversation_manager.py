"""AI Conversation Manager — generates NPC responses and conversation outcomes.

Manages NPC dialogue with personality, mood awareness, and CEFR-level adjustment.
"""

import json

from openai import APIError, APITimeoutError, RateLimitError

from app.core.ai_client import get_ai_client, get_ai_model
from app.core.constants import NPC_MOODS
from app.core.logging_config import get_logger

logger = get_logger(__name__)

_NPC_SYSTEM_TEMPLATE = """{personality_prompt}

IMPORTANT RULES:
1. Stay in character at all times
2. Adjust your language complexity to match the student's {user_level} CEFR level
3. Your current mood is: {mood}. React accordingly but never break character.
4. Keep responses concise — 1-3 sentences maximum
5. {turn_instruction}

Respond ONLY with valid JSON containing: "npc_message" (your response as the NPC)"""

_FINAL_TURN_INSTRUCTION = (
    "This is the FINAL turn. Wrap up the conversation naturally with a clear conclusion."
)
_NORMAL_TURN_INSTRUCTION = (
    "Continue the conversation naturally. Ask a follow-up question or respond to what the user said."
)

_OUTCOME_SYSTEM_PROMPT = """You are a narrative writer for an English learning game.
Based on the conversation history and scores, determine the outcome.

Respond ONLY with valid JSON containing:
- outcome: one of "good", "neutral", "bad"
- description: 2-3 sentence narrative describing what happened as a result of this conversation"""

_MOOD_RESPONSES: dict[str, list[str]] = {
    "angry": [
        "I see. Is there anything else?",
        "Fine. Let's move on.",
        "I understand. Please continue.",
    ],
    "annoyed": [
        "Alright, I understand. What else do you need?",
        "Okay. Go on, please.",
        "I see what you mean. Continue.",
    ],
    "neutral": [
        "That's interesting. Tell me more about that.",
        "I see. What would you like to do next?",
        "Okay, I understand. Please go on.",
    ],
    "pleased": [
        "That's great! Tell me more.",
        "Wonderful! I appreciate your explanation.",
        "Very good! Is there anything else you'd like to discuss?",
    ],
    "impressed": [
        "Excellent! You explained that very well!",
        "That's fantastic! I'm really impressed with your answer.",
        "Outstanding! You clearly understand this well.",
    ],
}

_TEMPERATURE = 0.7
_MAX_TOKENS = 300
_OUTCOME_GOOD_THRESHOLD = 75
_OUTCOME_BAD_THRESHOLD = 45


class AIConversationManager:
    """Generates NPC responses using AI with pre-written fallbacks."""

    def __init__(self) -> None:
        """Initialize the AI client."""
        self._client = get_ai_client()
        self._model = get_ai_model()

    async def generate_npc_response(
        self,
        npc_personality_prompt: str,
        conversation_history: list[dict[str, str]],
        user_last_response: str,
        user_score: int,
        npc_mood: str,
        turn_number: int,
        max_turns: int,
        user_level: str,
        career_rank: str | None = None,
    ) -> str:
        """Generate what the NPC says next in the conversation.

        Args:
            npc_personality_prompt: The NPC's personality system prompt.
            conversation_history: List of {"role": "npc"/"user", "content": "..."}.
            user_last_response: The user's most recent message.
            user_score: Score from the last turn evaluation.
            npc_mood: Current NPC mood string.
            turn_number: Current turn number.
            max_turns: Maximum turns in this conversation.
            user_level: The user's CEFR level.
            career_rank: Optional career rank name for career-aware dialogue.

        Returns:
            NPC's response text.
        """
        is_final = turn_number >= max_turns
        turn_instruction = _FINAL_TURN_INSTRUCTION if is_final else _NORMAL_TURN_INSTRUCTION

        career_context = ""
        if career_rank:
            career_context = (
                f"\nThe student's current career rank is '{career_rank}'. "
                "Adjust your expectations and tone accordingly — treat them as someone at that level in a professional setting."
            )

        system_prompt = _NPC_SYSTEM_TEMPLATE.format(
            personality_prompt=npc_personality_prompt,
            user_level=user_level,
            mood=npc_mood,
            turn_instruction=turn_instruction,
        ) + career_context

        messages: list[dict[str, str]] = [
            {"role": "system", "content": system_prompt},
        ]
        for entry in conversation_history:
            role = "assistant" if entry["role"] == "npc" else "user"
            messages.append({"role": role, "content": entry["content"]})
        messages.append({"role": "user", "content": user_last_response})

        try:
            response = await self._client.chat.completions.create(
                model=self._model,
                messages=messages,
                response_format={"type": "json_object"},
                temperature=_TEMPERATURE,
                max_tokens=_MAX_TOKENS,
            )
            content = response.choices[0].message.content
            if content is None:
                logger.warning("ai_npc_empty_response")
                return self.fallback_npc_response(npc_mood)

            parsed = json.loads(content)
            npc_message = parsed.get("npc_message", "")
            if not npc_message:
                return self.fallback_npc_response(npc_mood)
            return str(npc_message)

        except (APIError, APITimeoutError, RateLimitError) as exc:
            logger.error("ai_npc_api_error", error=str(exc))
            return self.fallback_npc_response(npc_mood)
        except json.JSONDecodeError as exc:
            logger.error("ai_npc_json_error", error=str(exc))
            return self.fallback_npc_response(npc_mood)
        except Exception as exc:
            logger.error("ai_npc_unexpected_error", error=str(exc))
            return self.fallback_npc_response(npc_mood)

    async def generate_outcome(
        self,
        conversation_history: list[dict[str, str]],
        average_score: float,
        npc_final_mood: str,
    ) -> dict[str, str]:
        """Generate the conversation outcome narrative.

        Args:
            conversation_history: Full conversation as role/content pairs.
            average_score: Average score across all turns.
            npc_final_mood: The NPC's mood at conversation end.

        Returns:
            Dict with "outcome" (good/neutral/bad) and "description".
        """
        history_text = "\n".join(
            f"{e['role'].upper()}: {e['content']}" for e in conversation_history
        )

        try:
            response = await self._client.chat.completions.create(
                model=self._model,
                messages=[
                    {"role": "system", "content": _OUTCOME_SYSTEM_PROMPT},
                    {
                        "role": "user",
                        "content": (
                            f"Conversation:\n{history_text}\n\n"
                            f"Average score: {average_score:.0f}/100\n"
                            f"NPC final mood: {npc_final_mood}"
                        ),
                    },
                ],
                response_format={"type": "json_object"},
                temperature=0.5,
                max_tokens=200,
            )
            content = response.choices[0].message.content
            if content is None:
                return self.fallback_outcome(average_score)

            parsed = json.loads(content)
            outcome = parsed.get("outcome", "neutral")
            description = parsed.get("description", "")
            if outcome not in ("good", "neutral", "bad"):
                outcome = "neutral"
            return {"outcome": outcome, "description": str(description)}

        except (APIError, APITimeoutError, RateLimitError, json.JSONDecodeError, Exception) as exc:
            logger.error("ai_outcome_error", error=str(exc))
            return self.fallback_outcome(average_score)

    @staticmethod
    def fallback_npc_response(mood: str) -> str:
        """Select a pre-written response based on NPC mood.

        Args:
            mood: Current NPC mood string.

        Returns:
            A generic NPC response appropriate for the mood.
        """
        import random
        responses = _MOOD_RESPONSES.get(mood, _MOOD_RESPONSES["neutral"])
        return random.choice(responses)

    @staticmethod
    def fallback_outcome(average_score: float) -> dict[str, str]:
        """Determine outcome from score without AI.

        Args:
            average_score: The average conversation score.

        Returns:
            Dict with "outcome" and "description".
        """
        if average_score >= _OUTCOME_GOOD_THRESHOLD:
            return {
                "outcome": "good",
                "description": (
                    "The conversation went very well! You communicated "
                    "effectively and the NPC was satisfied with the interaction."
                ),
            }
        if average_score >= _OUTCOME_BAD_THRESHOLD:
            return {
                "outcome": "neutral",
                "description": (
                    "The conversation was okay. You managed to communicate "
                    "the basics but there is room for improvement."
                ),
            }
        return {
            "outcome": "bad",
            "description": (
                "The conversation didn't go as planned. The NPC seemed "
                "confused by some of your responses. Keep practicing!"
            ),
        }
