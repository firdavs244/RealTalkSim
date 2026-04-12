"""Tests for authentication API endpoints."""

import pytest

from app.core.security import create_access_token, hash_password


class TestRegisterEndpoint:
    """POST /api/v1/auth/register tests."""

    async def test_register_returns_201_and_token(self, client) -> None:
        """Successful registration returns 201 with access token."""
        response = await client.post(
            "/api/v1/auth/register",
            json={
                "email": "new@example.com",
                "password": "password123",
                "full_name": "New User",
                "preferred_level": "A2",
            },
        )
        assert response.status_code == 201
        data = response.json()
        assert "access_token" in data
        assert data["token_type"] == "bearer"

    async def test_register_returns_user_data_in_response(
        self, client
    ) -> None:
        """Registration response includes user profile data."""
        response = await client.post(
            "/api/v1/auth/register",
            json={
                "email": "data@example.com",
                "password": "password123",
                "full_name": "Data User",
                "preferred_level": "B1",
            },
        )
        data = response.json()
        user = data["user"]
        assert user["email"] == "data@example.com"
        assert user["full_name"] == "Data User"
        assert user["preferred_level"] == "B1"
        assert user["xp"] == 0
        assert user["level"] == 1

    async def test_register_duplicate_email_returns_409(
        self, client
    ) -> None:
        """Registering with an existing email returns 409."""
        payload = {
            "email": "dup@example.com",
            "password": "password123",
            "full_name": "Dup User",
        }
        await client.post("/api/v1/auth/register", json=payload)
        response = await client.post(
            "/api/v1/auth/register", json=payload
        )
        assert response.status_code == 409
        data = response.json()
        assert data["error_code"] == "ALREADY_EXISTS"

    async def test_register_invalid_email_returns_422(
        self, client
    ) -> None:
        """Invalid email format returns 422 validation error."""
        response = await client.post(
            "/api/v1/auth/register",
            json={
                "email": "not-an-email",
                "password": "password123",
                "full_name": "Bad Email",
            },
        )
        assert response.status_code == 422

    async def test_register_short_password_returns_422(
        self, client
    ) -> None:
        """Password shorter than 8 chars returns 422."""
        response = await client.post(
            "/api/v1/auth/register",
            json={
                "email": "short@example.com",
                "password": "short",
                "full_name": "Short PW",
            },
        )
        assert response.status_code == 422

    async def test_register_short_name_returns_422(self, client) -> None:
        """Name shorter than 2 chars returns 422."""
        response = await client.post(
            "/api/v1/auth/register",
            json={
                "email": "name@example.com",
                "password": "password123",
                "full_name": "X",
            },
        )
        assert response.status_code == 422

    async def test_register_invalid_level_returns_422(
        self, client
    ) -> None:
        """Invalid preferred_level returns 422."""
        response = await client.post(
            "/api/v1/auth/register",
            json={
                "email": "level@example.com",
                "password": "password123",
                "full_name": "Level User",
                "preferred_level": "C2",
            },
        )
        assert response.status_code == 422


class TestLoginEndpoint:
    """POST /api/v1/auth/login tests."""

    async def test_login_success_returns_200_and_token(
        self, client
    ) -> None:
        """Successful login returns 200 with access token."""
        await client.post(
            "/api/v1/auth/register",
            json={
                "email": "login@example.com",
                "password": "password123",
                "full_name": "Login User",
            },
        )
        response = await client.post(
            "/api/v1/auth/login",
            json={
                "email": "login@example.com",
                "password": "password123",
            },
        )
        assert response.status_code == 200
        data = response.json()
        assert "access_token" in data

    async def test_login_wrong_email_returns_401(self, client) -> None:
        """Non-existent email returns 401."""
        response = await client.post(
            "/api/v1/auth/login",
            json={
                "email": "nobody@example.com",
                "password": "password123",
            },
        )
        assert response.status_code == 401

    async def test_login_wrong_password_returns_401(
        self, client
    ) -> None:
        """Wrong password returns 401."""
        await client.post(
            "/api/v1/auth/register",
            json={
                "email": "wrongpw@example.com",
                "password": "correctpass",
                "full_name": "Wrong PW",
            },
        )
        response = await client.post(
            "/api/v1/auth/login",
            json={
                "email": "wrongpw@example.com",
                "password": "wrongpass1",
            },
        )
        assert response.status_code == 401

    async def test_login_error_message_same_for_email_and_password(
        self, client
    ) -> None:
        """Error messages for wrong email and wrong password are identical."""
        await client.post(
            "/api/v1/auth/register",
            json={
                "email": "samemsgerr@example.com",
                "password": "password123",
                "full_name": "Same Msg",
            },
        )
        resp_wrong_email = await client.post(
            "/api/v1/auth/login",
            json={
                "email": "nonexist@example.com",
                "password": "password123",
            },
        )
        resp_wrong_pw = await client.post(
            "/api/v1/auth/login",
            json={
                "email": "samemsgerr@example.com",
                "password": "wrongpass1",
            },
        )
        assert (
            resp_wrong_email.json()["detail"]
            == resp_wrong_pw.json()["detail"]
        )


class TestMeEndpoint:
    """GET /api/v1/auth/me tests."""

    async def test_me_returns_current_user(self, client) -> None:
        """Authenticated request returns the current user's profile."""
        reg_resp = await client.post(
            "/api/v1/auth/register",
            json={
                "email": "me@example.com",
                "password": "password123",
                "full_name": "Me User",
            },
        )
        token = reg_resp.json()["access_token"]
        response = await client.get(
            "/api/v1/auth/me",
            headers={"Authorization": f"Bearer {token}"},
        )
        assert response.status_code == 200
        data = response.json()
        assert data["email"] == "me@example.com"

    async def test_me_without_token_returns_401(self, client) -> None:
        """Request without Authorization header returns 401."""
        response = await client.get("/api/v1/auth/me")
        assert response.status_code == 401

    async def test_me_with_invalid_token_returns_401(
        self, client
    ) -> None:
        """Request with invalid JWT returns 401."""
        response = await client.get(
            "/api/v1/auth/me",
            headers={"Authorization": "Bearer invalid-token"},
        )
        assert response.status_code == 401

    async def test_me_returns_correct_daily_limit_free_user(
        self, client
    ) -> None:
        """Free user sees the correct daily conversation limit."""
        reg_resp = await client.post(
            "/api/v1/auth/register",
            json={
                "email": "free@example.com",
                "password": "password123",
                "full_name": "Free User",
            },
        )
        token = reg_resp.json()["access_token"]
        response = await client.get(
            "/api/v1/auth/me",
            headers={"Authorization": f"Bearer {token}"},
        )
        data = response.json()
        assert data["daily_conversations_limit"] == 5
        assert data["is_premium"] is False


class TestHealthCheck:
    """GET /health tests."""

    async def test_health_check_returns_200(self, client) -> None:
        """Health check endpoint returns 200 with app info."""
        response = await client.get("/health")
        assert response.status_code == 200
        data = response.json()
        assert data["status"] == "healthy"
        assert "app" in data
        assert "version" in data
