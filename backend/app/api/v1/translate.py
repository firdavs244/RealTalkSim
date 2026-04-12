"""Translation API endpoints — English to Uzbek translation."""

from fastapi import APIRouter, Depends

from app.api.deps import get_current_user
from app.models.user import User
from app.schemas.translation import TranslateRequest, TranslateResponse
from app.services.translation_service import TranslationService

router = APIRouter()


@router.post("/", response_model=TranslateResponse)
async def translate_text(
    data: TranslateRequest,
    current_user: User = Depends(get_current_user),
) -> TranslateResponse:
    """Translate English text to Uzbek."""
    svc = TranslationService()
    result = await svc.translate(data.text)

    return TranslateResponse(
        original=result["original_text"],
        translation=result["translated_text"],
        target_language=data.target_language,
        cached=False,
    )
