"""AI Scenario Generator — creates unique conversation scenarios via GPT-4o-mini.

Every method has fallback logic so the app never crashes due to AI failures.
"""

import json

from openai import AsyncOpenAI, APIError, APITimeoutError, RateLimitError

from app.core.config import get_settings
from app.core.logging_config import get_logger

logger = get_logger(__name__)

_CEFR_DESCRIPTIONS: dict[str, str] = {
    "A1": (
        "Very simple vocabulary (50-100 common words). Short sentences only. "
        "Present tense only. Basic greetings, numbers, everyday objects. "
        "Example words: hello, please, thank you, name, work, help."
    ),
    "A2": (
        "Basic vocabulary (200-300 words). Simple past and future tenses. "
        "Everyday situations like shopping, travel, work. Can describe routines. "
        "Example words: schedule, meeting, appointment, explain, understand."
    ),
    "B1": (
        "Intermediate vocabulary (500+ words). All tenses including conditionals. "
        "Can discuss opinions, experiences, plans. More complex sentence structures. "
        "Example words: negotiate, perspective, collaborate, implement, evaluate."
    ),
}

_SCENARIO_SYSTEM_PROMPT = """You are a scenario designer for an English learning game targeting Uzbek speakers.
Your job is to create realistic, engaging conversation scenarios that help users practice English
in real-world situations.

CRITICAL RULES:
1. The scenario MUST match the CEFR level exactly - do NOT use vocabulary above the specified level
2. The NPC must have a distinct personality that feels natural
3. Required words must be useful, common words appropriate for the level
4. Hints must progressively give more help (mild → medium → direct)
5. The Uzbek hint must be a genuinely helpful translation/explanation in Uzbek language
6. The opening line must set up a natural conversation starter

Respond ONLY with valid JSON. No extra text."""

_SCENARIO_USER_TEMPLATE = """Create a conversation scenario with these parameters:

ENVIRONMENT: {environment}
CEFR LEVEL: {difficulty}
LEVEL DESCRIPTION: {level_description}

{weak_words_section}

Return JSON with EXACTLY these fields:
- npc_name: A realistic name for the NPC
- npc_role: Their job/role (e.g., "Airport check-in agent")
- npc_personality_prompt: A system prompt describing how this NPC talks and behaves (2-3 sentences)
- situation_title: Short title for the scenario (e.g., "Lost Luggage Report")
- situation_description: 2-3 sentence description of the situation
- npc_opening_line: What the NPC says first to start the conversation
- required_words: Array of 3-5 words the user should try to use (appropriate for {difficulty} level)
- hint_level_1: Mild hint - just a nudge in the right direction
- hint_level_2: Medium hint - suggests the general approach
- hint_level_3: Direct hint - almost tells the user what to say
- hint_uzbek: Translation/explanation of the situation in Uzbek
- good_outcome_description: What happens if the conversation goes well (1-2 sentences)
- bad_outcome_description: What happens if the conversation goes poorly (1-2 sentences)"""

_TEMPERATURE = 0.8
_MAX_TOKENS = 1500

_REQUIRED_FIELDS = [
    "npc_name", "npc_role", "npc_personality_prompt",
    "situation_title", "situation_description", "npc_opening_line",
    "required_words", "hint_level_1", "hint_level_2", "hint_level_3",
    "hint_uzbek", "good_outcome_description", "bad_outcome_description",
]


class AIScenarioGenerator:
    """Generates conversation scenarios using GPT-4o-mini with fallback."""

    def __init__(self) -> None:
        """Initialize the OpenAI client."""
        settings = get_settings()
        self._client = AsyncOpenAI(api_key=settings.OPENAI_API_KEY)
        self._model = settings.OPENAI_MODEL

    async def generate_scenario(
        self,
        environment: str,
        difficulty: str,
        user_weak_words: list[str] | None = None,
    ) -> dict[str, object] | None:
        """Generate a scenario via AI, returning parsed dict or None on failure.

        Args:
            environment: The conversation environment (office, airport, etc.).
            difficulty: CEFR level (A1, A2, B1).
            user_weak_words: Optional list of words the user struggles with.

        Returns:
            Dict with scenario fields, or None if AI call fails.
        """
        level_desc = _CEFR_DESCRIPTIONS.get(difficulty, _CEFR_DESCRIPTIONS["A2"])

        weak_section = ""
        if user_weak_words:
            weak_section = (
                f"The student struggles with these words, try to incorporate them "
                f"as required_words: {', '.join(user_weak_words)}"
            )

        user_prompt = _SCENARIO_USER_TEMPLATE.format(
            environment=environment,
            difficulty=difficulty,
            level_description=level_desc,
            weak_words_section=weak_section,
        )

        try:
            response = await self._client.chat.completions.create(
                model=self._model,
                messages=[
                    {"role": "system", "content": _SCENARIO_SYSTEM_PROMPT},
                    {"role": "user", "content": user_prompt},
                ],
                response_format={"type": "json_object"},
                temperature=_TEMPERATURE,
                max_tokens=_MAX_TOKENS,
            )
            content = response.choices[0].message.content
            if content is None:
                logger.warning("ai_scenario_empty_response")
                return None

            parsed = json.loads(content)
            return self._validate_response(parsed)

        except (APIError, APITimeoutError, RateLimitError) as exc:
            logger.error("ai_scenario_api_error", error=str(exc))
            return None
        except json.JSONDecodeError as exc:
            logger.error("ai_scenario_json_error", error=str(exc))
            return None
        except Exception as exc:
            logger.error("ai_scenario_unexpected_error", error=str(exc))
            return None

    def _validate_response(
        self, data: dict[str, object]
    ) -> dict[str, object] | None:
        """Validate that all required fields are present.

        Args:
            data: Parsed JSON from AI response.

        Returns:
            The data dict if valid, None otherwise.
        """
        for field in _REQUIRED_FIELDS:
            if field not in data or data[field] is None:
                logger.warning(
                    "ai_scenario_missing_field", field=field
                )
                return None

        if not isinstance(data.get("required_words"), list):
            logger.warning("ai_scenario_invalid_required_words")
            return None

        if len(data["required_words"]) < 1:
            logger.warning("ai_scenario_empty_required_words")
            return None

        return data
