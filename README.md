# Full-Stack Blog Management Application (BlogStudio)

A production-quality Blog Management Application built with **React + TypeScript** (Vite, Zustand, React Hook Form, Zod, Axios, TipTap, Tailwind CSS) on the frontend and **Python FastAPI** (SQLAlchemy, PostgreSQL / SQLite, Alembic, JWT HttpOnly cookies, bcrypt, bleach) on the backend.

## Architecture

### Backend (`backend/`)
MVC-inspired layered architecture:
- **`app/config/`** — Pydantic Settings environment configuration and SQLAlchemy engine/session setup.
- **`app/models/`** — SQLAlchemy ORM models (`Admin`, `Blog`, `RefreshSession`) using **UUIDv4 string IDs** (`String(36)`).
- **`app/schemas/`** — Pydantic request/response schemas with user-friendly validation.
- **`app/repositories/`** — Data access layer isolating all SQLAlchemy queries.
- **`app/services/`** — Business logic (auth flow, refresh rotation, HTML sanitization, pagination/sorting).
- **`app/controllers/`** — Translates between HTTP layer and services, setting/clearing HttpOnly cookies and formatting responses.
- **`app/routes/`** — Thin FastAPI router definitions with admin auth dependencies.
- **`app/core/`** — bcrypt password hashing, HTML sanitization, JWT encode/decode, cookie helpers, auth dependencies, and custom exceptions.
- **`app/middleware/`** — Centralized exception handling returning consistent JSON payloads.
- **`app/seed/`** — CLI script to seed the single admin account from environment variables.

### Frontend (`frontend/`)
Feature-based modular architecture:
- **`src/app/`** — App bootstrap, providers, and React Router configuration separating public and admin routes.
- **`src/components/`** — Reusable UI (`common/`), styled form controls (`forms/`), `PublicLayout`, and admin `AppLayout`.
- **`src/features/auth/`** — Zustand auth store (no JWT storage), Zod login schema, auth API service, `ProtectedRoute`, and admin `LoginPage`.
- **`src/features/blogs/`** — TipTap rich-text editor (with max height scroll), 2-column `BlogForm` with required 16:9 cover image upload, Zod blog schema, blog API service, public pages (`PublicBlogListPage`, `PublicBlogDetailPage`), and admin pages (`DashboardPage`, `BlogListPage`, `BlogDetailPage`, `CreateBlogPage`, `EditBlogPage`, `NotFoundPage`).
- **`src/services/`** — Axios client with `withCredentials`, single-flight automatic refresh interceptor, and centralized error normalizer.

## Frontend Routes

### Public Routes (no login required)
| Path | Page | Description |
|------|------|-------------|
| `/` | Redirect | Redirects to `/blog` |
| `/blog` | Articles Listing | Public card grid with cover images, search, category filter, sort, and pagination |
| `/blog-detail/:id` | Article Detail | Cover image, metadata, and DOMPurify-sanitized rich-text content |

### Admin Routes (private URL, protected by auth)
> No admin links or `/login` redirects are exposed on the public site.

| Path | Page | Description |
|------|------|-------------|
| `/admin/login` | Admin Sign In | Email/password login with show/hide password and validation |
| `/admin/dashboard` | Overview | Published article count, quick actions, and recent articles |
| `/admin/blogs` | Articles | Search, filter, sort, paginate, view, edit, and delete articles |
| `/admin/blogs/new` | New Article | Full-width 2-column editor with TipTap and required cover image upload |
| `/admin/blogs/:id` | Article Preview | Admin detail view with Edit/Delete actions |
| `/admin/blogs/:id/edit` | Edit Article | Update article details, content, or replace cover image |

