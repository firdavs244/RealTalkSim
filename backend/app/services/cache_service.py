"""Cache service — thin Redis wrapper with graceful failure handling."""

from app.core.logging_config import get_logger

logger = get_logger(__name__)

try:
    import redis.asyncio as aioredis
except ImportError:
    aioredis = None  # type: ignore[assignment]


class CacheService:
    """Type-safe async Redis cache wrapper.

    All operations handle connection failures gracefully —
    the app works without Redis (just slower, no caching).
    """

    def __init__(self, redis_url: str) -> None:
        """Initialize with a Redis URL.

        Args:
            redis_url: The Redis connection URL.
        """
        self._redis_url = redis_url
        self._client: object | None = None

    async def _get_client(self) -> object | None:
        """Lazily initialize and return the Redis client.

        Returns:
            The Redis client, or None if unavailable.
        """
        if aioredis is None:
            return None
        if self._client is None:
            try:
                self._client = aioredis.from_url(
                    self._redis_url, decode_responses=True
                )
            except Exception as exc:
                logger.warning("redis_connection_failed", error=str(exc))
                return None
        return self._client

    async def get(self, key: str) -> str | None:
        """Get a cached value by key.

        Args:
            key: The cache key.

        Returns:
            Cached string value, or None if not found or Redis unavailable.
        """
        client = await self._get_client()
        if client is None:
            return None
        try:
            return await client.get(key)  # type: ignore[union-attr]
        except Exception as exc:
            logger.warning("redis_get_failed", key=key, error=str(exc))
            return None

    async def set(
        self, key: str, value: str, ttl_seconds: int = 3600
    ) -> bool:
        """Store a value with expiration.

        Args:
            key: The cache key.
            value: The string value to store.
            ttl_seconds: Time-to-live in seconds (default 1 hour).

        Returns:
            True if stored, False if Redis unavailable.
        """
        client = await self._get_client()
        if client is None:
            return False
        try:
            await client.setex(key, ttl_seconds, value)  # type: ignore[union-attr]
            return True
        except Exception as exc:
            logger.warning("redis_set_failed", key=key, error=str(exc))
            return False

    async def delete(self, key: str) -> bool:
        """Remove a cached entry.

        Args:
            key: The cache key.

        Returns:
            True if deleted, False if Redis unavailable.
        """
        client = await self._get_client()
        if client is None:
            return False
        try:
            await client.delete(key)  # type: ignore[union-attr]
            return True
        except Exception as exc:
            logger.warning("redis_delete_failed", key=key, error=str(exc))
            return False

    async def exists(self, key: str) -> bool:
        """Check if a key exists in cache.

        Args:
            key: The cache key.

        Returns:
            True if key exists, False otherwise or if Redis unavailable.
        """
        client = await self._get_client()
        if client is None:
            return False
        try:
            return bool(await client.exists(key))  # type: ignore[union-attr]
        except Exception as exc:
            logger.warning("redis_exists_failed", key=key, error=str(exc))
            return False
