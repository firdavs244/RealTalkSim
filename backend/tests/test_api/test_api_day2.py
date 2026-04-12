"""Tests for Day 2 API endpoints — scenarios, conversations, vocab, mistakes, progress, missions, translate."""

from datetime import date, datetime, timezone
from unittest.mock import AsyncMock, patch

import pytest

from app.models.conversation import ConversationSession, ConversationTurn
from app.models.leaderboard import LeaderboardSnapshot
from app.models.mission import DailyMission, UserMission
from app.models.mistake import MistakeLog
from app.models.scenario import Scenario
from app.models.vocabulary import UserVocabulary


@pytest.fixture
async def test_scenario(db_session) -> Scenario:
    """Create and return a test scenario."""
    scenario = Scenario(
        environment="office",
        difficulty="A2",
        npc_name="Sarah",
        npc_role="Manager",
        npc_personality_prompt="You are Sarah, a friendly manager.",
        situation_title="Morning Meeting",
        situation_description="You are in a morning team meeting.",
        npc_opening_line="Good morning! How are you today?",
        required_words=["meeting", "schedule", "deadline"],
        hint_level_1="Talk about your schedule",
        hint_level_2="Mention the meeting and your deadline",
        hint_level_3="Good morning Sarah. I have a meeting about the schedule. The deadline is Friday.",
        hint_uzbek="Xayrli tong, Sara. Jadval haqida uchrashuvim bor. Muddati juma.",
        good_outcome_description="Sarah is pleased with your update.",
        bad_outcome_description="Sarah asks for clarification.",
        xp_reward=100,
        is_generated=False,
        is_active=True,
    )
    db_session.add(scenario)
    await db_session.flush()
    await db_session.refresh(scenario)
    return scenario


@pytest.fixture
async def test_session(db_session, test_user, test_scenario) -> ConversationSession:
    """Create a completed conversation session."""
    session = ConversationSession(
        user_id=test_user.id,
        scenario_id=test_scenario.id,
        status="completed",
        current_turn=2,
        max_turns=2,
        npc_mood="pleased",
        npc_mood_index=3,
        final_score=85,
        total_xp_earned=150,
        outcome="good",
        outcome_description="The conversation went very well.",
        ended_at=datetime.now(timezone.utc),
    )
    db_session.add(session)
    await db_session.flush()
    await db_session.refresh(session)

    turn1 = ConversationTurn(
        session_id=session.id,
        turn_number=1,
        npc_message="Good morning! How are you?",
        user_response="Good morning Sarah, I am fine.",
        score=80,
        feedback={"vocabulary_score": 20, "grammar_score": 25, "tone_score": 18, "completeness_score": 17},
        words_used=["meeting"],
        words_missed=["schedule"],
    )
    turn2 = ConversationTurn(
        session_id=session.id,
        turn_number=2,
        npc_message="Tell me about the project.",
        user_response="The meeting is about the schedule. The deadline is Friday.",
        score=90,
        feedback={"vocabulary_score": 28, "grammar_score": 27, "tone_score": 18, "completeness_score": 17},
        words_used=["meeting", "schedule", "deadline"],
        words_missed=[],
    )
    db_session.add(turn1)
    db_session.add(turn2)
    await db_session.flush()
    return session


class TestScenarioEndpoints:
    """Tests for scenario-related API endpoints."""

    @pytest.mark.asyncio
    async def test_list_environments(self, authenticated_client) -> None:
        """Verify environment list returns all environments with lock status."""
        resp = await authenticated_client.get("/api/v1/scenarios/environments")
        assert resp.status_code == 200
        data = resp.json()
        assert "environments" in data
        assert len(data["environments"]) > 0
        # office should be unlocked for free users
        office = next(e for e in data["environments"] if e["id"] == "office")
        assert office["locked"] is False
        # hotel should be locked for free users
        hotel = next(e for e in data["environments"] if e["id"] == "hotel")
        assert hotel["locked"] is True

    @pytest.mark.asyncio
    async def test_list_scenarios(self, authenticated_client, test_scenario) -> None:
        """Verify scenario listing returns seed data."""
        resp = await authenticated_client.get("/api/v1/scenarios/")
        assert resp.status_code == 200
        data = resp.json()
        assert len(data) >= 1
        assert data[0]["npc_name"] == "Sarah"

    @pytest.mark.asyncio
    async def test_list_scenarios_with_filter(self, authenticated_client, test_scenario) -> None:
        """Verify scenario filter by environment works."""
        resp = await authenticated_client.get("/api/v1/scenarios/?environment=office")
        assert resp.status_code == 200
        data = resp.json()
        assert all(s["environment"] == "office" for s in data)


