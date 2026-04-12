"""JWT token management and password hashing.

Uses python-jose for JWT encoding/decoding and passlib with bcrypt
for password hashing. The CryptContext is a module-level singleton
to avoid repeated scheme configuration.
"""

from datetime import datetime, timedelta, timezone

from jose import JWTError, jwt
from passlib.context import CryptContext

from app.core.config import get_settings
from app.core.exceptions import UnauthorizedException

_pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

_TOKEN_TYPE_ACCESS = "access"


def create_access_token(
    subject: str, expires_delta: timedelta | None = None
) -> str:
    """Create a JWT access token.

    Args:
        subject: The token subject (user ID as string).
        expires_delta: Custom expiration. Defaults to settings value.

    Returns:
        Encoded JWT string.
    """
    settings = get_settings()
    now = datetime.now(timezone.utc)
    if expires_delta is not None:
        expire = now + expires_delta
    else:
        expire = now + timedelta(minutes=settings.ACCESS_TOKEN_EXPIRE_MINUTES)

    payload = {
        "sub": subject,
        "exp": expire,
        "iat": now,
        "type": _TOKEN_TYPE_ACCESS,
    }
    return jwt.encode(payload, settings.SECRET_KEY, algorithm=settings.JWT_ALGORITHM)


def verify_access_token(token: str) -> dict[str, str]:
    """Verify and decode a JWT access token.

    Args:
        token: The JWT string.

    Returns:
        Decoded payload dict with 'sub' key.

    Raises:
        UnauthorizedException: If the token is invalid, expired, or
            missing required claims.
    """
    settings = get_settings()
    try:
        payload = jwt.decode(
            token,
            settings.SECRET_KEY,
            algorithms=[settings.JWT_ALGORITHM],
        )
    except JWTError:
        raise UnauthorizedException("Invalid or expired token")

    sub: str | None = payload.get("sub")
    if sub is None:
        raise UnauthorizedException("Token missing subject claim")

    token_type: str | None = payload.get("type")
    if token_type != _TOKEN_TYPE_ACCESS:
        raise UnauthorizedException("Invalid token type")

    return payload


def hash_password(plain_password: str) -> str:
    """Hash a password using bcrypt.

    Args:
        plain_password: The plaintext password.

    Returns:
        Bcrypt hashed password string.
    """
    return _pwd_context.hash(plain_password)


def verify_password(plain_password: str, hashed_password: str) -> bool:
    """Verify a plaintext password against its bcrypt hash.

    Args:
        plain_password: The plaintext password to check.
        hashed_password: The stored bcrypt hash.

    Returns:
        True if the password matches, False otherwise.
    """
    return _pwd_context.verify(plain_password, hashed_password)
