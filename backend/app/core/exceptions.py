from typing import Dict, Optional


class AppException(Exception):
    """Base application exception mapped to a user-friendly HTTP response."""

    def __init__(
        self,
        message: str,
        status_code: int = 400,
        errors: Optional[Dict[str, str]] = None,
    ) -> None:
        super().__init__(message)
        self.message = message
        self.status_code = status_code
        self.errors = errors


class BadRequestException(AppException):
    def __init__(
        self,
        message: str = "Please check the information you entered.",
        errors: Optional[Dict[str, str]] = None,
    ) -> None:
        super().__init__(message=message, status_code=400, errors=errors)


class UnauthorizedException(AppException):
    def __init__(
        self,
        message: str = "Please sign in to continue.",
    ) -> None:
        super().__init__(message=message, status_code=401)


class ForbiddenException(AppException):
    def __init__(
        self,
        message: str = "You do not have permission to perform this action.",
    ) -> None:
        super().__init__(message=message, status_code=403)


class NotFoundException(AppException):
    def __init__(
        self,
        message: str = "We couldn't find what you were looking for.",
    ) -> None:
        super().__init__(message=message, status_code=404)


class ConflictException(AppException):
    def __init__(
        self,
        message: str = "This item already exists. Please use a different value.",
        errors: Optional[Dict[str, str]] = None,
    ) -> None:
        super().__init__(message=message, status_code=409, errors=errors)


class ValidationException(AppException):
    def __init__(
        self,
        message: str = "Please check the information you entered.",
        errors: Optional[Dict[str, str]] = None,
    ) -> None:
        super().__init__(message=message, status_code=422, errors=errors)
