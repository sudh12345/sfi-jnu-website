"""Protected admin API routes for managing SFI JNU content and membership submissions."""

from __future__ import annotations

import csv
import io
import json
import sqlite3
import uuid
from datetime import datetime, timezone
from pathlib import Path
from typing import Any

from fastapi import APIRouter, Depends, File, HTTPException, Query, Request, Response, UploadFile, status

from ..auth import (
    check_login_rate_limit,
    clear_failed_logins,
    create_session,
    get_client_ip,
    hash_password,
    record_failed_login,
    require_admin,
    revoke_all_user_sessions,
    revoke_session,
    verify_password,
    verify_password_constant_time,
)
from ..config import ALLOWED_IMAGE_EXTENSIONS, MAX_UPLOAD_BYTES, UPLOAD_DIR
from ..db import db_session
from ..schemas import (
    CampaignPayload,
    CharterUpdate,
    EventPayload,
    GalleryPayload,
    HistoryUpdate,
    LoginRequest,
    MembershipUpdate,
    ParchaPayload,
    PasswordChangeRequest,
    SiteSettingsUpdate,
)
from ..serializers import (
    serialize_campaign,
    serialize_charter,
    serialize_event,
    serialize_gallery,
    serialize_history,
    serialize_membership,
    serialize_parcha,
)

router = APIRouter(prefix="/api/admin", tags=["Admin"])


def _now_iso() -> str:
    return datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")


def _looks_like_image(head: bytes, ext: str) -> bool:
    if ext in {".jpg", ".jpeg"}:
        return head.startswith(b"\xff\xd8\xff")
    if ext == ".png":
        return head.startswith(b"\x89PNG\r\n\x1a\n")
    if ext == ".gif":
        return head.startswith((b"GIF87a", b"GIF89a"))
    if ext == ".webp":
        return len(head) >= 12 and head[:4] == b"RIFF" and head[8:12] == b"WEBP"
    return False


# ---------------- Authentication ----------------
@router.post("/login")
def admin_login(payload: LoginRequest, request: Request) -> dict[str, Any]:
    client_ip = get_client_ip(request)
    username = payload.username.strip()
    check_login_rate_limit(client_ip, username)

    with db_session() as conn:
        user = conn.execute(
            "SELECT id, username, password_hash, role FROM admin_users WHERE username = ?",
            (username,),
        ).fetchone()
    if not verify_password_constant_time(payload.password, user["password_hash"] if user else None):
        record_failed_login(client_ip, username)
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid username or password.",
        )

    clear_failed_logins(client_ip, username)
    token, expires_at = create_session(int(user["id"]))
    return {
        "token": token,
        "expiresAt": expires_at,
        "user": {"id": user["id"], "username": user["username"], "role": user["role"]},
    }


@router.post("/logout")
def admin_logout(admin: dict[str, Any] = Depends(require_admin)) -> dict[str, str]:
    revoke_session(admin["token"])
    return {"status": "logged_out"}


@router.get("/me")
def admin_me(admin: dict[str, Any] = Depends(require_admin)) -> dict[str, Any]:
    return {
        "id": admin["id"],
        "username": admin["username"],
        "role": admin["role"],
        "expiresAt": admin["expires_at"],
    }


@router.post("/change-password")
def change_password(
    payload: PasswordChangeRequest,
    admin: dict[str, Any] = Depends(require_admin),
) -> dict[str, Any]:
    with db_session() as conn:
        user = conn.execute(
            "SELECT id, password_hash FROM admin_users WHERE id = ?", (admin["id"],)
        ).fetchone()
        if not user or not verify_password(payload.current_password, user["password_hash"]):
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Current password is incorrect.",
            )
        conn.execute(
            "UPDATE admin_users SET password_hash = ?, updated_at = ? WHERE id = ?",
            (hash_password(payload.new_password), _now_iso(), admin["id"]),
        )
    revoke_all_user_sessions(int(admin["id"]))
    token, expires_at = create_session(int(admin["id"]))
    return {"status": "updated", "token": token, "expiresAt": expires_at}


# ---------------- Overview Metrics ----------------
@router.get("/settings")
def get_site_settings(_: dict[str, Any] = Depends(require_admin)) -> dict[str, Any]:
    with db_session() as conn:
        row = conn.execute("SELECT settings_json FROM site_settings WHERE id = 1").fetchone()
    return json.loads(row["settings_json"]) if row else {}


