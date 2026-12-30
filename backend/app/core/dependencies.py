from fastapi import Depends, Request
from sqlalchemy.orm import Session

from app.config.database import get_db
from app.config.settings import settings
from app.core.exceptions import UnauthorizedException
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
    admin_id = str(payload.get("sub", "")).strip()
    if not admin_id:
        raise UnauthorizedException("Please sign in to continue.")

    admin_repo = AdminRepository(db)
    admin = admin_repo.get_by_id(admin_id)
    if not admin or not admin.is_active:
        raise UnauthorizedException("Your session has expired. Please sign in again.")

    return admin
