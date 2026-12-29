from fastapi import Request, status
from fastapi.responses import JSONResponse
from sqlalchemy.orm import Session

from app.config.settings import settings
from app.core.jwt_handler import clear_auth_cookies, set_auth_cookies
from app.models.admin_model import Admin
from app.schemas.auth_schema import AdminResponse, LoginRequest
from app.services.auth_service import AuthService
from app.utils.response import success_response


class AuthController:
    """Controller bridging HTTP auth requests and the AuthService."""

    def __init__(self, db: Session) -> None:
        self.service = AuthService(db)

    def login(self, payload: LoginRequest) -> JSONResponse:
        admin, access_token, refresh_token, csrf_token = (
            self.service.authenticate_admin(payload.email, payload.password)
        )
        admin_data = AdminResponse.model_validate(admin).model_dump(mode="json")
        response = success_response(
            message="You have signed in successfully.",
            data={"admin": admin_data},
            status_code=status.HTTP_200_OK,
        )
        set_auth_cookies(response, access_token, refresh_token, csrf_token)
        return response

    def refresh(self, request: Request) -> JSONResponse:
        refresh_token = request.cookies.get(settings.refresh_cookie_name)
        admin, access_token, new_refresh_token, csrf_token = (
            self.service.refresh_tokens(refresh_token)
        )
        admin_data = AdminResponse.model_validate(admin).model_dump(mode="json")
        response = success_response(
            message="Your session has been refreshed.",
            data={"admin": admin_data},
            status_code=status.HTTP_200_OK,
        )
        set_auth_cookies(response, access_token, new_refresh_token, csrf_token)
        return response

    def logout(self, request: Request) -> JSONResponse:
        refresh_token = request.cookies.get(settings.refresh_cookie_name)
        self.service.logout(refresh_token)
        response = success_response(
            message="You have been signed out.",
            data=None,
            status_code=status.HTTP_200_OK,
        )
        clear_auth_cookies(response)
        return response

    def me(self, admin: Admin) -> JSONResponse:
        admin_data = AdminResponse.model_validate(admin).model_dump(mode="json")
        return success_response(
            message="Your profile has been loaded.",
            data={"admin": admin_data},
            status_code=status.HTTP_200_OK,
        )
