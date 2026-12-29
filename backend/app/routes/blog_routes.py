from typing import Optional

from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session

from app.config.database import get_db
from app.controllers.blog_controller import BlogController
from app.core.dependencies import get_current_admin, verify_csrf
from app.models.admin_model import Admin
from app.schemas.blog_schema import BlogCreateRequest, BlogUpdateRequest

router = APIRouter(prefix="/blogs", tags=["Blogs"])


@router.get("")
def list_blogs(
    page: int = Query(default=1, ge=1),
    limit: int = Query(default=10, ge=1, le=50),
    search: Optional[str] = Query(default=None, max_length=150),
    category: Optional[str] = Query(default=None, max_length=60),
    sort: str = Query(default="created_at"),
    order: str = Query(default="desc"),
    db: Session = Depends(get_db),
):
    controller = BlogController(db)
    return controller.list_blogs(
        page=page,
        limit=limit,
        search=search,
        category=category,
        sort=sort,
        order=order,
    )


@router.get("/{blog_id}")
def get_blog(blog_id: int, db: Session = Depends(get_db)):
    controller = BlogController(db)
    return controller.get_blog(blog_id)


@router.post("", dependencies=[Depends(verify_csrf)])
def create_blog(
    payload: BlogCreateRequest,
    current_admin: Admin = Depends(get_current_admin),
    db: Session = Depends(get_db),
):
    controller = BlogController(db)
    return controller.create_blog(payload, current_admin)


@router.put("/{blog_id}", dependencies=[Depends(verify_csrf)])
def update_blog(
    blog_id: int,
    payload: BlogUpdateRequest,
    _current_admin: Admin = Depends(get_current_admin),
    db: Session = Depends(get_db),
):
    controller = BlogController(db)
    return controller.update_blog(blog_id, payload)


@router.delete("/{blog_id}", dependencies=[Depends(verify_csrf)])
def delete_blog(
    blog_id: int,
    _current_admin: Admin = Depends(get_current_admin),
    db: Session = Depends(get_db),
):
    controller = BlogController(db)
    return controller.delete_blog(blog_id)
