"""Tests for ConversationSessionRepository, VocabularyRepository, MistakeRepository."""

import pytest

from app.models.conversation import ConversationSession, ConversationTurn
from app.models.mistake import MistakeLog
from app.models.scenario import Scenario
from app.models.user import User
from app.models.vocabulary import UserVocabulary
from app.repositories.conversation_session_repo import ConversationSessionRepository
from app.repositories.conversation_turn_repo import ConversationTurnRepository
from app.repositories.vocabulary_repo import VocabularyRepository
from app.repositories.mistake_repo import MistakeRepository
from app.repositories.scenario_repo import ScenarioRepository
from app.repositories.leaderboard_repo import LeaderboardRepository
from app.repositories.mission_repo import MissionRepository
from app.repositories.pvp_repo import PvPRepository
from app.core.security import hash_password

pytestmark = pytest.mark.asyncio


# ──── Helpers ────────────────────────────────────────────────────────

async def _create_user(db_session, email: str = "repo@test.com") -> User:
    """Create a test user in the db."""
    user = User(
        email=email,
        hashed_password=hash_password("testpass123"),
        full_name="Repo Tester",
        preferred_level="A2",
    )
    db_session.add(user)
    await db_session.flush()
    await db_session.refresh(user)
    return user


async def _create_scenario(db_session, **overrides) -> Scenario:
    """Create a test scenario."""
    defaults = {
        "environment": "office",
        "difficulty": "A2",
        "npc_name": "Mr. Boss",
        "npc_role": "Manager",
        "npc_personality_prompt": "You are a strict office manager.",
        "situation_title": "Test Scenario",
        "situation_description": "A test scenario for unit tests.",
        "npc_opening_line": "Hello, let's discuss the project.",
        "required_words": ["deadline", "schedule", "meeting"],
        "hint_level_1": "Think about time management.",
        "hint_level_2": "Use words related to planning.",
        "hint_level_3": "Say: I need to check the deadline.",
        "hint_uzbek": "Muddat haqida gaplashing.",
        "good_outcome_description": "Great conversation!",
        "bad_outcome_description": "That didn't go well.",
        "xp_reward": 100,
        "is_generated": False,
        "is_active": True,
    }
    defaults.update(overrides)
    scenario = Scenario(**defaults)
    db_session.add(scenario)
    await db_session.flush()
    await db_session.refresh(scenario)
    return scenario


# ──── ScenarioRepository ─────────────────────────────────────────────

class TestScenarioRepository:
    """Tests for ScenarioRepository."""

    async def test_get_active_filters(self, db_session) -> None:
        """Filter active scenarios by environment and difficulty."""
        repo = ScenarioRepository(db_session)
        await _create_scenario(db_session, environment="office", difficulty="A1")
        await _create_scenario(db_session, environment="airport", difficulty="A2")
        await _create_scenario(db_session, environment="office", difficulty="A2", is_active=False)

        office = await repo.get_active(environment="office")
        assert len(office) == 1
        assert office[0].environment == "office"

        a2 = await repo.get_active(difficulty="A2")
        assert len(a2) == 1
        assert a2[0].difficulty == "A2"

    async def test_get_random_active(self, db_session) -> None:
        """Random selection returns a matching scenario."""
        repo = ScenarioRepository(db_session)
        await _create_scenario(db_session, environment="office", difficulty="A2")
        result = await repo.get_random_active("office", "A2")
        assert result is not None
        assert result.environment == "office"

    async def test_count_by_environment(self, db_session) -> None:
        """Count only active scenarios in an environment."""
        repo = ScenarioRepository(db_session)
        await _create_scenario(db_session, environment="office")
        await _create_scenario(db_session, environment="office")
        await _create_scenario(db_session, environment="office", is_active=False)
        count = await repo.count_by_environment("office")
        assert count == 2


# ──── ConversationSessionRepository ──────────────────────────────────