@router.put("/settings")
def update_site_settings(
    payload: SiteSettingsUpdate,
    _: dict[str, Any] = Depends(require_admin),
) -> dict[str, Any]:
    settings = payload.model_dump()
    with db_session() as conn:
        conn.execute(
            """
            INSERT INTO site_settings (id, settings_json, updated_at)
            VALUES (1, ?, ?)
            ON CONFLICT(id) DO UPDATE SET
                settings_json = excluded.settings_json,
                updated_at = excluded.updated_at
            """,
            (json.dumps(settings, ensure_ascii=False), _now_iso()),
        )
    return settings


@router.get("/overview")
def admin_overview(_: dict[str, Any] = Depends(require_admin)) -> dict[str, Any]:
    with db_session() as conn:
        total_memberships = conn.execute("SELECT COUNT(*) FROM memberships").fetchone()[0]
        by_status_rows = conn.execute(
            "SELECT status, COUNT(*) AS cnt FROM memberships GROUP BY status"
        ).fetchall()
        by_school_rows = conn.execute(
            "SELECT school, COUNT(*) AS cnt FROM memberships GROUP BY school ORDER BY cnt DESC LIMIT 6"
        ).fetchall()
        total_rsvps = conn.execute("SELECT COUNT(*) FROM event_rsvps").fetchone()[0]
        top_events_rows = conn.execute(
            """
            SELECT e.id, e.title, e.organiser, e.day, e.month, e.year,
                   e.base_count, COALESCE(r.cnt, 0) AS rsvp_count
            FROM events e
            LEFT JOIN (SELECT event_id, COUNT(*) AS cnt FROM event_rsvps GROUP BY event_id) r
              ON r.event_id = e.id
            ORDER BY rsvp_count DESC, e.base_count DESC
            LIMIT 5
            """
        ).fetchall()
        counts = {
            "campaigns": conn.execute("SELECT COUNT(*) FROM campaigns").fetchone()[0],
            "gallery": conn.execute("SELECT COUNT(*) FROM gallery_items").fetchone()[0],
            "parchas": conn.execute("SELECT COUNT(*) FROM parchas").fetchone()[0],
            "events": conn.execute("SELECT COUNT(*) FROM events").fetchone()[0],
            "history": conn.execute("SELECT COUNT(*) FROM history_chapters").fetchone()[0],
        }
        recent_rows = conn.execute(
            "SELECT * FROM memberships ORDER BY created_at DESC, id DESC LIMIT 5"
        ).fetchall()

    by_status = {"new": 0, "contacted": 0, "approved": 0, "archived": 0}
    for row in by_status_rows:
        by_status[row["status"]] = int(row["cnt"])

    return {
        "memberships": {
            "total": int(total_memberships),
            "byStatus": by_status,
            "bySchool": [{"school": r["school"], "count": int(r["cnt"])} for r in by_school_rows],
            "recent": [serialize_membership(r) for r in recent_rows],
        },
        "rsvps": {
            "totalSaved": int(total_rsvps),
            "topEvents": [
                {
                    "id": r["id"],
                    "title": r["title"],
                    "organiser": r["organiser"],
                    "date": f"{r['day']} {r['month']} {r['year']}",
                    "rsvpCount": int(r["rsvp_count"]),
                    "totalCount": int(r["base_count"]) + int(r["rsvp_count"]),
                }
                for r in top_events_rows
            ],
        },
        "content": counts,
    }


# ---------------- Memberships ----------------
@router.get("/memberships")
def list_memberships(
    status_filter: str | None = Query(default=None, alias="status"),
    school: str | None = Query(default=None),
    q: str | None = Query(default=None, max_length=120),
    _: dict[str, Any] = Depends(require_admin),
) -> list[dict[str, Any]]:
    clauses: list[str] = []
    params: list[Any] = []
    if status_filter and status_filter != "all":
        clauses.append("status = ?")
        params.append(status_filter)
    if school and school != "all":
        clauses.append("school = ?")
        params.append(school)
    if q and q.strip():
        like = f"%{q.strip().lower()}%"
        clauses.append(
            "(LOWER(full_name) LIKE ? OR LOWER(email) LIKE ? OR LOWER(ref_code) LIKE ? OR LOWER(school) LIKE ? OR LOWER(message) LIKE ?)"
        )
        params.extend([like, like, like, like, like])
    sql = "SELECT * FROM memberships"
    if clauses:
        sql += " WHERE " + " AND ".join(clauses)
    sql += " ORDER BY id DESC"
    with db_session() as conn:
        rows = conn.execute(sql, params).fetchall()
    return [serialize_membership(r) for r in rows]


