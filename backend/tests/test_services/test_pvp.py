"""Tests for PvP battle service and API endpoints."""

import pytest
from app.core.security import hash_password
from app.models.pvp import PvPBattle
from app.models.user import User
from app.repositories.pvp_repo import PvPRepository
from app.repositories.user_repo import UserRepository
from app.services.pvp_service import PvPService
from app.services.ws_manager import ConnectionManager


# ── WebSocket Connection Manager Tests ──────────────────────────────

class TestConnectionManager:
    """Tests for the WebSocket connection manager."""

    def test_init(self) -> None:
        manager = ConnectionManager()
        assert manager.get_room_users("room1") == []

    def test_disconnect_nonexistent(self) -> None:
        manager = ConnectionManager()
        manager.disconnect("room1", "user1")
        assert not manager.is_connected("room1", "user1")

    def test_is_connected_empty(self) -> None:
        manager = ConnectionManager()
        assert not manager.is_connected("room1", "user1")


# ── PvP Service Tests ───────────────────────────────────────────────

@pytest.fixture
async def player2(db_session) -> User:
    """Create a second test user."""
    user = User(
        email="player2@example.com",
        hashed_password=hash_password("testpass123"),
        full_name="Player Two",
        preferred_level="A2",
    )
    db_session.add(user)
    await db_session.flush()
    await db_session.refresh(user)
    return user


@pytest.fixture
async def pvp_service(db_session) -> PvPService:
    """Create a PvP service with test session."""
    return PvPService(
        pvp_repo=PvPRepository(db_session),
        user_repo=UserRepository(db_session),
    )


class TestPvPService:
    """Tests for the PvP battle service."""

    @pytest.mark.asyncio
    async def test_join_queue_creates_battle(
        self, pvp_service: PvPService, test_user: User
    ) -> None:
        result = await pvp_service.join_queue(test_user, "office", "A2")
        assert result["status"] == "waiting"
        assert "battle_id" in result

    @pytest.mark.asyncio
    async def test_join_queue_matches_players(
        self,
        pvp_service: PvPService,
        test_user: User,
        player2: User,
    ) -> None:
        result1 = await pvp_service.join_queue(test_user, "office", "A2")
        assert result1["status"] == "waiting"

        result2 = await pvp_service.join_queue(player2, "office", "A2")
        assert result2["status"] == "matched"
        assert result2["battle_id"] == result1["battle_id"]

    @pytest.mark.asyncio
    async def test_join_queue_rejects_duplicate(
        self, pvp_service: PvPService, test_user: User
    ) -> None:
        await pvp_service.join_queue(test_user, "office", "A2")
        with pytest.raises(Exception, match="already have an active battle"):
            await pvp_service.join_queue(test_user, "office", "A2")

    @pytest.mark.asyncio
    async def test_get_queue_status(
        self,
        pvp_service: PvPService,
        test_user: User,
        player2: User,
    ) -> None:
        result = await pvp_service.join_queue(test_user, "office", "A2")
        status = await pvp_service.get_queue_status(
            result["battle_id"], test_user.id
        )
        assert status["status"] == "waiting"
        assert status["battle_id"] == result["battle_id"]

    @pytest.mark.asyncio
    async def test_process_turn(
        self,
        pvp_service: PvPService,
        test_user: User,
        player2: User,
    ) -> None:
        await pvp_service.join_queue(test_user, "office", "A2")
        result2 = await pvp_service.join_queue(player2, "office", "A2")
        battle_id = result2["battle_id"]

        turn_result = await pvp_service.process_turn(
            battle_id,
            test_user.id,
            "Hello, I would like to discuss this matter with you today.",
        )
        assert turn_result["turn_score"] > 0
        assert turn_result["player1_score"] > 0

    @pytest.mark.asyncio
    async def test_process_turn_short_message(
        self,
        pvp_service: PvPService,
        test_user: User,
        player2: User,
    ) -> None:
        await pvp_service.join_queue(test_user, "office", "A2")
        result2 = await pvp_service.join_queue(player2, "office", "A2")

        with pytest.raises(Exception, match="at least"):
            await pvp_service.process_turn(
                result2["battle_id"], test_user.id, "Hi"
            )

    @pytest.mark.asyncio
    async def test_forfeit_battle(
        self,
        pvp_service: PvPService,
        test_user: User,
        player2: User,
    ) -> None:
        await pvp_service.join_queue(test_user, "office", "A2")
        result2 = await pvp_service.join_queue(player2, "office", "A2")

        forfeit_result = await pvp_service.forfeit(
            result2["battle_id"], test_user.id
        )
        assert forfeit_result["status"] == "completed"
        assert forfeit_result["winner_id"] == player2.id

    @pytest.mark.asyncio
    async def test_cancel_queue(
        self,
        pvp_service: PvPService,
        test_user: User,
    ) -> None:
        result = await pvp_service.join_queue(test_user, "office", "A2")
        cancelled = await pvp_service.cancel_queue(
            result["battle_id"], test_user.id
        )
        assert cancelled is True

    @pytest.mark.asyncio
    async def test_get_history_empty(
        self, pvp_service: PvPService, test_user: User
    ) -> None:
        history = await pvp_service.get_history(test_user.id)
        assert history["battles"] == []
        assert history["total"] == 0

    @pytest.mark.asyncio
    async def test_score_message(self, pvp_service: PvPService) -> None:
        score = pvp_service._score_message(
            "This is a great conversation about interesting topics", "A2"
        )
        assert 0 < score <= 100

    @pytest.mark.asyncio
    async def test_determine_winner(self) -> None:
        assert PvPService._determine_winner("p1", "p2", 100, 50) == "p1"
        assert PvPService._determine_winner("p1", "p2", 50, 100) == "p2"
        assert PvPService._determine_winner("p1", "p2", 50, 50) is None


