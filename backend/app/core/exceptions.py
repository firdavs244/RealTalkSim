"""Application exception hierarchy.

Every exception carries a status_code, error_code (machine-readable),
and detail (human-readable message). API exception handlers translate
these into consistent JSON error responses.
"""


class AppException(Exception):
    """Base exception for all application errors."""

    status_code: int = 500
    error_code: str = "INTERNAL_ERROR"
    detail: str = "An unexpected error occurred"

    def __init__(self, detail: str | None = None) -> None:
        """Initialize with an optional detail override.

        Args:
            detail: Human-readable error message. Uses class default if None.
        """
        if detail is not None:
            self.detail = detail
        super().__init__(self.detail)


class NotFoundException(AppException):
    """Resource not found (HTTP 404)."""

    status_code: int = 404
    error_code: str = "NOT_FOUND"
    detail: str = "Resource not found"


class AlreadyExistsException(AppException):
    """Resource already exists (HTTP 409)."""

    status_code: int = 409
    error_code: str = "ALREADY_EXISTS"
    detail: str = "Resource already exists"


class UnauthorizedException(AppException):
    """Authentication failed (HTTP 401)."""

    status_code: int = 401
    error_code: str = "UNAUTHORIZED"
    detail: str = "Could not validate credentials"


class ForbiddenException(AppException):
    """Insufficient permissions (HTTP 403)."""

    status_code: int = 403
    error_code: str = "FORBIDDEN"
    detail: str = "Not enough permissions"


class ValidationException(AppException):
    """Input validation error (HTTP 422)."""

    status_code: int = 422
    error_code: str = "VALIDATION_ERROR"
    detail: str = "Validation error"


class ExternalServiceException(AppException):
    """External service failure (HTTP 502)."""

    status_code: int = 502
    error_code: str = "EXTERNAL_SERVICE_ERROR"
    detail: str = "External service is unavailable"


class RateLimitException(AppException):
    """Rate limit exceeded (HTTP 429)."""

    status_code: int = 429
    error_code: str = "RATE_LIMIT_EXCEEDED"
    detail: str = "Too many requests"


class FreemiumLimitException(AppException):
    """Freemium usage limit reached (HTTP 403)."""

    status_code: int = 403
    error_code: str = "FREEMIUM_LIMIT"
    detail: str = "Daily free limit reached. Upgrade to Premium for unlimited access."