@router.patch("/memberships/{membership_id}")
def update_membership(
    membership_id: int,
    payload: MembershipUpdate,
    _: dict[str, Any] = Depends(require_admin),
) -> dict[str, Any]:
    fields: list[str] = []
    params: list[Any] = []
    if payload.status is not None:
        fields.append("status = ?")
        params.append(payload.status)
    if payload.admin_notes is not None:
        fields.append("admin_notes = ?")
        params.append(payload.admin_notes.strip())
    if not fields:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="No updates provided.")
    fields.append("updated_at = ?")
    params.append(_now_iso())
    params.append(membership_id)
    with db_session() as conn:
        cur = conn.execute(f"UPDATE memberships SET {', '.join(fields)} WHERE id = ?", params)
        if cur.rowcount == 0:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Membership not found.")
        row = conn.execute("SELECT * FROM memberships WHERE id = ?", (membership_id,)).fetchone()
    return serialize_membership(row)


@router.delete("/memberships/{membership_id}")
def delete_membership(
    membership_id: int,
    _: dict[str, Any] = Depends(require_admin),
) -> dict[str, Any]:
    with db_session() as conn:
        cur = conn.execute("DELETE FROM memberships WHERE id = ?", (membership_id,))
        if cur.rowcount == 0:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Membership not found.")
    return {"deleted": membership_id}


@router.get("/memberships/export.csv")
def export_memberships_csv(_: dict[str, Any] = Depends(require_admin)) -> Response:
    with db_session() as conn:
        rows = conn.execute("SELECT * FROM memberships ORDER BY id DESC").fetchall()
    buf = io.StringIO()
    writer = csv.writer(buf)
    writer.writerow(
        ["Ref Code", "Full Name", "Email", "Phone", "Programme", "School", "Interests", "Message", "Status", "Admin Notes", "Created At"]
    )
    for r in rows:
        interests = ", ".join(json.loads(r["interests_json"]))
        # Neutralize CSV formula injection in spreadsheet tools
        def safe(val: Any) -> str:
            s = "" if val is None else str(val)
            return f"'{s}" if s[:1] in {"=", "+", "-", "@", "\t", "\r"} else s

        writer.writerow(
            [
                safe(r["ref_code"]),
                safe(r["full_name"]),
                safe(r["email"]),
                safe(r["phone"]),
                safe(r["programme"]),
                safe(r["school"]),
                safe(interests),
                safe(r["message"]),
                safe(r["status"]),
                safe(r["admin_notes"]),
                safe(r["created_at"]),
            ]
        )
    return Response(
        content=buf.getvalue(),
        media_type="text/csv; charset=utf-8",
        headers={"Content-Disposition": 'attachment; filename="sfi-jnu-memberships.csv"'},
    )


# ---------------- Image Uploads ----------------
@router.post("/uploads", status_code=status.HTTP_201_CREATED)
async def upload_image(
    file: UploadFile = File(...),
    _: dict[str, Any] = Depends(require_admin),
) -> dict[str, Any]:
    original_name = file.filename or "upload"
    ext = Path(original_name).suffix.lower()
    if ext not in ALLOWED_IMAGE_EXTENSIONS:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Unsupported file type. Allowed: {', '.join(sorted(ALLOWED_IMAGE_EXTENSIONS))}",
        )
    content = await file.read(MAX_UPLOAD_BYTES + 1)
    if len(content) > MAX_UPLOAD_BYTES:
        raise HTTPException(
            status_code=status.HTTP_413_REQUEST_ENTITY_TOO_LARGE,
            detail="Image exceeds the 5 MB limit.",
        )
    if not _looks_like_image(content[:16], ext):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Uploaded file is not a valid image.",
        )
    UPLOAD_DIR.mkdir(parents=True, exist_ok=True)
    saved_name = f"{uuid.uuid4().hex}{ext}"
    dest = UPLOAD_DIR / saved_name
    dest.write_bytes(content)
    return {
        "filename": saved_name,
        "url": f"uploads/{saved_name}",
        "size": len(content),
    }


