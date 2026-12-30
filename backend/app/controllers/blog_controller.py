from typing import Optional

from fastapi import status
from fastapi.responses import JSONResponse
from sqlalchemy.orm import Session

from app.models.admin_model import Admin
from app.schemas.blog_schema import (
    BlogCreateRequest,
    BlogResponse,
    BlogUpdateRequest,
)
from app.services.blog_service import BlogService
from app.utils.response import success_response


class BlogController:
    """Controller bridging HTTP blog requests and the BlogService."""

    def __init__(self, db: Session) -> None:
        self.service = BlogService(db)

    def list_blogs(
        self,
        page: int,
        limit: int,
        search: Optional[str],
        category: Optional[str],
        sort: str,
        order: str,
    ) -> JSONResponse:
        result = self.service.list_blogs(
            page=page,
            limit=limit,
            search=search,
            category=category,
            sort=sort,
            order=order,
        )
        return success_response(
            message="Blogs loaded successfully.",
            data=result.model_dump(mode="json"),
            status_code=status.HTTP_200_OK,
        )

    def get_blog(self, blog_id: str) -> JSONResponse:
        blog = self.service.get_blog_by_id(blog_id)
        data = BlogResponse.model_validate(blog).model_dump(mode="json")
        return success_response(
            message="Blog loaded successfully.",
            data=data,
            status_code=status.HTTP_200_OK,
        )

    def create_blog(self, payload: BlogCreateRequest, admin: Admin) -> JSONResponse:
        blog = self.service.create_blog(payload, admin)
        data = BlogResponse.model_validate(blog).model_dump(mode="json")
        return success_response(
            message="Your blog has been saved successfully.",
            data=data,
            status_code=status.HTTP_201_CREATED,
        )

    def update_blog(self, blog_id: str, payload: BlogUpdateRequest) -> JSONResponse:
        blog = self.service.update_blog(blog_id, payload)
        data = BlogResponse.model_validate(blog).model_dump(mode="json")
        return success_response(
            message="Your blog has been updated successfully.",
            data=data,
            status_code=status.HTTP_200_OK,
        )

    def delete_blog(self, blog_id: str) -> JSONResponse:
        self.service.delete_blog(blog_id)
        return success_response(
            message="Your blog has been deleted.",
            data=None,
            status_code=status.HTTP_200_OK,
        )
