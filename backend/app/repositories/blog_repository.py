from typing import List, Optional, Tuple

from sqlalchemy import asc, desc, func, select
from sqlalchemy.orm import Session, joinedload

from app.models.blog_model import Blog


class BlogRepository:
    """Data access layer for Blog records."""

    def __init__(self, db: Session) -> None:
        self.db = db

    def get_by_id(self, blog_id: str) -> Optional[Blog]:
        stmt = select(Blog).options(joinedload(Blog.author)).where(Blog.id == blog_id)
        return self.db.scalar(stmt)

    def exists_by_title(self, title: str, exclude_id: Optional[str] = None) -> bool:
        stmt = select(Blog.id).where(func.lower(Blog.title) == title.strip().lower()).limit(1)
        if exclude_id is not None:
            stmt = stmt.where(Blog.id != exclude_id)
        return self.db.scalar(stmt) is not None

    def get_by_title(self, title: str, exclude_id: Optional[str] = None) -> Optional[Blog]:
        stmt = select(Blog).where(func.lower(Blog.title) == title.strip().lower())
        if exclude_id is not None:
            stmt = stmt.where(Blog.id != exclude_id)
        return self.db.scalar(stmt)

    def list_blogs(
        self,
        page: int = 1,
        limit: int = 10,
        search: Optional[str] = None,
        category: Optional[str] = None,
        sort: str = "created_at",
        order: str = "desc",
    ) -> Tuple[List[Blog], int]:
        sort_column_map = {
            "created_at": Blog.created_at,
            "updated_at": Blog.updated_at,
            "title": Blog.title,
        }
        sort_column = sort_column_map.get(sort, Blog.created_at)
        order_fn = asc if order == "asc" else desc

        filters = []
        if search and search.strip():
            pattern = f"%{search.strip()}%"
            filters.append(Blog.title.ilike(pattern))
        if category and category.strip() and category.strip().lower() != "all":
            filters.append(func.lower(Blog.category) == category.strip().lower())

        count_stmt = select(func.count(Blog.id))
        if filters:
            count_stmt = count_stmt.where(*filters)
        total = self.db.scalar(count_stmt) or 0
        if total == 0:
            return [], 0

        stmt = (
            select(Blog)
            .options(joinedload(Blog.author))
            .order_by(order_fn(sort_column), desc(Blog.id))
            .offset((page - 1) * limit)
            .limit(limit)
        )
        if filters:
            stmt = stmt.where(*filters)

        items = list(self.db.scalars(stmt).all())
        return items, total

    def create(
        self,
        title: str,
        description: str,
        content: str,
        category: str,
        image_url: Optional[str],
        created_by: str,
    ) -> Blog:
        blog = Blog(
            title=title,
            description=description,
            content=content,
            category=category,
            image_url=image_url,
            created_by=created_by,
        )
        self.db.add(blog)
        self.db.commit()
        return self.get_by_id(blog.id) or blog

    def update(
        self,
        blog: Blog,
        title: str,
        description: str,
        content: str,
        category: str,
        image_url: Optional[str],
    ) -> Blog:
        blog.title = title
        blog.description = description
        blog.content = content
        blog.category = category
        blog.image_url = image_url
        self.db.commit()
        return self.get_by_id(blog.id) or blog

    def delete(self, blog: Blog) -> None:
        self.db.delete(blog)
        self.db.commit()