# ---------------- Events CRUD ----------------
@router.post("/events", status_code=status.HTTP_201_CREATED)
def create_event(payload: EventPayload, _: dict[str, Any] = Depends(require_admin)) -> dict[str, Any]:
    try:
        with db_session() as conn:
            conn.execute(
                """
                INSERT INTO events (
                    id, sort_order, organiser, day, month, year,
                    iso_date, iso_end, event_type, title, venue, description, base_count, updated_at
                ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                """,
                (
                    payload.id,
                    payload.sort_order,
                    payload.organiser.strip(),
                    payload.day.strip().zfill(2),
                    payload.month.strip(),
                    payload.year,
                    payload.isoDate.strip(),
                    payload.isoEnd.strip(),
                    payload.type.strip(),
                    payload.title.strip(),
                    payload.venue.strip(),
                    payload.description.strip(),
                    payload.baseCount,
                    _now_iso(),
                ),
            )
            row = conn.execute("SELECT e.*, 0 AS rsvp_count FROM events e WHERE id = ?", (payload.id,)).fetchone()
    except sqlite3.IntegrityError:
        raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail="An event with that ID already exists.")
    return serialize_event(row)


@router.put("/events/{event_id}")
def update_event(
    event_id: str,
    payload: EventPayload,
    _: dict[str, Any] = Depends(require_admin),
) -> dict[str, Any]:
    with db_session() as conn:
        cur = conn.execute(
            """
            UPDATE events
            SET sort_order = ?, organiser = ?, day = ?, month = ?, year = ?,
                iso_date = ?, iso_end = ?, event_type = ?, title = ?, venue = ?,
                description = ?, base_count = ?, updated_at = ?
            WHERE id = ?
            """,
            (
                payload.sort_order,
                payload.organiser.strip(),
                payload.day.strip().zfill(2),
                payload.month.strip(),
                payload.year,
                payload.isoDate.strip(),
                payload.isoEnd.strip(),
                payload.type.strip(),
                payload.title.strip(),
                payload.venue.strip(),
                payload.description.strip(),
                payload.baseCount,
                _now_iso(),
                event_id,
            ),
        )
        if cur.rowcount == 0:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Event not found.")
        row = conn.execute(
            """
            SELECT e.*, COALESCE((SELECT COUNT(*) FROM event_rsvps WHERE event_id = e.id), 0) AS rsvp_count
            FROM events e WHERE e.id = ?
            """,
            (event_id,),
        ).fetchone()
    return serialize_event(row)


@router.delete("/events/{event_id}")
def delete_event(event_id: str, _: dict[str, Any] = Depends(require_admin)) -> dict[str, Any]:
    with db_session() as conn:
        cur = conn.execute("DELETE FROM events WHERE id = ?", (event_id,))
        if cur.rowcount == 0:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Event not found.")
    return {"deleted": event_id}


# ---------------- Parchas / Statements CRUD ----------------
@router.post("/parchas", status_code=status.HTTP_201_CREATED)
def create_parcha(payload: ParchaPayload, _: dict[str, Any] = Depends(require_admin)) -> dict[str, Any]:
    try:
        with db_session() as conn:
            conn.execute(
                """
                INSERT INTO parchas (
                    id, sort_order, date_label, topic, title, summary,
                    image_src, body_json, external_url, external_label, updated_at
                ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                """,
                (
                    payload.id,
                    payload.sort_order,
                    payload.date.strip(),
                    payload.topic,
                    payload.title.strip(),
                    payload.summary.strip(),
                    payload.imageSrc.strip() if payload.imageSrc else None,
                    json.dumps([p.strip() for p in payload.body if p.strip()], ensure_ascii=False),
                    payload.externalUrl.strip() if payload.externalUrl else None,
                    payload.externalLabel.strip() if payload.externalLabel else None,
                    _now_iso(),
                ),
            )
            row = conn.execute("SELECT * FROM parchas WHERE id = ?", (payload.id,)).fetchone()
    except sqlite3.IntegrityError:
        raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail="A statement with that ID already exists.")
    return serialize_parcha(row)