class TestConversationEndpoints:
    """Tests for conversation-related API endpoints."""

    @pytest.mark.asyncio
    async def test_start_conversation(self, authenticated_client, test_scenario) -> None:
        """Verify starting a conversation creates a session."""
        with patch("app.services.ai_scenario_generator.AsyncOpenAI"):
            resp = await authenticated_client.post(
                "/api/v1/conversations/start",
                json={"environment": "office", "difficulty": "A2"},
            )
        assert resp.status_code == 201
        data = resp.json()
        assert "session_id" in data
        assert data["npc_name"] == "Sarah"
        assert data["current_turn"] == 1

    @pytest.mark.asyncio
    async def test_get_conversation_history(self, authenticated_client, test_session) -> None:
        """Verify conversation history endpoint returns past sessions."""
        resp = await authenticated_client.get("/api/v1/conversations/history")
        assert resp.status_code == 200
        data = resp.json()
        assert data["total"] >= 1
        assert len(data["conversations"]) >= 1

    @pytest.mark.asyncio
    async def test_get_session_summary(self, authenticated_client, test_session) -> None:
        """Verify session summary for a completed session."""
        resp = await authenticated_client.get(
            f"/api/v1/conversations/{test_session.id}/summary"
        )
        assert resp.status_code == 200
        data = resp.json()
        assert data["session_id"] == test_session.id
        assert data["total_score"] == 85
        assert data["outcome"] == "good"
        assert len(data["turns"]) == 2


class TestVocabularyEndpoints:
    """Tests for vocabulary API endpoints."""

    @pytest.fixture
    async def vocab_words(self, db_session, test_user) -> list[UserVocabulary]:
        """Create test vocabulary words."""
        words = []
        for word_data in [
            {"word": "meeting", "mastery_level": 85, "times_correct": 10, "times_incorrect": 2},
            {"word": "schedule", "mastery_level": 40, "times_correct": 4, "times_incorrect": 5},
            {"word": "deadline", "mastery_level": 10, "times_correct": 1, "times_incorrect": 3},
        ]:
            v = UserVocabulary(
                user_id=test_user.id,
                translation="",
                usage_count=word_data["times_correct"],
                source_environment="office",
                **word_data,
            )
            db_session.add(v)
            words.append(v)
        await db_session.flush()
        for w in words:
            await db_session.refresh(w)
        return words

    @pytest.mark.asyncio
    async def test_get_vocabulary(self, authenticated_client, vocab_words) -> None:
        """Verify vocabulary list returns user's words."""
        resp = await authenticated_client.get("/api/v1/vocabulary/")
        assert resp.status_code == 200
        data = resp.json()
        assert data["total"] == 3
        assert data["mastered"] == 1  # meeting >= 80

    @pytest.mark.asyncio
    async def test_get_vocabulary_stats(self, authenticated_client, vocab_words) -> None:
        """Verify vocabulary stats endpoint."""
        resp = await authenticated_client.get("/api/v1/vocabulary/stats")
        assert resp.status_code == 200
        data = resp.json()
        assert data["total"] == 3
        assert data["mastered"] == 1

    @pytest.mark.asyncio
    async def test_get_weak_words(self, authenticated_client, vocab_words) -> None:
        """Verify weak words endpoint returns lowest mastery words."""
        resp = await authenticated_client.get("/api/v1/vocabulary/weak?limit=5")
        assert resp.status_code == 200
        data = resp.json()
        assert len(data) >= 2  # schedule and deadline are weak
        # Weakest first
        assert data[0]["mastery_level"] <= data[-1]["mastery_level"]


