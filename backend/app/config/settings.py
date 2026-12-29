from functools import lru_cache
from typing import List, Optional

from pydantic import field_validator
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    """Application settings loaded from environment variables."""

    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        case_sensitive=False,
        extra="ignore",
    )

    # Application
    app_name: str = "Blog Management API"
    app_env: str = "development"
    debug: bool = False
    api_prefix: str = "/api"

    # Database
    database_url: str = "postgresql+psycopg2://postgres:postgres@localhost:5432/blog_management"

    # JWT
    jwt_secret_key: str = "dev-only-change-me-access-secret-key-min-32-chars"
    jwt_refresh_secret_key: str = "dev-only-change-me-refresh-secret-key-min-32-chars"
    jwt_algorithm: str = "HS256"
    access_token_expire_minutes: int = 60
    refresh_token_expire_hours: int = 24

    # Cookies & CSRF
    cookie_secure: bool = False
    cookie_samesite: str = "lax"
    cookie_domain: Optional[str] = None
    access_cookie_name: str = "access_token"
    refresh_cookie_name: str = "refresh_token"
    csrf_cookie_name: str = "csrf_token"
    csrf_header_name: str = "X-CSRF-Token"

    # CORS
    cors_origins: str = "http://localhost:5173,http://127.0.0.1:5173"

    # Seed Admin
    admin_username: str = "admin"
    admin_email: str = "admin@example.com"
    admin_password: str = ""

    @field_validator("cookie_samesite")
    @classmethod
    def validate_samesite(cls, value: str) -> str:
        normalized = value.lower()
        if normalized not in {"lax", "strict", "none"}:
            raise ValueError("COOKIE_SAMESITE must be one of: lax, strict, none")
        return normalized

    @property
    def cors_origin_list(self) -> List[str]:
        return [origin.strip() for origin in self.cors_origins.split(",") if origin.strip()]

    @property
    def is_production(self) -> bool:
        return self.app_env.lower() == "production"

    @property
    def effective_cookie_secure(self) -> bool:
        return True if self.is_production else self.cookie_secure


@lru_cache
def get_settings() -> Settings:
    return Settings()


settings = get_settings()
