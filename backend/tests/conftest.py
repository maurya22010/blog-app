import os

# Use SQLite in-memory database during automated tests before importing app modules.
os.environ["DATABASE_URL"] = "sqlite:///:memory:"

import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import StaticPool

from app.config.database import Base, get_db
from app.config.settings import settings
from app.core.security import hash_password
from app.main import app
from app.models.admin_model import Admin

TEST_DATABASE_URL = "sqlite:///:memory:"

test_engine = create_engine(
    TEST_DATABASE_URL,
    connect_args={"check_same_thread": False},
    poolclass=StaticPool,
)
TestingSessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=test_engine)

TEST_ADMIN_EMAIL = "admin@test.com"
TEST_ADMIN_PASSWORD = "StrongTestPassword123!"
TEST_ADMIN_USERNAME = "testadmin"


@pytest.fixture()
def db_session():
    Base.metadata.create_all(bind=test_engine)
    session = TestingSessionLocal()
    try:
        admin = Admin(
            username=TEST_ADMIN_USERNAME,
            email=TEST_ADMIN_EMAIL,
            password_hash=hash_password(TEST_ADMIN_PASSWORD),
            is_active=True,
        )
        session.add(admin)
        session.commit()
        session.refresh(admin)
        yield session
    finally:
        session.close()
        Base.metadata.drop_all(bind=test_engine)


@pytest.fixture()
def client(db_session):
    def override_get_db():
        try:
            yield db_session
        finally:
            pass

    app.dependency_overrides[get_db] = override_get_db
    with TestClient(app) as test_client:
        yield test_client
    app.dependency_overrides.clear()


@pytest.fixture()
def auth_client(client: TestClient) -> TestClient:
    """Return a TestClient already logged in as the seeded admin with CSRF header helper."""
    res = client.post(
        f"{settings.api_prefix}/auth/login",
        json={"email": TEST_ADMIN_EMAIL, "password": TEST_ADMIN_PASSWORD},
    )
    assert res.status_code == 200
    csrf_token = client.cookies.get(settings.csrf_cookie_name)
    assert csrf_token
    client.headers.update({settings.csrf_header_name: csrf_token})
    return client
