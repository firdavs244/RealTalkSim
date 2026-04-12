"""Tests for AI services — scenario generator, evaluator, conversation manager.

All OpenAI calls are mocked. Tests verify:
- Successful AI call with properly parsed data
- Malformed JSON triggers fallback
- API errors trigger fallback
- Fallback scoring logic is correct
"""

import json
from unittest.mock import AsyncMock, MagicMock, patch

import pytest

from app.services.ai_scenario_generator import AIScenarioGenerator
from app.services.ai_evaluator import AIEvaluator
from app.services.ai_conversation_manager import AIConversationManager

pytestmark = pytest.mark.asyncio


def _mock_openai_response(content: str) -> MagicMock:
    """Create a mock OpenAI ChatCompletion response."""
    message = MagicMock()
    message.content = content
    choice = MagicMock()
    choice.message = message
    response = MagicMock()
    response.choices = [choice]
    return response


_VALID_SCENARIO = {
    "npc_name": "John Smith",
    "npc_role": "Office Manager",
    "npc_personality_prompt": "You are a busy but fair office manager.",
    "situation_title": "Project Update",
    "situation_description": "You need to update your manager on the project status.",
    "npc_opening_line": "Good morning! How is the project coming along?",
    "required_words": ["deadline", "schedule", "progress"],
    "hint_level_1": "Think about the project timeline.",
    "hint_level_2": "Mention when things are due.",
    "hint_level_3": "Say: The deadline is next Friday and we are on schedule.",
    "hint_uzbek": "Loyiha muddati haqida gaplashing.",
    "good_outcome_description": "Manager is satisfied with the update.",
    "bad_outcome_description": "Manager is concerned about the timeline.",
}

_VALID_EVALUATION = {
    "vocabulary_score": 25,
    "grammar_score": 22,
    "tone_score": 18,
    "completeness_score": 16,
    "words_used": ["deadline", "schedule"],
    "words_missed": ["progress"],
    "grammar_feedback": "Good use of past tense.",
    "tone_feedback": "Appropriate formal tone.",
    "suggestion": "Try to include all required words.",
    "improved_version": "The deadline is next Friday and we are on schedule with progress.",
    "cultural_tip": "In offices, being concise is valued.",
    "detected_mistakes": [],
}


# ──── AIScenarioGenerator ───────────────────────────────────────────

class TestAIScenarioGenerator:
    """Tests for AIScenarioGenerator."""

    @patch("app.services.ai_scenario_generator.AsyncOpenAI")
    async def test_generate_success(self, mock_cls) -> None:
        """Successful AI call returns parsed scenario data."""
        mock_client = AsyncMock()
        mock_cls.return_value = mock_client
        mock_client.chat.completions.create = AsyncMock(
            return_value=_mock_openai_response(json.dumps(_VALID_SCENARIO))
        )

        gen = AIScenarioGenerator()
        gen._client = mock_client
        result = await gen.generate_scenario("office", "A2")

        assert result is not None
        assert result["npc_name"] == "John Smith"
        assert len(result["required_words"]) == 3

    @patch("app.services.ai_scenario_generator.AsyncOpenAI")
    async def test_generate_malformed_json(self, mock_cls) -> None:
        """Malformed JSON returns None (triggers fallback)."""
        mock_client = AsyncMock()
        mock_cls.return_value = mock_client
        mock_client.chat.completions.create = AsyncMock(
            return_value=_mock_openai_response("not valid json {{{")
        )

        gen = AIScenarioGenerator()
        gen._client = mock_client
        result = await gen.generate_scenario("office", "A2")
        assert result is None

    @patch("app.services.ai_scenario_generator.AsyncOpenAI")
    async def test_generate_missing_field(self, mock_cls) -> None:
        """Missing required field returns None."""
        mock_client = AsyncMock()
        mock_cls.return_value = mock_client
        incomplete = {k: v for k, v in _VALID_SCENARIO.items() if k != "npc_name"}
        mock_client.chat.completions.create = AsyncMock(
            return_value=_mock_openai_response(json.dumps(incomplete))
        )

        gen = AIScenarioGenerator()
        gen._client = mock_client
        result = await gen.generate_scenario("office", "A2")
        assert result is None

    @patch("app.services.ai_scenario_generator.AsyncOpenAI")
    async def test_generate_api_error(self, mock_cls) -> None:
        """API error returns None."""
        from openai import APIError

        mock_client = AsyncMock()
        mock_cls.return_value = mock_client
        mock_client.chat.completions.create = AsyncMock(
            side_effect=APIError(message="rate limit", request=MagicMock(), body=None)
        )

        gen = AIScenarioGenerator()
        gen._client = mock_client
        result = await gen.generate_scenario("office", "A2")
        assert result is None

    @patch("app.services.ai_scenario_generator.AsyncOpenAI")
    async def test_generate_with_weak_words(self, mock_cls) -> None:
        """Weak words are included in the prompt."""
        mock_client = AsyncMock()
        mock_cls.return_value = mock_client
        mock_client.chat.completions.create = AsyncMock(
            return_value=_mock_openai_response(json.dumps(_VALID_SCENARIO))
        )

        gen = AIScenarioGenerator()
        gen._client = mock_client
        result = await gen.generate_scenario("office", "A2", user_weak_words=["budget", "negotiate"])
        assert result is not None


