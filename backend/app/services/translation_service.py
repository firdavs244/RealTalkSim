"""Translation service — AI-powered English-to-Uzbek translation with caching."""

import json

from openai import AsyncOpenAI

from app.core.config import get_settings
from app.core.logging_config import get_logger
from app.services.cache_service import CacheService

logger = get_logger(__name__)

_CACHE_TTL_SECONDS = 86400  # 24 hours


class TranslationService:
    """Translates English text to Uzbek using OpenAI with Redis caching."""

    def __init__(self) -> None:
        """Initialize OpenAI client and cache service."""
        _settings = get_settings()
        self._client = AsyncOpenAI(api_key=_settings.OPENAI_API_KEY)
        self._model = _settings.OPENAI_MODEL
        self._cache = CacheService(_settings.REDIS_URL)

    async def translate(self, text: str) -> dict[str, str]:
        """Translate English text to Uzbek.

        Args:
            text: English text to translate.

        Returns:
            Dict with original_text, translated_text, and source_language.
        """
        cache_key = f"translate:{text.strip().lower()}"
        cached = await self._cache.get(cache_key)
        if cached is not None:
            try:
                return dict(json.loads(str(cached)))
            except (json.JSONDecodeError, TypeError):
                logger.warning("Invalid cache entry for key %s", cache_key)

        translated = await self._call_openai(text)

        result = {
            "original_text": text,
            "translated_text": translated,
            "source_language": "en",
        }

        await self._cache.set(cache_key, json.dumps(result), ttl_seconds=_CACHE_TTL_SECONDS)

        return result

    async def _call_openai(self, text: str) -> str:
        """Call OpenAI for translation.

        Args:
            text: English text to translate.

        Returns:
            Uzbek translation string.
        """
        try:
            response = await self._client.chat.completions.create(
                model=self._model,
                messages=[
                    {
                        "role": "system",
                        "content": (
                            "You are a precise English-to-Uzbek translator. "
                            "Translate the given English text to Uzbek. "
                            "Return ONLY the Uzbek translation, nothing else. "
                            "Keep proper nouns unchanged."
                        ),
                    },
                    {"role": "user", "content": text},
                ],
                temperature=0.2,
                max_tokens=500,
            )
            content = response.choices[0].message.content
            if content is not None:
                return content.strip()
            return text
        except Exception:
            logger.exception("OpenAI translation failed for: %s", text[:50])
            return text
