import logging

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.config.settings import settings
from app.middleware.error_handler import register_exception_handlers
from app.routes import auth_routes, blog_routes

logging.basicConfig(
    level=logging.DEBUG if settings.debug else logging.INFO,
    format="%(asctime)s | %(levelname)s | %(name)s | %(message)s",
)


def create_app() -> FastAPI:
    app = FastAPI(
        title=settings.app_name,
        debug=settings.debug,
        docs_url="/docs" if not settings.is_production else None,
        redoc_url="/redoc" if not settings.is_production else None,
    )

    app.add_middleware(
        CORSMiddleware,
        allow_origins=settings.cors_origin_list,
        allow_credentials=True,
        allow_methods=["GET", "POST", "PUT", "DELETE", "OPTIONS"],
        allow_headers=["Content-Type", "Authorization", settings.csrf_header_name],
    )

    register_exception_handlers(app)

    app.include_router(auth_routes.router, prefix=settings.api_prefix)
    app.include_router(blog_routes.router, prefix=settings.api_prefix)

    @app.get("/health", tags=["Health"])
    def health_check():
        return {"success": True, "message": "Service is healthy.", "data": {"status": "ok"}}

    return app


app = create_app()
