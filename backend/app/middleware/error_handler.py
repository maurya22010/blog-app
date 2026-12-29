import logging
from typing import Dict

from fastapi import FastAPI, Request, status
from fastapi.exceptions import RequestValidationError
from sqlalchemy.exc import IntegrityError, SQLAlchemyError
from starlette.exceptions import HTTPException as StarletteHTTPException

from app.core.exceptions import AppException
from app.utils.response import error_response

logger = logging.getLogger(__name__)


HTTP_STATUS_MESSAGES: Dict[int, str] = {
    400: "Please check the information you entered.",
    401: "Please sign in to continue.",
    403: "You do not have permission to perform this action.",
    404: "We couldn't find what you were looking for.",
    405: "This action is not supported.",
    409: "This item already exists. Please use a different value.",
    422: "Please check the information you entered.",
    500: "Something went wrong on our end. Please try again in a moment.",
}


def _humanize_validation_error(err: dict) -> tuple[str, str]:
    """Translate a Pydantic validation error dict into a field name and friendly message."""
    loc = [str(part) for part in err.get("loc", []) if part not in {"body", "query", "path"}]
    field = loc[-1] if loc else "general"
    raw_msg = str(err.get("msg", "")).strip()

    # Strip Pydantic's "Value error, " prefix if present
    if raw_msg.startswith("Value error, "):
        return field, raw_msg[len("Value error, ") :]

    err_type = err.get("type", "")
    if err_type == "missing":
        return field, f"Please enter a value for {field.replace('_', ' ')}."
    if err_type == "string_too_short":
        min_len = err.get("ctx", {}).get("min_length", 1)
        return field, f"This field must contain at least {min_len} characters."
    if err_type == "string_too_long":
        max_len = err.get("ctx", {}).get("max_length", "")
        return field, f"This field cannot exceed {max_len} characters."
    if err_type in {"int_parsing", "greater_than_equal", "less_than_equal"}:
        return field, "Please enter a valid number."
    if "email" in field and "valid" in raw_msg.lower():
        return field, "Please enter a valid email address."

    return field, "Please check this value and try again."


def register_exception_handlers(app: FastAPI) -> None:
    """Register centralized exception handlers for consistent, friendly JSON errors."""

    @app.exception_handler(AppException)
    async def handle_app_exception(_request: Request, exc: AppException):
        return error_response(
            message=exc.message,
            status_code=exc.status_code,
            errors=exc.errors,
        )

    @app.exception_handler(RequestValidationError)
    async def handle_validation_exception(_request: Request, exc: RequestValidationError):
        field_errors: Dict[str, str] = {}
        for err in exc.errors():
            field, friendly = _humanize_validation_error(err)
            if field not in field_errors:
                field_errors[field] = friendly

        return error_response(
            message="Please check the information you entered.",
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            errors=field_errors,
        )

    @app.exception_handler(StarletteHTTPException)
    async def handle_http_exception(_request: Request, exc: StarletteHTTPException):
        message = HTTP_STATUS_MESSAGES.get(
            exc.status_code,
            "Something went wrong. Please try again.",
        )
        return error_response(message=message, status_code=exc.status_code)

    @app.exception_handler(IntegrityError)
    async def handle_integrity_error(_request: Request, exc: IntegrityError):
        logger.warning("Database integrity error: %s", exc.orig)
        return error_response(
            message="This information conflicts with an existing record. Please check your input.",
            status_code=status.HTTP_409_CONFLICT,
        )

    @app.exception_handler(SQLAlchemyError)
    async def handle_sqlalchemy_error(_request: Request, exc: SQLAlchemyError):
        logger.exception("Database error: %s", exc)
        return error_response(
            message="We're having trouble saving or loading your data right now. Please try again.",
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
        )

    @app.exception_handler(Exception)
    async def handle_unexpected_exception(_request: Request, exc: Exception):
        logger.exception("Unhandled application error: %s", exc)
        return error_response(
            message="Something went wrong on our end. Please try again in a moment.",
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
        )
