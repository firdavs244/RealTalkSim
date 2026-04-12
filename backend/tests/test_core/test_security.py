"""Tests for app.core.security module."""

from datetime import timedelta

import pytest

from app.core.exceptions import UnauthorizedException
from app.core.security import (
    create_access_token,
    hash_password,
    verify_access_token,
    verify_password,
)


class TestJWT:
    """JWT token creation and verification tests."""

    def test_create_access_token_returns_string(self) -> None:
        """create_access_token returns a non-empty JWT string."""
        token = create_access_token(subject="user-123")
        assert isinstance(token, str)
        assert len(token) > 0

    def test_verify_access_token_valid(self) -> None:
        """A freshly created token can be verified successfully."""
        token = create_access_token(subject="user-456")
        payload = verify_access_token(token)
        assert payload["sub"] == "user-456"
        assert payload["type"] == "access"

    def test_verify_access_token_expired_raises_unauthorized(self) -> None:
        """An expired token raises UnauthorizedException."""
        token = create_access_token(
            subject="user-789",
            expires_delta=timedelta(seconds=-1),
        )
        with pytest.raises(UnauthorizedException):
            verify_access_token(token)

    def test_verify_access_token_invalid_raises_unauthorized(self) -> None:
        """A garbled token string raises UnauthorizedException."""
        with pytest.raises(UnauthorizedException):
            verify_access_token("not-a-valid-jwt-token")

    def test_verify_access_token_tampered_raises_unauthorized(self) -> None:
        """A modified token raises UnauthorizedException."""
        token = create_access_token(subject="user-123")
        tampered = token[:-5] + "XXXXX"
        with pytest.raises(UnauthorizedException):
            verify_access_token(tampered)


class TestPasswordHashing:
    """Password hashing and verification tests."""

    def test_hash_password_returns_different_from_input(self) -> None:
        """Hashed password differs from the plaintext input."""
        plain = "mysecretpassword"
        hashed = hash_password(plain)
        assert hashed != plain
        assert len(hashed) > 0

    def test_verify_password_correct(self) -> None:
        """Correct password verifies against its hash."""
        plain = "correctpassword"
        hashed = hash_password(plain)
        assert verify_password(plain, hashed) is True

    def test_verify_password_incorrect(self) -> None:
        """Wrong password does not verify against the hash."""
        hashed = hash_password("correctpassword")
        assert verify_password("wrongpassword", hashed) is False

    def test_hash_password_unique_per_call(self) -> None:
        """Two hashes of the same password are different (salt)."""
        plain = "samepassword"
        hash1 = hash_password(plain)
        hash2 = hash_password(plain)
        assert hash1 != hash2