class TestConversationSessionRepository:
    """Tests for ConversationSessionRepository."""

    async def test_get_user_sessions(self, db_session) -> None:
        """Get paginated user sessions ordered by newest first."""
        user = await _create_user(db_session)
        scenario = await _create_scenario(db_session)
        repo = ConversationSessionRepository(db_session)

        for _ in range(3):
            await repo.create({
                "user_id": user.id,
                "scenario_id": scenario.id,
                "max_turns": 2,
            })

        sessions = await repo.get_user_sessions(user.id, skip=0, limit=2)
        assert len(sessions) == 2

    async def test_get_active_session(self, db_session) -> None:
        """Get the user's currently active session."""
        user = await _create_user(db_session)
        scenario = await _create_scenario(db_session)
        repo = ConversationSessionRepository(db_session)

        await repo.create({
            "user_id": user.id,
            "scenario_id": scenario.id,
            "max_turns": 2,
            "status": "active",
        })
        active = await repo.get_active_session(user.id)
        assert active is not None
        assert active.status == "active"

    async def test_no_active_session(self, db_session) -> None:
        """None when user has no active session."""
        user = await _create_user(db_session)
        repo = ConversationSessionRepository(db_session)
        result = await repo.get_active_session(user.id)
        assert result is None

    async def test_count_completed(self, db_session) -> None:
        """Count only completed sessions."""
        user = await _create_user(db_session)
        scenario = await _create_scenario(db_session)
        repo = ConversationSessionRepository(db_session)

        await repo.create({"user_id": user.id, "scenario_id": scenario.id, "max_turns": 2, "status": "completed"})
        await repo.create({"user_id": user.id, "scenario_id": scenario.id, "max_turns": 2, "status": "active"})

        count = await repo.count_completed(user.id)
        assert count == 1

    async def test_average_score(self, db_session) -> None:
        """Average score across completed sessions."""
        user = await _create_user(db_session)
        scenario = await _create_scenario(db_session)
        repo = ConversationSessionRepository(db_session)

        await repo.create({"user_id": user.id, "scenario_id": scenario.id, "max_turns": 2, "status": "completed", "final_score": 80})
        await repo.create({"user_id": user.id, "scenario_id": scenario.id, "max_turns": 2, "status": "completed", "final_score": 60})

        avg = await repo.average_score(user.id)
        assert avg == 70.0

    async def test_average_score_no_sessions(self, db_session) -> None:
        """Average score returns 0.0 when no completed sessions."""
        user = await _create_user(db_session)
        repo = ConversationSessionRepository(db_session)
        avg = await repo.average_score(user.id)
        assert avg == 0.0

    async def test_abandon_active(self, db_session) -> None:
        """Abandon sets status to abandoned."""
        user = await _create_user(db_session)
        scenario = await _create_scenario(db_session)
        repo = ConversationSessionRepository(db_session)

        await repo.create({"user_id": user.id, "scenario_id": scenario.id, "max_turns": 2, "status": "active"})
        result = await repo.abandon_active(user.id)
        assert result is True

        active = await repo.get_active_session(user.id)
        assert active is None


# ──── ConversationTurnRepository ─────────────────────────────────────

class TestConversationTurnRepository:
    """Tests for ConversationTurnRepository."""

    async def test_get_session_turns_ordered(self, db_session) -> None:
        """Get turns in ascending order."""
        user = await _create_user(db_session)
        scenario = await _create_scenario(db_session)
        session_repo = ConversationSessionRepository(db_session)
        turn_repo = ConversationTurnRepository(db_session)

        conv = await session_repo.create({
            "user_id": user.id,
            "scenario_id": scenario.id,
            "max_turns": 3,
        })
        await turn_repo.create({"session_id": conv.id, "turn_number": 2, "npc_message": "Turn 2"})
        await turn_repo.create({"session_id": conv.id, "turn_number": 1, "npc_message": "Turn 1"})

        turns = await turn_repo.get_session_turns(conv.id)
        assert len(turns) == 2
        assert turns[0].turn_number == 1
        assert turns[1].turn_number == 2

    async def test_get_latest_turn(self, db_session) -> None:
        """Get the highest turn_number for a session."""
        user = await _create_user(db_session)
        scenario = await _create_scenario(db_session)
        session_repo = ConversationSessionRepository(db_session)
        turn_repo = ConversationTurnRepository(db_session)

        conv = await session_repo.create({
            "user_id": user.id, "scenario_id": scenario.id, "max_turns": 3,
        })
        await turn_repo.create({"session_id": conv.id, "turn_number": 1, "npc_message": "First"})
        await turn_repo.create({"session_id": conv.id, "turn_number": 2, "npc_message": "Second"})

        latest = await turn_repo.get_latest_turn(conv.id)
        assert latest is not None
        assert latest.turn_number == 2

    async def test_count_turns(self, db_session) -> None:
        """Count turns in a session."""
        user = await _create_user(db_session)
        scenario = await _create_scenario(db_session)
        session_repo = ConversationSessionRepository(db_session)
        turn_repo = ConversationTurnRepository(db_session)

        conv = await session_repo.create({
            "user_id": user.id, "scenario_id": scenario.id, "max_turns": 3,
        })
        await turn_repo.create({"session_id": conv.id, "turn_number": 1, "npc_message": "First"})
        count = await turn_repo.count_turns(conv.id)
        assert count == 1