@router.put("/parchas/{parcha_id}")
def update_parcha(
    parcha_id: str,
    payload: ParchaPayload,
    _: dict[str, Any] = Depends(require_admin),
) -> dict[str, Any]:
    with db_session() as conn:
        cur = conn.execute(
            """
            UPDATE parchas
            SET sort_order = ?, date_label = ?, topic = ?, title = ?, summary = ?,
                image_src = ?, body_json = ?, external_url = ?, external_label = ?, updated_at = ?
            WHERE id = ?
            """,
            (
                payload.sort_order,
                payload.date.strip(),
                payload.topic,
                payload.title.strip(),
                payload.summary.strip(),
                payload.imageSrc.strip() if payload.imageSrc else None,
                json.dumps([p.strip() for p in payload.body if p.strip()], ensure_ascii=False),
                payload.externalUrl.strip() if payload.externalUrl else None,
                payload.externalLabel.strip() if payload.externalLabel else None,
                _now_iso(),
                parcha_id,
            ),
        )
        if cur.rowcount == 0:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Statement not found.")
        row = conn.execute("SELECT * FROM parchas WHERE id = ?", (parcha_id,)).fetchone()
    return serialize_parcha(row)


@router.delete("/parchas/{parcha_id}")
def delete_parcha(parcha_id: str, _: dict[str, Any] = Depends(require_admin)) -> dict[str, Any]:
    with db_session() as conn:
        cur = conn.execute("DELETE FROM parchas WHERE id = ?", (parcha_id,))
        if cur.rowcount == 0:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Statement not found.")
    return {"deleted": parcha_id}


# ---------------- Campaigns CRUD ----------------
@router.post("/campaigns", status_code=status.HTTP_201_CREATED)
def create_campaign(payload: CampaignPayload, _: dict[str, Any] = Depends(require_admin)) -> dict[str, Any]:
    try:
        with db_session() as conn:
            conn.execute(
                """
                INSERT INTO campaigns (
                    id, sort_order, display_index, category, category_label,
                    thumb, title, summary, details_json, updated_at
                ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                """,
                (
                    payload.id,
                    payload.sort_order,
                    payload.index.strip(),
                    payload.category,
                    payload.categoryLabel.strip(),
                    payload.thumb.strip(),
                    payload.title.strip(),
                    payload.summary.strip(),
                    json.dumps([d.strip() for d in payload.details if d.strip()], ensure_ascii=False),
                    _now_iso(),
                ),
            )
            row = conn.execute("SELECT * FROM campaigns WHERE id = ?", (payload.id,)).fetchone()
    except sqlite3.IntegrityError:
        raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail="A campaign with that ID already exists.")
    return serialize_campaign(row)


@router.put("/campaigns/{campaign_id}")
def update_campaign(
    campaign_id: str,
    payload: CampaignPayload,
    _: dict[str, Any] = Depends(require_admin),
) -> dict[str, Any]:
    with db_session() as conn:
        cur = conn.execute(
            """
            UPDATE campaigns
            SET sort_order = ?, display_index = ?, category = ?, category_label = ?,
                thumb = ?, title = ?, summary = ?, details_json = ?, updated_at = ?
            WHERE id = ?
            """,
            (
                payload.sort_order,
                payload.index.strip(),
                payload.category,
                payload.categoryLabel.strip(),
                payload.thumb.strip(),
                payload.title.strip(),
                payload.summary.strip(),
                json.dumps([d.strip() for d in payload.details if d.strip()], ensure_ascii=False),
                _now_iso(),
                campaign_id,
            ),
        )
        if cur.rowcount == 0:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Campaign not found.")
        row = conn.execute("SELECT * FROM campaigns WHERE id = ?", (campaign_id,)).fetchone()
    return serialize_campaign(row)


@router.delete("/campaigns/{campaign_id}")
def delete_campaign(campaign_id: str, _: dict[str, Any] = Depends(require_admin)) -> dict[str, Any]:
    with db_session() as conn:
        cur = conn.execute("DELETE FROM campaigns WHERE id = ?", (campaign_id,))
        if cur.rowcount == 0:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Campaign not found.")
    return {"deleted": campaign_id}


# ---------------- Gallery CRUD ----------------
@router.post("/gallery", status_code=status.HTTP_201_CREATED)
def create_gallery_item(payload: GalleryPayload, _: dict[str, Any] = Depends(require_admin)) -> dict[str, Any]:
    try:
        with db_session() as conn:
            cur = conn.execute(
                """
                INSERT INTO gallery_items (
                    sort_order, src, category, tag, title, caption, url, link_label
                ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
                """,
                (
                    payload.sort_order,
                    payload.src.strip(),
                    payload.category,
                    payload.tag.strip(),
                    payload.title.strip(),
                    payload.caption.strip(),
                    payload.url.strip() if payload.url else None,
                    payload.linkLabel.strip() if payload.linkLabel else None,
                ),
            )
            row = conn.execute("SELECT * FROM gallery_items WHERE id = ?", (cur.lastrowid,)).fetchone()
    except sqlite3.IntegrityError:
        raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail="A gallery item with that image path already exists.")
    return serialize_gallery(row)


