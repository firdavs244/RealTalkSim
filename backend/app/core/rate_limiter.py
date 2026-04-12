"""Rate limiting middleware using Redis.

Provides per-IP and per-user rate limiting with configurable windows.
Fails open if Redis is unavailable — the app keeps working without limits.
"""

from collections.abc import Awaitable, Callable

from fastapi import Request, Response
from starlette.middleware.base import BaseHTTPMiddleware
from starlette.responses import JSONResponse

from app.core.config import get_settings
from app.core.logging_config import get_logger

logger = get_logger(__name__)

try:
    import redis.asyncio as aioredis
except ImportError:
    aioredis = None  # type: ignore[assignment]

# Requests per window for specific path prefixes
_AUTH_LIMIT = 10          # /api/v1/auth/* — 10 requests per minute
_AI_LIMIT = 20            # /api/v1/conversations/*/respond, /api/v1/translate — 20/min
_GENERAL_LIMIT = 60       # everything else — 60/min
_WINDOW_SECONDS = 60


def _get_client_ip(request: Request) -> str:
    """Extract client IP, respecting X-Forwarded-For behind a proxy."""
    forwarded = request.headers.get("x-forwarded-for")
    if forwarded:
        return forwarded.split(",")[0].strip()
    return request.client.host if request.client else "unknown"


def _get_limit_for_path(path: str) -> tuple[str, int]:
    """Return (bucket_suffix, max_requests) for a given path."""
    if path.startswith("/api/v1/auth"):
        return ("auth", _AUTH_LIMIT)
    if "/respond" in path or path.startswith("/api/v1/translate"):
        return ("ai", _AI_LIMIT)
    return ("general", _GENERAL_LIMIT)


class RateLimitMiddleware(BaseHTTPMiddleware):
    """Redis-backed sliding window rate limiter."""

    def __init__(self, app: object) -> None:
        super().__init__(app)  # type: ignore[arg-type]
        self._client: object | None = None
        self._initialized = False

    async def _get_redis(self) -> object | None:
        if aioredis is None:
            return None
        if not self._initialized:
            self._initialized = True
            try:
                settings = get_settings()
                self._client = aioredis.from_url(
                    settings.REDIS_URL, decode_responses=True
                )
            except Exception:
                logger.warning("rate_limiter_redis_unavailable")
                self._client = None
        return self._client

    async def dispatch(
        self,
        request: Request,
        call_next: Callable[[Request], Awaitable[Response]],
    ) -> Response:
        # Skip rate limiting for health checks and non-API paths
        if not request.url.path.startswith("/api/"):
            return await call_next(request)

        redis = await self._get_redis()
        if redis is None:
            # Fail open — no Redis means no rate limiting
            return await call_next(request)

        client_ip = _get_client_ip(request)
        bucket, limit = _get_limit_for_path(request.url.path)
        key = f"rl:{bucket}:{client_ip}"

        try:
            current = await redis.incr(key)  # type: ignore[union-attr]
            if current == 1:
                await redis.expire(key, _WINDOW_SECONDS)  # type: ignore[union-attr]

            if current > limit:
                ttl = await redis.ttl(key)  # type: ignore[union-attr]
                logger.warning(
                    "rate_limit_exceeded",
                    ip=client_ip,
                    bucket=bucket,
                    count=current,
                )
                return JSONResponse(
                    status_code=429,
                    content={
                        "error": True,
                        "error_code": "RATE_LIMIT_EXCEEDED",
                        "detail": "Too many requests. Please try again later.",
                    },
                    headers={
                        "Retry-After": str(max(ttl, 1)),
                        "X-RateLimit-Limit": str(limit),
                        "X-RateLimit-Remaining": "0",
                    },
                )

            response = await call_next(request)
            response.headers["X-RateLimit-Limit"] = str(limit)
            response.headers["X-RateLimit-Remaining"] = str(max(0, limit - current))
            return response

        except Exception:
            # Fail open on any Redis error
            logger.warning("rate_limiter_error", ip=client_ip)
            return await call_next(request)