# ──── VocabularyRepository ───────────────────────────────────────────

class TestVocabularyRepository:
    """Tests for VocabularyRepository."""

    async def test_get_user_words(self, db_session) -> None:
        """Get user's vocabulary list."""
        user = await _create_user(db_session)
        repo = VocabularyRepository(db_session)

        await repo.create({"user_id": user.id, "word": "deadline", "translation": "muddat"})
        await repo.create({"user_id": user.id, "word": "meeting", "translation": "uchrashuv"})

        words = await repo.get_user_words(user.id)
        assert len(words) == 2

    async def test_get_user_words_search(self, db_session) -> None:
        """Search filters words by text."""
        user = await _create_user(db_session)
        repo = VocabularyRepository(db_session)

        await repo.create({"user_id": user.id, "word": "deadline", "translation": "muddat"})
        await repo.create({"user_id": user.id, "word": "meeting", "translation": "uchrashuv"})

        results = await repo.get_user_words(user.id, search="dead")
        assert len(results) == 1
        assert results[0].word == "deadline"

    async def test_get_user_word(self, db_session) -> None:
        """Get a specific word for a user (case-insensitive)."""
        user = await _create_user(db_session)
        repo = VocabularyRepository(db_session)

        await repo.create({"user_id": user.id, "word": "Deadline", "translation": "muddat"})
        result = await repo.get_user_word(user.id, "deadline")
        assert result is not None
        assert result.word == "Deadline"

    async def test_get_weak_words(self, db_session) -> None:
        """Get words with mastery below threshold."""
        user = await _create_user(db_session)
        repo = VocabularyRepository(db_session)

        await repo.create({"user_id": user.id, "word": "strong", "translation": "kuchli", "mastery_level": 90})
        await repo.create({"user_id": user.id, "word": "weak", "translation": "kuchsiz", "mastery_level": 20})

        weak = await repo.get_weak_words(user.id)
        assert len(weak) == 1
        assert weak[0].word == "weak"

    async def test_count_mastered(self, db_session) -> None:
        """Count words with mastery >= 80."""
        user = await _create_user(db_session)
        repo = VocabularyRepository(db_session)

        await repo.create({"user_id": user.id, "word": "strong", "translation": "x", "mastery_level": 85})
        await repo.create({"user_id": user.id, "word": "weak", "translation": "y", "mastery_level": 30})

        count = await repo.count_mastered(user.id)
        assert count == 1

    async def test_update_mastery_correct(self, db_session) -> None:
        """Correct answer increments mastery."""
        user = await _create_user(db_session)
        repo = VocabularyRepository(db_session)

        await repo.create({"user_id": user.id, "word": "test", "translation": "sinov", "mastery_level": 50})
        updated = await repo.update_mastery_correct(user.id, "test")
        assert updated is not None
        assert updated.mastery_level == 55
        assert updated.times_correct == 1

    async def test_update_mastery_incorrect(self, db_session) -> None:
        """Incorrect answer decrements mastery."""
        user = await _create_user(db_session)
        repo = VocabularyRepository(db_session)

        await repo.create({"user_id": user.id, "word": "test", "translation": "sinov", "mastery_level": 50})
        updated = await repo.update_mastery_incorrect(user.id, "test")
        assert updated is not None
        assert updated.mastery_level == 48
        assert updated.times_incorrect == 1

    async def test_bulk_create_skips_duplicates(self, db_session) -> None:
        """Bulk create skips existing words."""
        user = await _create_user(db_session)
        repo = VocabularyRepository(db_session)

        await repo.create({"user_id": user.id, "word": "existing", "translation": "mavjud"})
        created = await repo.bulk_create([
            {"user_id": user.id, "word": "existing", "translation": "mavjud"},
            {"user_id": user.id, "word": "new_word", "translation": "yangi"},
        ])
        assert len(created) == 1
        assert created[0].word == "new_word"


# ──── MistakeRepository ─────────────────────────────────────────────