@router.put("/gallery/{item_id}")
def update_gallery_item(
    item_id: int,
    payload: GalleryPayload,
    _: dict[str, Any] = Depends(require_admin),
) -> dict[str, Any]:
    try:
        with db_session() as conn:
            cur = conn.execute(
                """
                UPDATE gallery_items
                SET sort_order = ?, src = ?, category = ?, tag = ?, title = ?,
                    caption = ?, url = ?, link_label = ?
                WHERE id = ?
                """,
                (
                    payload.sort_order,
                    payload.src.strip(),
                    payload.category,
                    payload.tag.strip(),
                    payload.title.strip(),
                    payload.caption.strip(),
                    payload.url.strip() if payload.url else None,
                    payload.linkLabel.strip() if payload.linkLabel else None,
                    item_id,
                ),
            )
            if cur.rowcount == 0:
                raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Gallery item not found.")
            row = conn.execute("SELECT * FROM gallery_items WHERE id = ?", (item_id,)).fetchone()
    except sqlite3.IntegrityError:
        raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail="Another gallery item already uses that image path.")
    return serialize_gallery(row)


@router.delete("/gallery/{item_id}")
def delete_gallery_item(item_id: int, _: dict[str, Any] = Depends(require_admin)) -> dict[str, Any]:
    with db_session() as conn:
        cur = conn.execute("DELETE FROM gallery_items WHERE id = ?", (item_id,))
        if cur.rowcount == 0:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Gallery item not found.")
    return {"deleted": item_id}


# ---------------- History & Charter ----------------
@router.put("/history/{chapter_id}")
def update_history_chapter(
    chapter_id: str,
    payload: HistoryUpdate,
    _: dict[str, Any] = Depends(require_admin),
) -> dict[str, Any]:
    with db_session() as conn:
        cur = conn.execute(
            """
            UPDATE history_chapters
            SET year_label = ?, era_label = ?, stat_value = ?, stat_label = ?,
                title = ?, paragraphs_json = ?, survey_json = ?, facts_json = ?
            WHERE id = ?
            """,
            (
                payload.year.strip(),
                payload.eraLabel.strip(),
                payload.statValue.strip(),
                payload.statLabel.strip(),
                payload.title.strip(),
                json.dumps([p.strip() for p in payload.paragraphs if p.strip()], ensure_ascii=False),
                json.dumps(payload.survey, ensure_ascii=False) if payload.survey is not None else None,
                json.dumps([f.strip() for f in payload.facts if f.strip()], ensure_ascii=False),
                chapter_id,
            ),
        )
        if cur.rowcount == 0:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="History chapter not found.")
        row = conn.execute("SELECT * FROM history_chapters WHERE id = ?", (chapter_id,)).fetchone()
    return serialize_history(row)


@router.put("/charter")
def update_charter(
    payload: CharterUpdate,
    _: dict[str, Any] = Depends(require_admin),
) -> dict[str, Any]:
    with db_session() as conn:
        conn.execute(
            """
            INSERT INTO charter (id, eyebrow, title, meta, paragraphs_json, bullets_json, updated_at)
            VALUES (1, ?, ?, ?, ?, ?, ?)
            ON CONFLICT(id) DO UPDATE SET
                eyebrow = excluded.eyebrow,
                title = excluded.title,
                meta = excluded.meta,
                paragraphs_json = excluded.paragraphs_json,
                bullets_json = excluded.bullets_json,
                updated_at = excluded.updated_at
            """,
            (
                payload.eyebrow.strip(),
                payload.title.strip(),
                payload.meta.strip(),
                json.dumps([p.strip() for p in payload.paragraphs if p.strip()], ensure_ascii=False),
                json.dumps([b.strip() for b in payload.bullets if b.strip()], ensure_ascii=False),
                _now_iso(),
            ),
        )
        row = conn.execute("SELECT * FROM charter WHERE id = 1").fetchone()
    return serialize_charter(row)
