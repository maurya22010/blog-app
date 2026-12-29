from datetime import datetime
from typing import List, Optional
from urllib.parse import urlparse

from pydantic import BaseModel, ConfigDict, field_validator

from app.core.security import strip_html_to_text

ALLOWED_CATEGORIES = {
    "Technology",
    "Design",
    "Business",
    "Lifestyle",
    "Tutorials",
    "News",
    "Productivity",
    "Other",
}

ALLOWED_SORT_FIELDS = {"created_at", "updated_at", "title"}
ALLOWED_SORT_ORDERS = {"asc", "desc"}


def _validate_image_url(value: Optional[str]) -> Optional[str]:
    if value is None:
        return None
    cleaned = value.strip()
    if not cleaned:
        return None
    if len(cleaned) > 500:
        raise ValueError("The image URL cannot exceed 500 characters.")
    parsed = urlparse(cleaned)
    if parsed.scheme not in {"http", "https"} or not parsed.netloc:
        raise ValueError("Please enter a valid image URL starting with http:// or https://.")
    return cleaned


class BlogBase(BaseModel):
    title: str
    description: str
    content: str
    category: str
    image_url: Optional[str] = None

    @field_validator("title")
    @classmethod
    def validate_title(cls, value: str) -> str:
        cleaned = value.strip()
        if not cleaned:
            raise ValueError("Please enter a title for your blog.")
        if len(cleaned) < 5:
            raise ValueError("Your title must contain at least 5 characters.")
        if len(cleaned) > 150:
            raise ValueError("Your title cannot exceed 150 characters.")
        return cleaned

    @field_validator("description")
    @classmethod
    def validate_description(cls, value: str) -> str:
        cleaned = value.strip()
        if not cleaned:
            raise ValueError("Please add a short description.")
        if len(cleaned) > 300:
            raise ValueError("Your description cannot exceed 300 characters.")
        return cleaned

    @field_validator("content")
    @classmethod
    def validate_content(cls, value: str) -> str:
        if not value or not strip_html_to_text(value):
            raise ValueError("Please write some content before saving.")
        return value

    @field_validator("category")
    @classmethod
    def validate_category(cls, value: str) -> str:
        cleaned = value.strip()
        if not cleaned:
            raise ValueError("Please choose a category.")
        # Match case-insensitively to keep user experience forgiving
        canonical = next(
            (cat for cat in ALLOWED_CATEGORIES if cat.lower() == cleaned.lower()),
            None,
        )
        if canonical is None:
            raise ValueError("Please choose a valid category from the list.")
        return canonical

    @field_validator("image_url")
    @classmethod
    def validate_image_url(cls, value: Optional[str]) -> Optional[str]:
        return _validate_image_url(value)


class BlogCreateRequest(BlogBase):
    """Schema for creating a new blog post."""


class BlogUpdateRequest(BlogBase):
    """Schema for updating an existing blog post."""


class BlogAuthorSummary(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    username: str


class BlogResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    title: str
    description: str
    content: str
    category: str
    image_url: Optional[str] = None
    created_by: int
    created_at: datetime
    updated_at: datetime
    author: Optional[BlogAuthorSummary] = None


class PaginatedBlogResponse(BaseModel):
    items: List[BlogResponse]
    total: int
    page: int
    limit: int
    total_pages: int
