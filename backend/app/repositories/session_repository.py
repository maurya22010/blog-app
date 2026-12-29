from datetime import datetime, timezone
from typing import Optional

from sqlalchemy import select, update
from sqlalchemy.orm import Session

from app.models.session_model import RefreshSession


class SessionRepository:
    """Data access layer for server-side RefreshSession tracking."""

    def __init__(self, db: Session) -> None:
        self.db = db

    def create(
        self,
        admin_id: int,
        refresh_token_hash: str,
        expires_at: datetime,
    ) -> RefreshSession:
        session = RefreshSession(
            admin_id=admin_id,
            refresh_token_hash=refresh_token_hash,
            expires_at=expires_at,
        )
        self.db.add(session)
        self.db.commit()
        self.db.refresh(session)
        return session

    def get_by_token_hash(self, refresh_token_hash: str) -> Optional[RefreshSession]:
        stmt = select(RefreshSession).where(
            RefreshSession.refresh_token_hash == refresh_token_hash
        )
        return self.db.scalar(stmt)

    def revoke(self, session: RefreshSession) -> RefreshSession:
        session.revoked_at = datetime.now(timezone.utc)
        self.db.commit()
        self.db.refresh(session)
        return session

    def revoke_all_for_admin(self, admin_id: int) -> None:
        stmt = (
            update(RefreshSession)
            .where(
                RefreshSession.admin_id == admin_id,
                RefreshSession.revoked_at.is_(None),
            )
            .values(revoked_at=datetime.now(timezone.utc))
        )
        self.db.execute(stmt)
        self.db.commit()
