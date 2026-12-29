from datetime import datetime, timedelta, timezone
from typing import Any, Dict, Tuple
from uuid import uuid4

from fastapi import Response
from jose import ExpiredSignatureError, JWTError, jwt

from app.config.settings import settings
from app.core.exceptions import UnauthorizedException


ACCESS_TOKEN_TYPE = "access"
REFRESH_TOKEN_TYPE = "refresh"


def create_access_token(admin_id: int, email: str) -> Tuple[str, datetime]:
    """Create a signed JWT access token valid for the configured minutes."""
    expires_at = datetime.now(timezone.utc) + timedelta(
        minutes=settings.access_token_expire_minutes
    )
    payload: Dict[str, Any] = {
        "sub": str(admin_id),
        "email": email,
        "type": ACCESS_TOKEN_TYPE,
        "jti": str(uuid4()),
        "exp": expires_at,
        "iat": datetime.now(timezone.utc),
    }
    token = jwt.encode(payload, settings.jwt_secret_key, algorithm=settings.jwt_algorithm)
    return token, expires_at


def create_refresh_token(admin_id: int) -> Tuple[str, datetime]:
    """Create a signed JWT refresh token valid for the configured hours."""
    expires_at = datetime.now(timezone.utc) + timedelta(
        hours=settings.refresh_token_expire_hours
    )
    payload: Dict[str, Any] = {
        "sub": str(admin_id),
        "type": REFRESH_TOKEN_TYPE,
        "jti": str(uuid4()),
        "exp": expires_at,
        "iat": datetime.now(timezone.utc),
    }
    token = jwt.encode(
        payload,
        settings.jwt_refresh_secret_key,
        algorithm=settings.jwt_algorithm,
    )
    return token, expires_at


def decode_access_token(token: str) -> Dict[str, Any]:
    """Decode and validate an access token."""
    try:
        payload = jwt.decode(
            token,
            settings.jwt_secret_key,
            algorithms=[settings.jwt_algorithm],
        )
    except ExpiredSignatureError as exc:
        raise UnauthorizedException("Your session has expired. Please sign in again.") from exc
    except JWTError as exc:
        raise UnauthorizedException("Please sign in to continue.") from exc

    if payload.get("type") != ACCESS_TOKEN_TYPE or not payload.get("sub"):
        raise UnauthorizedException("Please sign in to continue.")
    return payload


def decode_refresh_token(token: str) -> Dict[str, Any]:
    """Decode and validate a refresh token."""
    try:
        payload = jwt.decode(
            token,
            settings.jwt_refresh_secret_key,
            algorithms=[settings.jwt_algorithm],
        )
    except ExpiredSignatureError as exc:
        raise UnauthorizedException("Your session has expired. Please sign in again.") from exc
    except JWTError as exc:
        raise UnauthorizedException("Your session has expired. Please sign in again.") from exc

    if payload.get("type") != REFRESH_TOKEN_TYPE or not payload.get("sub"):
        raise UnauthorizedException("Your session has expired. Please sign in again.")
    return payload


def set_auth_cookies(
    response: Response,
    access_token: str,
    refresh_token: str,
    csrf_token: str,
) -> None:
    """Attach HttpOnly JWT cookies and a readable CSRF cookie to the response."""
    secure = settings.effective_cookie_secure
    samesite = settings.cookie_samesite
    domain = settings.cookie_domain or None

    response.set_cookie(
        key=settings.access_cookie_name,
        value=access_token,
        httponly=True,
        secure=secure,
        samesite=samesite,
        max_age=settings.access_token_expire_minutes * 60,
        path="/",
        domain=domain,
    )
    response.set_cookie(
        key=settings.refresh_cookie_name,
        value=refresh_token,
        httponly=True,
        secure=secure,
        samesite=samesite,
        max_age=settings.refresh_token_expire_hours * 3600,
        path=f"{settings.api_prefix}/auth",
        domain=domain,
    )
    response.set_cookie(
        key=settings.csrf_cookie_name,
        value=csrf_token,
        httponly=False,
        secure=secure,
        samesite=samesite,
        max_age=settings.refresh_token_expire_hours * 3600,
        path="/",
        domain=domain,
    )


def clear_auth_cookies(response: Response) -> None:
    """Clear authentication and CSRF cookies from the client browser."""
    secure = settings.effective_cookie_secure
    samesite = settings.cookie_samesite
    domain = settings.cookie_domain or None

    response.delete_cookie(
        key=settings.access_cookie_name,
        path="/",
        domain=domain,
        secure=secure,
        samesite=samesite,
    )
    response.delete_cookie(
        key=settings.refresh_cookie_name,
        path=f"{settings.api_prefix}/auth",
        domain=domain,
        secure=secure,
        samesite=samesite,
    )
    response.delete_cookie(
        key=settings.csrf_cookie_name,
        path="/",
        domain=domain,
        secure=secure,
        samesite=samesite,
    )