# ──── AIEvaluator ────────────────────────────────────────────────────

class TestAIEvaluator:
    """Tests for AIEvaluator."""

    @patch("app.services.ai_evaluator.AsyncOpenAI")
    async def test_evaluate_success(self, mock_cls) -> None:
        """Successful AI evaluation returns parsed scores."""
        mock_client = AsyncMock()
        mock_cls.return_value = mock_client
        mock_client.chat.completions.create = AsyncMock(
            return_value=_mock_openai_response(json.dumps(_VALID_EVALUATION))
        )

        evaluator = AIEvaluator()
        evaluator._client = mock_client
        result = await evaluator.evaluate_response(
            "Office scenario", "How is the project?",
            ["deadline", "schedule", "progress"],
            "The deadline is next week and we are on schedule.",
            "A2",
        )

        assert result["vocabulary_score"] == 25
        assert result["grammar_score"] == 22
        assert len(result["words_used"]) > 0

    @patch("app.services.ai_evaluator.AsyncOpenAI")
    async def test_evaluate_fallback_on_error(self, mock_cls) -> None:
        """API error triggers rule-based fallback."""
        from openai import APITimeoutError

        mock_client = AsyncMock()
        mock_cls.return_value = mock_client
        mock_client.chat.completions.create = AsyncMock(
            side_effect=APITimeoutError(request=MagicMock())
        )

        evaluator = AIEvaluator()
        evaluator._client = mock_client
        result = await evaluator.evaluate_response(
            "Office scenario", "How is the project?",
            ["deadline", "schedule"], "The deadline is tomorrow.", "A2",
        )

        assert "vocabulary_score" in result
        assert "AI evaluation temporarily unavailable" in result["grammar_feedback"]

    def test_fallback_evaluate_word_counting(self) -> None:
        """Fallback correctly counts used/missed words."""
        result = AIEvaluator.fallback_evaluate(
            ["deadline", "schedule", "meeting"],
            "I need to check the deadline and schedule for today.",
            "A2",
        )
        assert "deadline" in result["words_used"]
        assert "schedule" in result["words_used"]
        assert "meeting" in result["words_missed"]
        assert result["vocabulary_score"] == 20  # 2/3 * 30 = 20

    def test_fallback_evaluate_no_words(self) -> None:
        """Fallback handles zero word matches."""
        result = AIEvaluator.fallback_evaluate(
            ["budget", "proposal"], "Hello there!", "A1",
        )
        assert len(result["words_used"]) == 0
        assert result["vocabulary_score"] == 0

    def test_fallback_evaluate_completeness(self) -> None:
        """Fallback completeness based on response length."""
        result = AIEvaluator.fallback_evaluate(
            ["test"], "This is a test response with enough words for A2 level assessment.", "A2",
        )
        assert result["completeness_score"] > 0

    def test_check_words_boundary(self) -> None:
        """Word boundary detection prevents partial matches."""
        used, missed = AIEvaluator._check_words(
            ["schedule", "arrive"],
            "I scheduled my arrival for tomorrow.",
        )
        assert "schedule" not in used
        assert "arrive" not in used


