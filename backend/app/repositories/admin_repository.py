from typing import Optional

from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.models.admin_model import Admin


class AdminRepository:
    """Data access layer for Admin records."""

    def __init__(self, db: Session) -> None:
        self.db = db

    def get_by_id(self, admin_id: str) -> Optional[Admin]:
        stmt = select(Admin).where(Admin.id == admin_id)
        return self.db.scalar(stmt)

    def get_by_email(self, email: str) -> Optional[Admin]:
        stmt = select(Admin).where(func.lower(Admin.email) == email.strip().lower())
        return self.db.scalar(stmt)

    def get_by_username(self, username: str) -> Optional[Admin]:
        stmt = select(Admin).where(func.lower(Admin.username) == username.strip().lower())
        return self.db.scalar(stmt)

    def create(self, username: str, email: str, password_hash: str) -> Admin:
        admin = Admin(
            username=username.strip(),
            email=email.strip().lower(),
            password_hash=password_hash,
            is_active=True,
        )
        self.db.add(admin)
        self.db.commit()
        self.db.refresh(admin)
        return admin
