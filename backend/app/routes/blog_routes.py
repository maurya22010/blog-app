from pathlib import Path
from typing import Optional
from uuid import uuid4

from fastapi import APIRouter, Depends, File, Query, Request, UploadFile, status
from sqlalchemy.orm import Session

from app.config.database import get_db
from app.controllers.blog_controller import BlogController
from app.core.dependencies import get_current_admin
from app.core.exceptions import BadRequestException
from app.models.admin_model import Admin
from app.schemas.blog_schema import BlogCreateRequest, BlogUpdateRequest
from app.utils.response import success_response

router = APIRouter(prefix="/blogs", tags=["Blogs"])

UPLOADS_DIR = Path(__file__).resolve().parent.parent.parent / "uploads"
MAX_IMAGE_SIZE_BYTES = 5 * 1024 * 1024  # 5 MB
ALLOWED_IMAGE_TYPES = {
    "image/jpeg": ".jpg",
    "image/png": ".png",
    "image/webp": ".webp",
    "image/gif": ".gif",
}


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


@router.post("/upload-image")
async def upload_blog_image(
    request: Request,
    file: UploadFile = File(...),
    _current_admin: Admin = Depends(get_current_admin),
):
    content_type = (file.content_type or "").lower()
    extension = ALLOWED_IMAGE_TYPES.get(content_type)
    if not extension:
        raise BadRequestException(
            "Please upload a valid image file (JPG, PNG, WebP, or GIF)."
        )

    contents = await file.read()
    if not contents:
        raise BadRequestException("The selected image file is empty.")
    if len(contents) > MAX_IMAGE_SIZE_BYTES:
        raise BadRequestException("Your image must be 5 MB or smaller.")

    UPLOADS_DIR.mkdir(parents=True, exist_ok=True)
    filename = f"{uuid4().hex}{extension}"
    destination = UPLOADS_DIR / filename
    destination.write_bytes(contents)

    base_url = str(request.base_url).rstrip("/")
    image_url = f"{base_url}/uploads/{filename}"
    return success_response(
        message="Image uploaded successfully.",
        data={"image_url": image_url},
        status_code=status.HTTP_201_CREATED,
    )


@router.get("/{blog_id}")
def get_blog(blog_id: str, db: Session = Depends(get_db)):
    controller = BlogController(db)
    return controller.get_blog(blog_id)


@router.post("")
def create_blog(
    payload: BlogCreateRequest,
    current_admin: Admin = Depends(get_current_admin),
    db: Session = Depends(get_db),
):
    controller = BlogController(db)
    return controller.create_blog(payload, current_admin)


@router.put("/{blog_id}")
def update_blog(
    blog_id: str,
    payload: BlogUpdateRequest,
    _current_admin: Admin = Depends(get_current_admin),
    db: Session = Depends(get_db),
):
    controller = BlogController(db)
    return controller.update_blog(blog_id, payload)


@router.delete("/{blog_id}")
def delete_blog(
    blog_id: str,
    _current_admin: Admin = Depends(get_current_admin),
    db: Session = Depends(get_db),
):
    controller = BlogController(db)
    return controller.delete_blog(blog_id)
