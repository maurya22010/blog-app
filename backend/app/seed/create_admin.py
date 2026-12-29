import logging
import sys

from app.config.database import SessionLocal
from app.config.settings import settings
from app.core.security import hash_password
from app.repositories.admin_repository import AdminRepository

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)


def seed_admin() -> None:
    """Create the single default admin account from environment variables."""
    if not settings.admin_email or not settings.admin_password:
        logger.error(
            "ADMIN_EMAIL and ADMIN_PASSWORD must be set in your .env file before seeding."
        )
        sys.exit(1)

    db = SessionLocal()
    try:
        repo = AdminRepository(db)
        existing = repo.get_by_email(settings.admin_email)
        if existing:
            logger.info("Admin account '%s' already exists. Skipping seed.", existing.email)
            return

        password_hash = hash_password(settings.admin_password)
        admin = repo.create(
            username=settings.admin_username,
            email=settings.admin_email,
            password_hash=password_hash,
        )
        logger.info("Seeded admin account successfully: %s (%s)", admin.username, admin.email)
    finally:
        db.close()


if __name__ == "__main__":
    seed_admin()
