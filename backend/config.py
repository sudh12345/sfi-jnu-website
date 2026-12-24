"""Environment-driven configuration for the SFI JNU backend."""

from __future__ import annotations

import logging
import os
from pathlib import Path

logger = logging.getLogger("sfi_jnu.config")

BASE_DIR = Path(__file__).resolve().parent.parent
BACKEND_DIR = Path(__file__).resolve().parent
SEED_FILE = BACKEND_DIR / "seed_data.json"
ENV_FILE = BASE_DIR / ".env"


def _load_dotenv_file() -> None:
    """Lightweight .env loader (no external dependency required)."""
    if not ENV_FILE.is_file():
        return
    for raw_line in ENV_FILE.read_text(encoding="utf-8").splitlines():
        line = raw_line.strip()
        if not line or line.startswith("#") or "=" not in line:
            continue
        key, val = line.split("=", 1)
        key = key.strip()
        val = val.strip().strip('"').strip("'")
        if key and key not in os.environ:
            os.environ[key] = val


def _parse_bool(value: str | None, default: bool) -> bool:
    if value is None or value.strip() == "":
        return default
    return value.strip().lower() in {"1", "true", "yes", "on"}


_load_dotenv_file()

APP_ENV = os.getenv("APP_ENV", "development").strip().lower()
IS_PRODUCTION = APP_ENV == "production"

DATA_DIR = Path(os.getenv("SFI_DATA_DIR", str(BACKEND_DIR / "data")))
DB_PATH = Path(os.getenv("SFI_DB_PATH", str(DATA_DIR / "sfi_jnu.db")))
UPLOAD_DIR = Path(os.getenv("SFI_UPLOAD_DIR", str(DATA_DIR / "uploads")))

ADMIN_USERNAME = os.getenv("ADMIN_USERNAME", "admin").strip() or "admin"
ADMIN_PASSWORD = os.getenv("ADMIN_PASSWORD", "")
ADMIN_PASSWORD_MIN_LENGTH = max(12, int(os.getenv("ADMIN_PASSWORD_MIN_LENGTH", "12")))

SESSION_TTL_HOURS = max(1, int(os.getenv("SESSION_TTL_HOURS", "12")))
MAX_UPLOAD_BYTES = max(1024, int(os.getenv("MAX_UPLOAD_BYTES", str(5 * 1024 * 1024))))
ALLOWED_IMAGE_EXTENSIONS = {".jpg", ".jpeg", ".png", ".webp", ".gif"}

LOGIN_RATE_LIMIT_MAX_ATTEMPTS = max(1, int(os.getenv("LOGIN_RATE_LIMIT_MAX_ATTEMPTS", "5")))
LOGIN_RATE_LIMIT_WINDOW_SECONDS = max(60, int(os.getenv("LOGIN_RATE_LIMIT_WINDOW_SECONDS", "900")))
TRUST_PROXY_HEADERS = _parse_bool(os.getenv("TRUST_PROXY_HEADERS"), default=IS_PRODUCTION)

ENABLE_API_DOCS = _parse_bool(os.getenv("ENABLE_API_DOCS"), default=not IS_PRODUCTION)

_DEV_DEFAULT_ORIGINS = (
    "http://localhost:8000,http://127.0.0.1:8000,"
    "http://localhost:8080,http://127.0.0.1:8080,http://localhost:3000"
)
_raw_origins = os.getenv("ALLOWED_ORIGINS")
if _raw_origins is None:
    # In production the frontend is served from the same origin, so default to no cross-origin allowlist.
    ALLOWED_ORIGINS = [] if IS_PRODUCTION else [o.strip() for o in _DEV_DEFAULT_ORIGINS.split(",") if o.strip()]
else:
    parsed = [o.strip().rstrip("/") for o in _raw_origins.split(",") if o.strip()]
    if IS_PRODUCTION and "*" in parsed:
        logger.warning("Ignoring wildcard '*' in ALLOWED_ORIGINS while APP_ENV=production.")
        parsed = [o for o in parsed if o != "*"]
    ALLOWED_ORIGINS = parsed

# If Render supplies RENDER_EXTERNAL_URL, allow that exact origin when explicitly useful.
_render_external_url = os.getenv("RENDER_EXTERNAL_URL", "").strip().rstrip("/")
if _render_external_url and _render_external_url not in ALLOWED_ORIGINS:
    ALLOWED_ORIGINS.append(_render_external_url)