class TestMistakeRepository:
    """Tests for MistakeRepository."""

    async def test_get_by_type(self, db_session) -> None:
        """Get mistakes filtered by type."""
        user = await _create_user(db_session)
        repo = MistakeRepository(db_session)

        await repo.create({
            "user_id": user.id, "mistake_type": "grammar_tense",
            "original_text": "I go yesterday", "corrected_text": "I went yesterday",
            "explanation": "Use past tense for past events.",
        })
        await repo.create({
            "user_id": user.id, "mistake_type": "spelling",
            "original_text": "recieve", "corrected_text": "receive",
            "explanation": "i before e except after c.",
        })

        grammar = await repo.get_by_type(user.id, "grammar_tense")
        assert len(grammar) == 1

    async def test_find_similar(self, db_session) -> None:
        """Find existing mistake by type and text."""
        user = await _create_user(db_session)
        repo = MistakeRepository(db_session)

        await repo.create({
            "user_id": user.id, "mistake_type": "grammar_tense",
            "original_text": "I go yesterday", "corrected_text": "I went yesterday",
            "explanation": "Past tense needed.",
        })

        found = await repo.find_similar(user.id, "grammar_tense", "i go yesterday")
        assert found is not None

    async def test_increment_occurrence(self, db_session) -> None:
        """Increment count for recurring mistake."""
        user = await _create_user(db_session)
        repo = MistakeRepository(db_session)

        entry = await repo.create({
            "user_id": user.id, "mistake_type": "grammar_tense",
            "original_text": "I go yesterday", "corrected_text": "I went yesterday",
            "explanation": "Past tense needed.", "occurrence_count": 1,
        })
        updated = await repo.increment_occurrence(entry.id)
        assert updated is not None
        assert updated.occurrence_count == 2

    async def test_get_recurring(self, db_session) -> None:
        """Get mistakes with occurrence >= 3."""
        user = await _create_user(db_session)
        repo = MistakeRepository(db_session)

        await repo.create({
            "user_id": user.id, "mistake_type": "grammar_tense",
            "original_text": "mistake1", "corrected_text": "fix1",
            "explanation": "x", "occurrence_count": 5,
        })
        await repo.create({
            "user_id": user.id, "mistake_type": "spelling",
            "original_text": "mistake2", "corrected_text": "fix2",
            "explanation": "y", "occurrence_count": 1,
        })

        recurring = await repo.get_recurring(user.id)
        assert len(recurring) == 1
        assert recurring[0].occurrence_count == 5

    async def test_mark_resolved(self, db_session) -> None:
        """Mark mistake as resolved."""
        user = await _create_user(db_session)
        repo = MistakeRepository(db_session)

        entry = await repo.create({
            "user_id": user.id, "mistake_type": "grammar_tense",
            "original_text": "x", "corrected_text": "y", "explanation": "z",
        })
        result = await repo.mark_resolved(entry.id)
        assert result is True


# ──── LeaderboardRepository ──────────────────────────────────────────

class TestLeaderboardRepository:
    """Tests for LeaderboardRepository."""

    async def test_get_or_create_entry(self, db_session) -> None:
        """Create entry if not exists, return existing if already there."""
        user = await _create_user(db_session)
        repo = LeaderboardRepository(db_session)

        entry1 = await repo.get_or_create_entry(user.id, month=4, year=2026)
        entry2 = await repo.get_or_create_entry(user.id, month=4, year=2026)
        assert entry1.id == entry2.id

    async def test_increment_monthly_xp(self, db_session) -> None:
        """Increment monthly XP for a user."""
        user = await _create_user(db_session)
        repo = LeaderboardRepository(db_session)

        await repo.get_or_create_entry(user.id)
        updated = await repo.increment_monthly_xp(user.id, 100)
        assert updated.xp_earned_this_month == 100

    async def test_get_user_rank(self, db_session) -> None:
        """User rank is calculated correctly."""
        user1 = await _create_user(db_session, "rank1@test.com")
        user2 = await _create_user(db_session, "rank2@test.com")
        repo = LeaderboardRepository(db_session)

        e1 = await repo.get_or_create_entry(user1.id)
        e1.xp_earned_this_month = 500
        await db_session.flush()

        e2 = await repo.get_or_create_entry(user2.id)
        e2.xp_earned_this_month = 300
        await db_session.flush()

        rank1 = await repo.get_user_rank(user1.id)
        rank2 = await repo.get_user_rank(user2.id)
        assert rank1 == 1
        assert rank2 == 2
