import secrets

from fastapi import Depends, Request
from sqlalchemy.orm import Session

from app.config.database import get_db
from app.config.settings import settings
from app.core.exceptions import ForbiddenException, UnauthorizedException
from app.core.jwt_handler import decode_access_token
from app.models.admin_model import Admin
from app.repositories.admin_repository import AdminRepository


def get_current_admin(
    request: Request,
    db: Session = Depends(get_db),
) -> Admin:
    """Authenticate the current admin from the HttpOnly access token cookie."""
    access_token = request.cookies.get(settings.access_cookie_name)
    if not access_token:
        raise UnauthorizedException("Please sign in to continue.")

    payload = decode_access_token(access_token)
    try:
        admin_id = int(payload["sub"])
    except (ValueError, TypeError) as exc:
        raise UnauthorizedException("Please sign in to continue.") from exc

    admin_repo = AdminRepository(db)
    admin = admin_repo.get_by_id(admin_id)
    if not admin or not admin.is_active:
        raise UnauthorizedException("Your session has expired. Please sign in again.")

    return admin


def verify_csrf(request: Request) -> None:
    """Double-submit cookie CSRF check for state-changing authenticated requests."""
    if request.method in {"GET", "HEAD", "OPTIONS"}:
        return

    csrf_cookie = request.cookies.get(settings.csrf_cookie_name)
    csrf_header = request.headers.get(settings.csrf_header_name)

    if not csrf_cookie or not csrf_header:
        raise ForbiddenException(
            "For your security, we couldn't verify this request. Please refresh the page and try again."
        )

    if not secrets.compare_digest(csrf_cookie, csrf_header):
        raise ForbiddenException(
            "For your security, we couldn't verify this request. Please refresh the page and try again."
        )
