from datetime import datetime, timedelta, timezone

from jose import jwt

from app.config.settings import settings
from app.core.jwt_handler import ACCESS_TOKEN_TYPE, REFRESH_TOKEN_TYPE
from app.models.session_model import RefreshSession
from tests.conftest import TEST_ADMIN_EMAIL, TEST_ADMIN_PASSWORD


def test_login_success(client):
    res = client.post(
        f"{settings.api_prefix}/auth/login",
        json={"email": TEST_ADMIN_EMAIL, "password": TEST_ADMIN_PASSWORD},
    )
    assert res.status_code == 200
    body = res.json()
    assert body["success"] is True
    assert body["data"]["admin"]["email"] == TEST_ADMIN_EMAIL
    assert "password_hash" not in body["data"]["admin"]
    assert settings.access_cookie_name in res.cookies
    assert settings.refresh_cookie_name in res.cookies


def test_login_invalid_credentials(client):
    res = client.post(
        f"{settings.api_prefix}/auth/login",
        json={"email": TEST_ADMIN_EMAIL, "password": "WrongPassword!"},
    )
    assert res.status_code == 401
    body = res.json()
    assert body["success"] is False
    assert "email or password is incorrect" in body["message"].lower()


def test_login_validation_errors(client):
    res = client.post(
        f"{settings.api_prefix}/auth/login",
        json={"email": "not-an-email", "password": ""},
    )
    assert res.status_code == 422
    body = res.json()
    assert body["success"] is False
    assert "email" in body["errors"]
    assert "password" in body["errors"]


def test_me_requires_authentication(client):
    res = client.get(f"{settings.api_prefix}/auth/me")
    assert res.status_code == 401
    assert res.json()["success"] is False


def test_me_authenticated(auth_client):
    res = auth_client.get(f"{settings.api_prefix}/auth/me")
    assert res.status_code == 200
    assert res.json()["data"]["admin"]["email"] == TEST_ADMIN_EMAIL


def test_expired_access_token(client):
    expired_payload = {
        "sub": "11111111-1111-4111-8111-111111111111",
        "email": TEST_ADMIN_EMAIL,
        "type": ACCESS_TOKEN_TYPE,
        "exp": datetime.now(timezone.utc) - timedelta(minutes=5),
    }
    expired_token = jwt.encode(
        expired_payload, settings.jwt_secret_key, algorithm=settings.jwt_algorithm
    )
    client.cookies.set(settings.access_cookie_name, expired_token)
    res = client.get(f"{settings.api_prefix}/auth/me")
    assert res.status_code == 401
    assert "expired" in res.json()["message"].lower()


def test_expired_refresh_token(client):
    expired_payload = {
        "sub": "11111111-1111-4111-8111-111111111111",
        "type": REFRESH_TOKEN_TYPE,
        "exp": datetime.now(timezone.utc) - timedelta(hours=1),
    }
    expired_token = jwt.encode(
        expired_payload,
        settings.jwt_refresh_secret_key,
        algorithm=settings.jwt_algorithm,
    )
    client.cookies.set(
        settings.refresh_cookie_name,
        expired_token,
        path=f"{settings.api_prefix}/auth",
    )
    res = client.post(f"{settings.api_prefix}/auth/refresh")
    assert res.status_code == 401
    assert "expired" in res.json()["message"].lower()


def test_refresh_token_rotation_and_reuse_prevention(client, db_session):
    login_res = client.post(
        f"{settings.api_prefix}/auth/login",
        json={"email": TEST_ADMIN_EMAIL, "password": TEST_ADMIN_PASSWORD},
    )
    assert login_res.status_code == 200
    old_refresh = login_res.cookies.get(settings.refresh_cookie_name)
    assert old_refresh

    refresh_res = client.post(f"{settings.api_prefix}/auth/refresh")
    assert refresh_res.status_code == 200
    new_refresh = refresh_res.cookies.get(settings.refresh_cookie_name)
    assert new_refresh
    assert new_refresh != old_refresh

    # Verify old session is revoked in DB
    sessions = db_session.query(RefreshSession).all()
    assert len(sessions) == 2
    revoked_count = sum(1 for s in sessions if s.revoked_at is not None)
    assert revoked_count == 1

    # Reusing the revoked old refresh token must fail
    client.cookies.clear()
    client.cookies.set(
        settings.refresh_cookie_name,
        old_refresh,
        path=f"{settings.api_prefix}/auth",
    )
    reuse_res = client.post(f"{settings.api_prefix}/auth/refresh")
    assert reuse_res.status_code == 401


def test_logout_revokes_session(auth_client):
    res = auth_client.post(f"{settings.api_prefix}/auth/logout")
    assert res.status_code == 200
    assert res.json()["success"] is True

    # Confirm both access_token and refresh_token cookies are explicitly cleared
    set_cookie_headers = res.headers.get_list("set-cookie")
    assert any(
        f"{settings.access_cookie_name}=" in h and "max-age=0" in h.lower()
        for h in set_cookie_headers
    )
    assert any(
        f"{settings.refresh_cookie_name}=" in h
        and "max-age=0" in h.lower()
        and f"path={settings.api_prefix}/auth" in h.lower()
        for h in set_cookie_headers
    )

    me_res = auth_client.get(f"{settings.api_prefix}/auth/me")
    assert me_res.status_code == 401

    # Refresh must also fail after logout
    refresh_res = auth_client.post(f"{settings.api_prefix}/auth/refresh")
    assert refresh_res.status_code == 401