class TestMistakeEndpoints:
    """Tests for mistakes API endpoints."""

    @pytest.fixture
    async def test_mistakes(self, db_session, test_user) -> list[MistakeLog]:
        """Create test mistake entries."""
        mistakes = []
        for m_data in [
            {"mistake_type": "grammar_tense", "original_text": "I go yesterday", "corrected_text": "I went yesterday", "explanation": "Past tense needed", "occurrence_count": 5},
            {"mistake_type": "grammar_article", "original_text": "I need car", "corrected_text": "I need a car", "explanation": "Article 'a' needed", "occurrence_count": 2},
        ]:
            m = MistakeLog(user_id=test_user.id, **m_data)
            db_session.add(m)
            mistakes.append(m)
        await db_session.flush()
        for m in mistakes:
            await db_session.refresh(m)
        return mistakes

    @pytest.mark.asyncio
    async def test_get_mistakes(self, authenticated_client, test_mistakes) -> None:
        """Verify mistake journal returns user's mistakes."""
        resp = await authenticated_client.get("/api/v1/mistakes/")
        assert resp.status_code == 200
        data = resp.json()
        assert data["total"] == 2

    @pytest.mark.asyncio
    async def test_get_patterns(self, authenticated_client, test_mistakes) -> None:
        """Verify recurring patterns (3+ occurrences)."""
        resp = await authenticated_client.get("/api/v1/mistakes/patterns")
        assert resp.status_code == 200
        data = resp.json()
        assert data["total"] == 1  # only grammar_tense has 5 occurrences

    @pytest.mark.asyncio
    async def test_resolve_mistake(self, authenticated_client, test_mistakes) -> None:
        """Verify resolving a mistake."""
        mid = test_mistakes[0].id
        resp = await authenticated_client.post(f"/api/v1/mistakes/{mid}/resolve")
        assert resp.status_code == 200
        assert resp.json()["status"] == "resolved"


class TestProgressEndpoints:
    """Tests for progress API endpoints."""

    @pytest.mark.asyncio
    async def test_get_stats(self, authenticated_client) -> None:
        """Verify basic stats endpoint returns user data."""
        resp = await authenticated_client.get("/api/v1/progress/stats")
        assert resp.status_code == 200
        data = resp.json()
        assert "xp" in data
        assert "level" in data
        assert "streak_days" in data
        assert "conversations_today" in data

    @pytest.mark.asyncio
    async def test_get_leaderboard(self, authenticated_client) -> None:
        """Verify leaderboard endpoint returns entries."""
        resp = await authenticated_client.get("/api/v1/progress/leaderboard")
        assert resp.status_code == 200
        data = resp.json()
        assert "entries" in data
        assert "month" in data
        assert "year" in data


class TestMissionEndpoints:
    """Tests for mission API endpoints."""

    @pytest.fixture
    async def test_missions(self, db_session) -> list[DailyMission]:
        """Create today's missions."""
        today = date.today()
        missions = []
        for m_data in [
            {"title": "Test Mission 1", "description": "Do something", "environment": "office", "difficulty": "A2", "target_words": ["hello"], "xp_reward": 200, "active_date": today},
            {"title": "Test Mission 2", "description": "Do more", "environment": "airport", "difficulty": "A1", "target_words": ["passport"], "xp_reward": 200, "active_date": today},
        ]:
            m = DailyMission(**m_data)
            db_session.add(m)
            missions.append(m)
        await db_session.flush()
        for m in missions:
            await db_session.refresh(m)
        return missions

    @pytest.mark.asyncio
    async def test_get_today_missions(self, authenticated_client, test_missions) -> None:
        """Verify mission list returns today's missions."""
        resp = await authenticated_client.get("/api/v1/missions/today")
        assert resp.status_code == 200
        data = resp.json()
        assert len(data["missions"]) == 2
        assert data["date"] == str(date.today())

    @pytest.mark.asyncio
    async def test_complete_mission(self, authenticated_client, test_missions) -> None:
        """Verify completing a mission awards XP."""
        mid = test_missions[0].id
        resp = await authenticated_client.post(f"/api/v1/missions/{mid}/complete")
        assert resp.status_code == 200
        data = resp.json()
        assert data["xp_earned"] == 200
        assert "completed" in data["message"].lower() or "mission" in data["message"].lower()


class TestTranslateEndpoint:
    """Tests for translation API endpoint."""

    @pytest.mark.asyncio
    async def test_translate(self, authenticated_client) -> None:
        """Verify translation endpoint with mocked OpenAI."""
        with patch("app.services.translation_service.AsyncOpenAI") as mock_openai:
            mock_client = AsyncMock()
            mock_openai.return_value = mock_client
            mock_response = AsyncMock()
            mock_response.choices = [AsyncMock()]
            mock_response.choices[0].message.content = "Salom"
            mock_client.chat.completions.create = AsyncMock(return_value=mock_response)

            resp = await authenticated_client.post(
                "/api/v1/translate/",
                json={"text": "Hello", "target_language": "uz"},
            )
        assert resp.status_code == 200
        data = resp.json()
        assert data["original"] == "Hello"
        assert data["target_language"] == "uz"
