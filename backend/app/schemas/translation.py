"""Translation request and response schemas."""

from pydantic import BaseModel, Field, field_validator


class TranslateRequest(BaseModel):
    """Request to translate text."""

    text: str = Field(min_length=1, max_length=500)
    target_language: str = Field(default="uz")

    @field_validator("target_language")
    @classmethod
    def validate_target_language(cls, value: str) -> str:
        if value != "uz":
            raise ValueError("Only 'uz' (Uzbek) is supported as target language")
        return value


class TranslateResponse(BaseModel):
    """Translation result."""

    original: str
    translation: str
    target_language: str
    cached: bool = False