# ── PvP API Tests ───────────────────────────────────────────────────

class TestPvPAPI:
    """Tests for PvP REST API endpoints."""

    @pytest.mark.asyncio
    async def test_join_queue_endpoint(self, authenticated_client) -> None:
        response = await authenticated_client.post(
            "/api/v1/pvp/queue",
            json={"environment": "office", "difficulty": "A2"},
        )
        assert response.status_code == 200
        data = response.json()
        assert data["status"] == "waiting"
        assert "battle_id" in data

    @pytest.mark.asyncio
    async def test_get_queue_status_endpoint(
        self, authenticated_client
    ) -> None:
        response = await authenticated_client.post(
            "/api/v1/pvp/queue",
            json={"environment": "office", "difficulty": "A2"},
        )
        battle_id = response.json()["battle_id"]

        status_response = await authenticated_client.get(
            f"/api/v1/pvp/queue/{battle_id}/status"
        )
        assert status_response.status_code == 200
        assert status_response.json()["status"] == "waiting"

    @pytest.mark.asyncio
    async def test_get_history_endpoint(self, authenticated_client) -> None:
        response = await authenticated_client.get("/api/v1/pvp/history")
        assert response.status_code == 200
        assert response.json()["battles"] == []

    @pytest.mark.asyncio
    async def test_cancel_queue_endpoint(
        self, authenticated_client
    ) -> None:
        response = await authenticated_client.post(
            "/api/v1/pvp/queue",
            json={"environment": "office", "difficulty": "A2"},
        )
        battle_id = response.json()["battle_id"]

        cancel_response = await authenticated_client.delete(
            f"/api/v1/pvp/queue/{battle_id}"
        )
        assert cancel_response.status_code == 200

    @pytest.mark.asyncio
    async def test_join_queue_invalid_environment(
        self, authenticated_client
    ) -> None:
        response = await authenticated_client.post(
            "/api/v1/pvp/queue",
            json={"environment": "invalid_env", "difficulty": "A2"},
        )
        assert response.status_code == 422

    @pytest.mark.asyncio
    async def test_unauthenticated_access(self, client) -> None:
        response = await client.post(
            "/api/v1/pvp/queue",
            json={"environment": "office", "difficulty": "A2"},
        )
        assert response.status_code == 401