## Security Highlights
- **HttpOnly JWT Cookies**: Only `access_token` (1h) and `refresh_token` (24h) are issued, both configured with `HttpOnly` (`COOKIE_HTTPONLY=true`), `SameSite=Lax`, and automatic `Secure=True` in production (`APP_ENV=production`). Never stored in `localStorage`, `sessionStorage`, Zustand, or React state.
- **Refresh Token Rotation & Revocation**: Refresh tokens are stored hashed (SHA-256) in `refresh_sessions`, rotated on every refresh, and reuse of a revoked token revokes all active sessions.
- **Clean Logout**: `POST /api/auth/logout` revokes the refresh session and clears both `access_token` and `refresh_token` cookies with `Max-Age=0` and matching cookie attributes.
- **UUIDv4 IDs**: All primary and foreign keys use UUIDv4 strings (`String(36)`).
- **XSS Protection**: Rich-text HTML from TipTap is sanitized on the backend (`bleach`) and again before rendering (`DOMPurify`).
- **Image Upload Validation**: Authenticated admin-only uploads (`POST /api/blogs/upload-image`) validate MIME type (`JPG`, `PNG`, `WebP`, `GIF`), enforce a 5 MB max size, and save files under UUID filenames in `backend/uploads/`.
- **Passwords**: Hashed with `bcrypt`.

## Getting Started

### 1. PostgreSQL Setup
Create a database in PostgreSQL:
```sql
CREATE DATABASE blog_management;
```

### 2. Backend Setup
```bash
cd backend
python -m venv .venv
# Windows:
.venv\Scripts\activate
# macOS/Linux:
source .venv/bin/activate

pip install -r requirements.txt
# On Python 3.15+, install psycopg[binary] for PostgreSQL:
pip install "psycopg[binary]"

copy .env.example .env  # or cp .env.example .env
```

Update `backend/.env`:
- `DATABASE_URL` — `postgresql+psycopg://postgres:YOUR_PASSWORD@127.0.0.1:5432/blog_management` (or `sqlite:///./blog_management.db` for quick local testing)
- `JWT_SECRET_KEY` and `JWT_REFRESH_SECRET_KEY` — distinct strong random strings
- `COOKIE_HTTPONLY=true`
- `ADMIN_USERNAME`, `ADMIN_EMAIL`, and `ADMIN_PASSWORD`

Run migrations and seed the single admin account:
```bash
alembic upgrade head
python -m app.seed.create_admin
```

Start the FastAPI server:
```bash
uvicorn app.main:app --reload --port 8000
```

API docs (development only): `http://localhost:8000/docs`

### 3. Frontend Setup
```bash
cd frontend
npm install
copy .env.example .env  # or cp .env.example .env
npm run dev
```
Open:
- Public blog: `http://localhost:5173/blog`
- Admin sign in: `http://localhost:5173/admin/login`

## Running Tests

### Backend (19 tests)
```bash
cd backend
pytest -v
```

### Frontend (12 tests)
```bash
cd frontend
npm test
npm run build
```

## API Endpoints

### Auth
| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/api/auth/login` | Sign in with email & password, sets HttpOnly `access_token` & `refresh_token` cookies |
| `POST` | `/api/auth/refresh` | Rotate refresh token and issue new HttpOnly cookies |
| `POST` | `/api/auth/logout` | Revoke refresh session and clear both HttpOnly cookies |
| `GET` | `/api/auth/me` | Restore current admin profile from HttpOnly cookie |

### Blogs
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| `GET` | `/api/blogs` | Public | Paginated list (`page`, `limit`, `search`, `category`, `sort`, `order`) |
| `GET` | `/api/blogs/{id}` | Public | Retrieve single article by UUID |
| `POST` | `/api/blogs` | Admin | Create article (cover image required) |
| `PUT` | `/api/blogs/{id}` | Admin | Update article by UUID |
| `DELETE` | `/api/blogs/{id}` | Admin | Delete article by UUID |
| `POST` | `/api/blogs/upload-image` | Admin | Upload cover image (`JPG`/`PNG`/`WebP`/`GIF`, max 5 MB), served from `/uploads` |
