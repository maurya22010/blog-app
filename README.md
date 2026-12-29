# Full-Stack Blog Management Application

A production-quality Blog Management Application built with **React + TypeScript** (Vite, Zustand, React Hook Form, Zod, Axios, TipTap, Tailwind CSS) on the frontend and **Python FastAPI** (SQLAlchemy, PostgreSQL, Alembic, JWT HttpOnly cookies, bcrypt, bleach) on the backend.

## Architecture

### Backend (`backend/`)
MVC-inspired layered architecture:
- **`app/config/`** — Pydantic Settings environment configuration and SQLAlchemy engine/session setup.
- **`app/models/`** — SQLAlchemy ORM models (`Admin`, `Blog`, `RefreshSession`).
- **`app/schemas/`** — Pydantic request/response schemas with user-friendly validation.
- **`app/repositories/`** — Data access layer isolating all SQLAlchemy queries.
- **`app/services/`** — Business logic (auth flow, refresh rotation, HTML sanitization, pagination/sorting).
- **`app/controllers/`** — Translates between HTTP layer and services, setting HttpOnly cookies and formatting responses.
- **`app/routes/`** — Thin FastAPI router definitions with auth & CSRF dependencies.
- **`app/core/`** — bcrypt password hashing, HTML sanitization, JWT encode/decode, cookie helpers, auth/CSRF dependencies, and custom exceptions.
- **`app/middleware/`** — Centralized exception handling returning consistent JSON payloads.
- **`app/seed/`** — CLI script to seed the single admin account from environment variables.

### Frontend (`frontend/`)
Feature-based modular architecture:
- **`src/app/`** — App bootstrap, providers, and React Router configuration.
- **`src/components/`** — Reusable UI (`common/`), form controls (`forms/`), and responsive sidebar/header (`layout/`).
- **`src/features/auth/`** — Zustand auth store (no JWT storage!), Zod login schema, auth API service, `ProtectedRoute`, and `LoginPage`.
- **`src/features/blogs/`** — TipTap rich-text editor, reusable `BlogForm`, Zod blog schema, blog API service, Dashboard, List, Detail, Create, Edit, and NotFound pages.
- **`src/services/`** — Axios client with `withCredentials`, CSRF header injection, single-flight automatic refresh interceptor, and centralized error normalizer.

## Security Highlights
- **HttpOnly JWT Cookies**: Access token (1h) and refresh token (24h) stored exclusively in HttpOnly cookies — never in `localStorage`, `sessionStorage`, Zustand, or React state.
- **Refresh Token Rotation & Revocation**: Refresh tokens are stored hashed (SHA-256) in `refresh_sessions`, rotated on every refresh, and reuse of a revoked token revokes all active sessions.
- **CSRF Protection**: Double-submit cookie pattern (`csrf_token` cookie paired with `X-CSRF-Token` header) enforced on all state-changing endpoints.
- **XSS Protection**: Rich-text HTML from TipTap is sanitized on the backend (`bleach`) and again before rendering (`DOMPurify`).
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
# On Python < 3.15 psycopg2-binary is installed automatically.
# Update .env with your PostgreSQL credentials and strong JWT secrets:
copy .env.example .env  # or cp .env.example .env
```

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
Open `http://localhost:5173`.

## Running Tests

### Backend
```bash
cd backend
pytest -v
```

### Frontend
```bash
cd frontend
npm test
npm run build
```

## API Endpoints

### Auth
| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/api/auth/login` | Sign in with email & password, sets HttpOnly cookies |
| `POST` | `/api/auth/refresh` | Rotate refresh token and issue new cookies |
| `POST` | `/api/auth/logout` | Revoke refresh session and clear cookies (CSRF protected) |
| `GET` | `/api/auth/me` | Restore current admin profile from HttpOnly cookie |

### Blogs
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| `GET` | `/api/blogs` | Public | Paginated list (`page`, `limit`, `search`, `category`, `sort`, `order`) |
| `GET` | `/api/blogs/{id}` | Public | Retrieve single blog |
| `POST` | `/api/blogs` | Admin + CSRF | Create blog |
| `PUT` | `/api/blogs/{id}` | Admin + CSRF | Update blog |
| `DELETE` | `/api/blogs/{id}` | Admin + CSRF | Delete blog |
