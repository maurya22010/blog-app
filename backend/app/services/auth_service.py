from typing import Optional, Tuple

from sqlalchemy.orm import Session

from app.core.exceptions import UnauthorizedException
from app.core.jwt_handler import (
    create_access_token,
    create_refresh_token,
    decode_refresh_token,
)
from app.core.security import generate_csrf_token, hash_token, verify_password
from app.models.admin_model import Admin
from app.repositories.admin_repository import AdminRepository
from app.repositories.session_repository import SessionRepository


class AuthService:
    """Business logic for authentication, JWT issuance, and refresh session rotation."""

    def __init__(self, db: Session) -> None:
        self.db = db
        self.admin_repo = AdminRepository(db)
        self.session_repo = SessionRepository(db)

    def authenticate_admin(
        self, email: str, password: str
    ) -> Tuple[Admin, str, str, str]:
        """Verify admin credentials and issue access, refresh, and CSRF tokens."""
        admin = self.admin_repo.get_by_email(email)
        if not admin or not admin.is_active:
            raise UnauthorizedException(
                "The email or password is incorrect. Please try again."
            )

        if not verify_password(password, admin.password_hash):
            raise UnauthorizedException(
                "The email or password is incorrect. Please try again."
            )

        access_token, _ = create_access_token(admin_id=admin.id, email=admin.email)
        refresh_token, refresh_expires_at = create_refresh_token(admin_id=admin.id)
        csrf_token = generate_csrf_token()

        self.session_repo.create(
            admin_id=admin.id,
            refresh_token_hash=hash_token(refresh_token),
            expires_at=refresh_expires_at,
        )
        return admin, access_token, refresh_token, csrf_token

    def refresh_tokens(
        self, refresh_token: Optional[str]
    ) -> Tuple[Admin, str, str, str]:
        """Validate the refresh token & session, rotate it, and issue new tokens."""
        if not refresh_token:
            raise UnauthorizedException(
                "Your session has expired. Please sign in again."
            )

        payload = decode_refresh_token(refresh_token)
        try:
            admin_id = int(payload["sub"])
        except (ValueError, TypeError) as exc:
            raise UnauthorizedException(
                "Your session has expired. Please sign in again."
            ) from exc

        token_hash = hash_token(refresh_token)
        existing_session = self.session_repo.get_by_token_hash(token_hash)

        if not existing_session:
            raise UnauthorizedException(
                "Your session has expired. Please sign in again."
            )

        if existing_session.is_revoked:
            # Reuse of a revoked refresh token detected: revoke all active sessions for safety.
            self.session_repo.revoke_all_for_admin(admin_id)
            raise UnauthorizedException(
                "Your session has expired. Please sign in again."
            )

        if existing_session.is_expired:
            self.session_repo.revoke(existing_session)
            raise UnauthorizedException(
                "Your session has expired. Please sign in again."
            )

        admin = self.admin_repo.get_by_id(admin_id)
        if not admin or not admin.is_active:
            self.session_repo.revoke(existing_session)
            raise UnauthorizedException(
                "Your session has expired. Please sign in again."
            )

        # Rotate refresh token: revoke old session and create a fresh one.
        self.session_repo.revoke(existing_session)
        new_access_token, _ = create_access_token(admin_id=admin.id, email=admin.email)
        new_refresh_token, new_refresh_expires_at = create_refresh_token(admin_id=admin.id)
        new_csrf_token = generate_csrf_token()

        self.session_repo.create(
            admin_id=admin.id,
            refresh_token_hash=hash_token(new_refresh_token),
            expires_at=new_refresh_expires_at,
        )
        return admin, new_access_token, new_refresh_token, new_csrf_token

    def logout(self, refresh_token: Optional[str]) -> None:
        """Revoke the active refresh session if present."""
        if not refresh_token:
            return

        token_hash = hash_token(refresh_token)
        existing_session = self.session_repo.get_by_token_hash(token_hash)
        if existing_session and not existing_session.is_revoked:
            self.session_repo.revoke(existing_session)