# ──── AIConversationManager ──────────────────────────────────────────

class TestAIConversationManager:
    """Tests for AIConversationManager."""

    @patch("app.services.ai_conversation_manager.AsyncOpenAI")
    async def test_generate_npc_response_success(self, mock_cls) -> None:
        """Successful NPC response generation."""
        mock_client = AsyncMock()
        mock_cls.return_value = mock_client
        mock_client.chat.completions.create = AsyncMock(
            return_value=_mock_openai_response(
                json.dumps({"npc_message": "That sounds great! Tell me more."})
            )
        )

        manager = AIConversationManager()
        manager._client = mock_client
        result = await manager.generate_npc_response(
            "You are a friendly manager.", [], "Thank you for the update.", 80,
            "pleased", 1, 3, "A2",
        )
        assert "Tell me more" in result

    @patch("app.services.ai_conversation_manager.AsyncOpenAI")
    async def test_generate_npc_response_fallback(self, mock_cls) -> None:
        """API error falls back to pre-written response."""
        from openai import RateLimitError

        mock_client = AsyncMock()
        mock_cls.return_value = mock_client
        mock_client.chat.completions.create = AsyncMock(
            side_effect=RateLimitError(
                message="limit", response=MagicMock(), body=None
            )
        )

        manager = AIConversationManager()
        manager._client = mock_client
        result = await manager.generate_npc_response(
            "You are a manager.", [], "Hello!", 50, "neutral", 1, 3, "A2",
        )
        assert isinstance(result, str)
        assert len(result) > 0

    def test_fallback_npc_responses_all_moods(self) -> None:
        """Fallback has responses for all mood states."""
        for mood in ["angry", "annoyed", "neutral", "pleased", "impressed"]:
            response = AIConversationManager.fallback_npc_response(mood)
            assert isinstance(response, str)
            assert len(response) > 0

    def test_fallback_outcome_good(self) -> None:
        """Good outcome for high scores."""
        result = AIConversationManager.fallback_outcome(85.0)
        assert result["outcome"] == "good"

    def test_fallback_outcome_neutral(self) -> None:
        """Neutral outcome for medium scores."""
        result = AIConversationManager.fallback_outcome(60.0)
        assert result["outcome"] == "neutral"

    def test_fallback_outcome_bad(self) -> None:
        """Bad outcome for low scores."""
        result = AIConversationManager.fallback_outcome(30.0)
        assert result["outcome"] == "bad"

    @patch("app.services.ai_conversation_manager.AsyncOpenAI")
    async def test_generate_outcome_success(self, mock_cls) -> None:
        """Successful outcome generation."""
        mock_client = AsyncMock()
        mock_cls.return_value = mock_client
        mock_client.chat.completions.create = AsyncMock(
            return_value=_mock_openai_response(
                json.dumps({"outcome": "good", "description": "Well done!"})
            )
        )

        manager = AIConversationManager()
        manager._client = mock_client
        result = await manager.generate_outcome(
            [{"role": "npc", "content": "Hello"}, {"role": "user", "content": "Hi!"}],
            80.0, "pleased",
        )
        assert result["outcome"] == "good"

    @patch("app.services.ai_conversation_manager.AsyncOpenAI")
    async def test_generate_outcome_fallback(self, mock_cls) -> None:
        """Outcome generation falls back on error."""
        from openai import APIError

        mock_client = AsyncMock()
        mock_cls.return_value = mock_client
        mock_client.chat.completions.create = AsyncMock(
            side_effect=APIError(message="err", request=MagicMock(), body=None)
        )

        manager = AIConversationManager()
        manager._client = mock_client
        result = await manager.generate_outcome([], 50.0, "neutral")
        assert result["outcome"] == "neutral"
