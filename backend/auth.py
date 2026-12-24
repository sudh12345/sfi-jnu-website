"""Password hashing (scrypt), DB-backed Bearer session auth, and login rate limiting."""

from __future__ import annotations

import base64
import hashlib
import hmac
import secrets
import time
from datetime import datetime, timedelta, timezone
from typing import Any

from fastapi import Depends, HTTPException, Request, status
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer

from .config import (
    LOGIN_RATE_LIMIT_MAX_ATTEMPTS,
    LOGIN_RATE_LIMIT_WINDOW_SECONDS,
    SESSION_TTL_HOURS,
    TRUST_PROXY_HEADERS,
)
from .db import db_session

SCRYPT_N = 2**14
SCRYPT_R = 8
SCRYPT_P = 1
SCRYPT_DKLEN = 32

bearer_scheme = HTTPBearer(auto_error=False)


def hash_password(password: str) -> str:
    salt = secrets.token_bytes(16)
    digest = hashlib.scrypt(
        password.encode("utf-8"),
        salt=salt,
        n=SCRYPT_N,
        r=SCRYPT_R,
        p=SCRYPT_P,
        dklen=SCRYPT_DKLEN,
    )
    return (
        f"scrypt${SCRYPT_N}${SCRYPT_R}${SCRYPT_P}$"
        f"{base64.b64encode(salt).decode('ascii')}$"
        f"{base64.b64encode(digest).decode('ascii')}"
    )


# Precomputed dummy hash used when a username does not exist to equalize timing.
_DUMMY_PASSWORD_HASH = hash_password(secrets.token_urlsafe(32))


def verify_password(password: str, stored_hash: str) -> bool:
    try:
        algo, n_s, r_s, p_s, salt_b64, digest_b64 = stored_hash.split("$", 5)
        if algo != "scrypt":
            return False
        salt = base64.b64decode(salt_b64.encode("ascii"))
        expected = base64.b64decode(digest_b64.encode("ascii"))
        actual = hashlib.scrypt(
            password.encode("utf-8"),
            salt=salt,
            n=int(n_s),
            r=int(r_s),
            p=int(p_s),
            dklen=len(expected),
        )
        return hmac.compare_digest(actual, expected)
    except Exception:
        return False


def verify_password_constant_time(password: str, stored_hash: str | None) -> bool:
    """Verify a password even when no user row matched, preventing timing enumeration."""
    if not stored_hash:
        verify_password(password, _DUMMY_PASSWORD_HASH)
        return False
    return verify_password(password, stored_hash)


def hash_token(raw_token: str) -> str:
    return hashlib.sha256(raw_token.encode("utf-8")).hexdigest()


def create_session(user_id: int) -> tuple[str, str]:
    raw_token = secrets.token_urlsafe(32)
    token_digest = hash_token(raw_token)
    expires_at = (
        datetime.now(timezone.utc) + timedelta(hours=SESSION_TTL_HOURS)
    ).strftime("%Y-%m-%dT%H:%M:%SZ")
    with db_session() as conn:
        now_iso = datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")
        conn.execute("DELETE FROM admin_sessions WHERE expires_at <= ?", (now_iso,))
        conn.execute(
            "INSERT INTO admin_sessions (token_hash, user_id, expires_at) VALUES (?, ?, ?)",
            (token_digest, user_id, expires_at),
        )
    return raw_token, expires_at


def revoke_session(raw_token: str) -> None:
    token_digest = hash_token(raw_token)
    with db_session() as conn:
        conn.execute("DELETE FROM admin_sessions WHERE token_hash = ?", (token_digest,))


def revoke_all_user_sessions(user_id: int) -> None:
    with db_session() as conn:
        conn.execute("DELETE FROM admin_sessions WHERE user_id = ?", (user_id,))


def get_client_ip(request: Request) -> str:
    """Extract client IP, honoring X-Forwarded-For only when behind a trusted proxy."""
    if TRUST_PROXY_HEADERS:
        forwarded = request.headers.get("x-forwarded-for", "")
        if forwarded:
            # First IP is the originating client as appended by standard reverse proxies (Render).
            first_ip = forwarded.split(",", 1)[0].strip()
            if first_ip:
                return first_ip[:64]
    return (request.client.host if request.client else "unknown")[:64]


def check_login_rate_limit(client_ip: str, username: str) -> None:
    """Raise HTTP 429 if failed login attempts exceed the configured sliding window."""
    now = int(time.time())
    cutoff = now - LOGIN_RATE_LIMIT_WINDOW_SECONDS
    user_key = username.strip().lower()[:80]
    with db_session() as conn:
        conn.execute("DELETE FROM login_attempts WHERE attempted_at <= ?", (cutoff,))
        pair_row = conn.execute(
            """
            SELECT COUNT(*) AS cnt, MIN(attempted_at) AS oldest
            FROM login_attempts
            WHERE client_ip = ? AND username = ? AND attempted_at > ?
            """,
            (client_ip, user_key, cutoff),
        ).fetchone()
        ip_row = conn.execute(
            """
            SELECT COUNT(*) AS cnt, MIN(attempted_at) AS oldest
            FROM login_attempts
            WHERE client_ip = ? AND attempted_at > ?
            """,
            (client_ip, cutoff),
        ).fetchone()

    ip_limit = LOGIN_RATE_LIMIT_MAX_ATTEMPTS * 3
    blocked_oldest: int | None = None
    if int(pair_row["cnt"]) >= LOGIN_RATE_LIMIT_MAX_ATTEMPTS:
        blocked_oldest = int(pair_row["oldest"])
    elif int(ip_row["cnt"]) >= ip_limit:
        blocked_oldest = int(ip_row["oldest"])

    if blocked_oldest is not None:
        retry_after = max(1, (blocked_oldest + LOGIN_RATE_LIMIT_WINDOW_SECONDS) - now)
        raise HTTPException(
            status_code=status.HTTP_429_TOO_MANY_REQUESTS,
            detail="Too many failed login attempts. Please wait before trying again.",
            headers={"Retry-After": str(retry_after)},
        )


def record_failed_login(client_ip: str, username: str) -> None:
    now = int(time.time())
    with db_session() as conn:
        conn.execute(
            "INSERT INTO login_attempts (client_ip, username, attempted_at) VALUES (?, ?, ?)",
            (client_ip, username.strip().lower()[:80], now),
        )


def clear_failed_logins(client_ip: str, username: str) -> None:
    with db_session() as conn:
        conn.execute(
            "DELETE FROM login_attempts WHERE client_ip = ? AND username = ?",
            (client_ip, username.strip().lower()[:80]),
        )


def require_admin(
    credentials: HTTPAuthorizationCredentials | None = Depends(bearer_scheme),
) -> dict[str, Any]:
    if not credentials or credentials.scheme.lower() != "bearer":
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Authentication required.",
            headers={"WWW-Authenticate": "Bearer"},
        )
    token_digest = hash_token(credentials.credentials)
    now_iso = datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")
    with db_session() as conn:
        row = conn.execute(
            """
            SELECT u.id, u.username, u.role, s.expires_at
            FROM admin_sessions s
            JOIN admin_users u ON u.id = s.user_id
            WHERE s.token_hash = ? AND s.expires_at > ?
            """,
            (token_digest, now_iso),
        ).fetchone()
    if not row:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid or expired session token.",
            headers={"WWW-Authenticate": "Bearer"},
        )
    return {
        "id": row["id"],
        "username": row["username"],
        "role": row["role"],
        "expires_at": row["expires_at"],
        "token": credentials.credentials,
    }
