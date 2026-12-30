import math
from typing import Optional

from sqlalchemy.orm import Session

from app.core.exceptions import (
    ConflictException,
    NotFoundException,
    ValidationException,
)
from app.core.security import sanitize_html, strip_html_to_text
from app.models.admin_model import Admin
from app.models.blog_model import Blog
from app.repositories.blog_repository import BlogRepository
from app.schemas.blog_schema import (
    ALLOWED_SORT_FIELDS,
    ALLOWED_SORT_ORDERS,
    BlogCreateRequest,
    BlogResponse,
    BlogUpdateRequest,
    PaginatedBlogResponse,
)


class BlogService:
    """Business logic for blog CRUD, sanitization, pagination, filtering, and sorting."""

    def __init__(self, db: Session) -> None:
        self.db = db
        self.blog_repo = BlogRepository(db)

    def list_blogs(
        self,
        page: int = 1,
        limit: int = 10,
        search: Optional[str] = None,
        category: Optional[str] = None,
        sort: str = "created_at",
        order: str = "desc",
    ) -> PaginatedBlogResponse:
        if page < 1:
            page = 1
        if limit < 1:
            limit = 10
        if limit > 50:
            limit = 50

        normalized_sort = sort.lower() if sort else "created_at"
        if normalized_sort not in ALLOWED_SORT_FIELDS:
            normalized_sort = "created_at"

        normalized_order = order.lower() if order else "desc"
        if normalized_order not in ALLOWED_SORT_ORDERS:
            normalized_order = "desc"

        items, total = self.blog_repo.list_blogs(
            page=page,
            limit=limit,
            search=search,
            category=category,
            sort=normalized_sort,
            order=normalized_order,
        )
        total_pages = math.ceil(total / limit) if total > 0 else 1

        return PaginatedBlogResponse(
            items=[BlogResponse.model_validate(item) for item in items],
            total=total,
            page=page,
            limit=limit,
            total_pages=total_pages,
        )

    def get_blog_by_id(self, blog_id: str) -> Blog:
        blog = self.blog_repo.get_by_id(blog_id)
        if not blog:
            raise NotFoundException(
                "Sorry, we couldn't find this blog. It may have been removed."
            )
        return blog

    def create_blog(self, payload: BlogCreateRequest, admin: Admin) -> Blog:
        existing = self.blog_repo.get_by_title(payload.title)
        if existing:
            raise ConflictException(
                message="A blog with this title already exists. Please choose another title.",
                errors={
                    "title": "A blog with this title already exists. Please choose another title."
                },
            )

        sanitized_content = sanitize_html(payload.content)
        if not strip_html_to_text(sanitized_content):
            raise ValidationException(
                message="Please check the information you entered.",
                errors={"content": "Please write some content before saving."},
            )

        return self.blog_repo.create(
            title=payload.title,
            description=payload.description,
            content=sanitized_content,
            category=payload.category,
            image_url=payload.image_url,
            created_by=admin.id,
        )

    def update_blog(self, blog_id: str, payload: BlogUpdateRequest) -> Blog:
        blog = self.get_blog_by_id(blog_id)

        existing = self.blog_repo.get_by_title(payload.title, exclude_id=blog_id)
        if existing:
            raise ConflictException(
                message="A blog with this title already exists. Please choose another title.",
                errors={
                    "title": "A blog with this title already exists. Please choose another title."
                },
            )

        sanitized_content = sanitize_html(payload.content)
        if not strip_html_to_text(sanitized_content):
            raise ValidationException(
                message="Please check the information you entered.",
                errors={"content": "Please write some content before saving."},
            )

        return self.blog_repo.update(
            blog=blog,
            title=payload.title,
            description=payload.description,
            content=sanitized_content,
            category=payload.category,
            image_url=payload.image_url,
        )

    def delete_blog(self, blog_id: str) -> None:
        blog = self.get_blog_by_id(blog_id)
        self.blog_repo.delete(blog)
