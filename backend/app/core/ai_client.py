"""AI client factory — returns an AsyncOpenAI client configured for the active provider."""

from openai import AsyncOpenAI

from app.core.config import get_settings

_GROQ_BASE_URL = "https://api.groq.com/openai/v1"


def get_ai_client() -> AsyncOpenAI:
    """Return an AsyncOpenAI client configured for the active AI_PROVIDER."""
    settings = get_settings()

    if settings.AI_PROVIDER == "groq":
        return AsyncOpenAI(
            api_key=settings.GROQ_API_KEY,
            base_url=_GROQ_BASE_URL,
        )

    return AsyncOpenAI(api_key=settings.OPENAI_API_KEY)


def get_ai_model() -> str:
    """Return the model name for the active AI_PROVIDER."""
    settings = get_settings()

    if settings.AI_PROVIDER == "groq":
        return settings.GROQ_MODEL

    return settings.OPENAI_MODEL
