from fastapi import APIRouter, Depends, Request
from sqlalchemy.orm import Session

from app.config.database import get_db
from app.controllers.auth_controller import AuthController
from app.core.dependencies import get_current_admin, verify_csrf
from app.models.admin_model import Admin
from app.schemas.auth_schema import LoginRequest

router = APIRouter(prefix="/auth", tags=["Authentication"])


@router.post("/login")
def login(payload: LoginRequest, db: Session = Depends(get_db)):
    controller = AuthController(db)
    return controller.login(payload)


@router.post("/refresh")
def refresh(request: Request, db: Session = Depends(get_db)):
    controller = AuthController(db)
    return controller.refresh(request)


@router.post("/logout", dependencies=[Depends(verify_csrf)])
def logout(request: Request, db: Session = Depends(get_db)):
    controller = AuthController(db)
    return controller.logout(request)


@router.get("/me")
def me(current_admin: Admin = Depends(get_current_admin), db: Session = Depends(get_db)):
    controller = AuthController(db)
    return controller.me(current_admin)
