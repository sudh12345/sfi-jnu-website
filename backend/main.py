"""FastAPI entry point for the SFI JNU Unit website and backend."""

from __future__ import annotations

import logging
from contextlib import asynccontextmanager
from typing import AsyncIterator

from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse, Response
from fastapi.staticfiles import StaticFiles

from .config import ALLOWED_ORIGINS, BASE_DIR, ENABLE_API_DOCS, UPLOAD_DIR
from .db import ensure_dirs, init_db
from .routes.admin import router as admin_router
from .routes.public import router as public_router
from .seed import seed_database

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s [%(levelname)s] %(name)s: %(message)s",
)


@asynccontextmanager
async def lifespan(_: FastAPI) -> AsyncIterator[None]:
    ensure_dirs()
    init_db()
    seed_database()
    yield


app = FastAPI(
    title="SFI JNU Unit — Backend API",
    description=(
        "REST API and SQLite backend for the Students' Federation of India (SFI) "
        "Jawaharlal Nehru University Unit website."
    ),
    version="1.1.0",
    lifespan=lifespan,
    docs_url="/docs" if ENABLE_API_DOCS else None,
    redoc_url="/redoc" if ENABLE_API_DOCS else None,
    openapi_url="/openapi.json" if ENABLE_API_DOCS else None,
)

if ALLOWED_ORIGINS:
    app.add_middleware(
        CORSMiddleware,
        allow_origins=ALLOWED_ORIGINS,
        allow_credentials=False,
        allow_methods=["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
        allow_headers=["Authorization", "Content-Type"],
    )


@app.middleware("http")
async def security_headers(request: Request, call_next) -> Response:
    response: Response = await call_next(request)
    response.headers["X-Content-Type-Options"] = "nosniff"
    response.headers["X-Frame-Options"] = "DENY"
    response.headers["Referrer-Policy"] = "strict-origin-when-cross-origin"
    response.headers["Permissions-Policy"] = "camera=(), microphone=(), geolocation=()"

    path = request.url.path
    if path.startswith("/api/admin"):
        response.headers["Cache-Control"] = "no-store"
        response.headers["Pragma"] = "no-cache"
    elif path.startswith("/uploads/"):
        response.headers["Content-Security-Policy"] = "default-src 'none'; img-src 'self'; sandbox"

    proto = request.headers.get("x-forwarded-proto", request.url.scheme).split(",", 1)[0].strip().lower()
    if proto == "https":
        response.headers["Strict-Transport-Security"] = "max-age=31536000; includeSubDomains"
    return response


# Register API routers
app.include_router(public_router)
app.include_router(admin_router)

# Mount only safe static asset directories (never expose backend/ or SQLite DB)
ensure_dirs()
app.mount("/assets", StaticFiles(directory=str(BASE_DIR / "assets")), name="assets")
app.mount("/uploads", StaticFiles(directory=str(UPLOAD_DIR)), name="uploads")


# Explicit static frontend routes
@app.get("/", include_in_schema=False)
def serve_index() -> FileResponse:
    return FileResponse(BASE_DIR / "index.html")


@app.get("/index.html", include_in_schema=False)
def serve_index_html() -> FileResponse:
    return FileResponse(BASE_DIR / "index.html")


@app.get("/styles.css", include_in_schema=False)
def serve_styles() -> FileResponse:
    return FileResponse(BASE_DIR / "styles.css", media_type="text/css")


@app.get("/app.js", include_in_schema=False)
def serve_app_js() -> FileResponse:
    return FileResponse(BASE_DIR / "app.js", media_type="application/javascript")


@app.get("/admin", include_in_schema=False)
@app.get("/admin/", include_in_schema=False)
@app.get("/admin.html", include_in_schema=False)
def serve_admin() -> FileResponse:
    return FileResponse(BASE_DIR / "admin.html")


@app.get("/admin.css", include_in_schema=False)
def serve_admin_css() -> FileResponse:
    return FileResponse(BASE_DIR / "admin.css", media_type="text/css")


@app.get("/admin.js", include_in_schema=False)
def serve_admin_js() -> FileResponse:
    return FileResponse(BASE_DIR / "admin.js", media_type="application/javascript")


@app.get("/privacy.html", include_in_schema=False)
def serve_privacy() -> FileResponse:
    return FileResponse(BASE_DIR / "privacy.html")


@app.get("/robots.txt", include_in_schema=False)
def serve_robots() -> FileResponse:
    return FileResponse(BASE_DIR / "robots.txt", media_type="text/plain")


@app.get("/sitemap.xml", include_in_schema=False)
def serve_sitemap() -> FileResponse:
    return FileResponse(BASE_DIR / "sitemap.xml", media_type="application/xml")
