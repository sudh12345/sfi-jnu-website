"""Environment-driven configuration for the SFI JNU local backend."""

from __future__ import annotations

import os
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent.parent
BACKEND_DIR = Path(__file__).resolve().parent
DATA_DIR = Path(os.getenv("SFI_DATA_DIR", str(BACKEND_DIR / "data")))
DB_PATH = Path(os.getenv("SFI_DB_PATH", str(DATA_DIR / "sfi_jnu.db")))
UPLOAD_DIR = Path(os.getenv("SFI_UPLOAD_DIR", str(DATA_DIR / "uploads")))
SEED_FILE = BACKEND_DIR / "seed_data.json"

ADMIN_USERNAME = os.getenv("ADMIN_USERNAME", "admin").strip() or "admin"
ADMIN_PASSWORD = os.getenv("ADMIN_PASSWORD", "")
ADMIN_DEFAULT_PASSWORD_FALLBACK = "SfiJnu@1970"

SESSION_TTL_HOURS = max(1, int(os.getenv("SESSION_TTL_HOURS", "24")))
MAX_UPLOAD_BYTES = 5 * 1024 * 1024  # 5 MB
ALLOWED_IMAGE_EXTENSIONS = {".jpg", ".jpeg", ".png", ".webp", ".gif"}

_raw_origins = os.getenv(
    "ALLOWED_ORIGINS",
    "http://localhost:8000,http://127.0.0.1:8000,http://localhost:8080,http://127.0.0.1:8080,http://localhost:3000",
)
ALLOWED_ORIGINS = [o.strip() for o in _raw_origins.split(",") if o.strip()]

ENV_FILE = BASE_DIR / ".env"


def load_dotenv_file() -> None:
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


load_dotenv_file()
# Re-read variables that may have come from .env
DATA_DIR = Path(os.getenv("SFI_DATA_DIR", str(DATA_DIR)))
DB_PATH = Path(os.getenv("SFI_DB_PATH", str(DATA_DIR / "sfi_jnu.db")))
UPLOAD_DIR = Path(os.getenv("SFI_UPLOAD_DIR", str(DATA_DIR / "uploads")))
ADMIN_USERNAME = os.getenv("ADMIN_USERNAME", ADMIN_USERNAME).strip() or "admin"
ADMIN_PASSWORD = os.getenv("ADMIN_PASSWORD", ADMIN_PASSWORD)
SESSION_TTL_HOURS = max(1, int(os.getenv("SESSION_TTL_HOURS", str(SESSION_TTL_HOURS))))
_raw_origins = os.getenv("ALLOWED_ORIGINS", _raw_origins)
ALLOWED_ORIGINS = [o.strip() for o in _raw_origins.split(",") if o.strip()]
