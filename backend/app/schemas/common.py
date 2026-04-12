"""Common response schemas shared across the API."""

from datetime import datetime

from pydantic import BaseModel, Field


class ErrorResponse(BaseModel):
    """Standard error response payload."""

    error: bool = True
    error_code: str
    detail: str
    timestamp: datetime
    path: str | None = None


class MessageResponse(BaseModel):
    """Simple success/failure message response."""

    message: str
    success: bool = True


class PaginationParams(BaseModel):
    """Pagination query parameters."""

    skip: int = Field(default=0, ge=0)
    limit: int = Field(default=20, ge=1, le=100)
