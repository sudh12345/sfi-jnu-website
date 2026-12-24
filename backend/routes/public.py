"""Public API routes powering the SFI JNU broadsheet website."""

from __future__ import annotations

import json
import re
from datetime import datetime, timezone
from typing import Any

from fastapi import APIRouter, HTTPException, Query, Response, status

from ..db import db_session
from ..schemas import MembershipCreate, RsvpRequest
from ..serializers import (
    serialize_campaign,
    serialize_charter,
    serialize_dispatch,
    serialize_event,
    serialize_gallery,
    serialize_history,
    serialize_parcha,
)

router = APIRouter(prefix="/api", tags=["Public"])

CLIENT_ID_RE = re.compile(r"^[a-zA-Z0-9_-]{8,128}$")


def _clean_ics(value: str | None) -> str:
    return (value or "").replace("\\", "\\\\").replace(",", "\\,").replace(";", "\\;").replace("\n", " ")


def _fetch_events(conn: Any, organiser: str | None, client_id: str | None) -> list[dict[str, Any]]:
    saved_ids: set[str] = set()
    if client_id and CLIENT_ID_RE.match(client_id):
        saved_rows = conn.execute(
            "SELECT event_id FROM event_rsvps WHERE client_id = ?", (client_id,)
        ).fetchall()
        saved_ids = {r["event_id"] for r in saved_rows}

    base_query = """
        SELECT e.*, COALESCE(r.cnt, 0) AS rsvp_count
        FROM events e
        LEFT JOIN (
            SELECT event_id, COUNT(*) AS cnt FROM event_rsvps GROUP BY event_id
        ) r ON r.event_id = e.id
        WHERE e.iso_end >= strftime('%Y%m%dT%H%M%S', 'now')
    """
    params: list[Any] = []
    if organiser and organiser.lower() != "all":
        base_query += " AND e.organiser = ?"
        params.append(organiser)
    base_query += " ORDER BY e.sort_order ASC, e.iso_date DESC"
    rows = conn.execute(base_query, params).fetchall()
    return [serialize_event(row, saved_ids) for row in rows]


@router.get("/health")
def health_check(response: Response) -> dict[str, Any]:
    from ..config import UPLOAD_DIR

    try:
        UPLOAD_DIR.mkdir(parents=True, exist_ok=True)
        with db_session() as conn:
            conn.execute("SELECT 1").fetchone()
    except Exception:
        response.status_code = status.HTTP_503_SERVICE_UNAVAILABLE
        return {
            "status": "error",
            "service": "sfi-jnu-backend",
            "timestamp": datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"),
        }
    return {
        "status": "ok",
        "service": "sfi-jnu-backend",
        "timestamp": datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"),
    }


@router.get("/bootstrap")
def bootstrap(client_id: str | None = Query(default=None)) -> dict[str, Any]:
    """Single payload returning all dynamic site data for fast initial load."""
    with db_session() as conn:
        dispatches = [
            serialize_dispatch(r)
            for r in conn.execute("SELECT * FROM dispatches ORDER BY sort_order ASC, id ASC").fetchall()
        ]
        campaigns = [
            serialize_campaign(r)
            for r in conn.execute("SELECT * FROM campaigns ORDER BY sort_order ASC, display_index ASC").fetchall()
        ]
        gallery = [
            serialize_gallery(r)
            for r in conn.execute("SELECT * FROM gallery_items ORDER BY sort_order ASC, id ASC").fetchall()
        ]
        parchas = [
            serialize_parcha(r)
            for r in conn.execute("SELECT * FROM parchas ORDER BY sort_order ASC, id ASC").fetchall()
        ]
        events = _fetch_events(conn, None, client_id)
        history = [
            serialize_history(r)
            for r in conn.execute("SELECT * FROM history_chapters ORDER BY sort_order ASC, num ASC").fetchall()
        ]
        charter_row = conn.execute("SELECT * FROM charter WHERE id = 1").fetchone()
        charter = serialize_charter(charter_row) if charter_row else None
        settings_row = conn.execute("SELECT settings_json FROM site_settings WHERE id = 1").fetchone()
        settings = json.loads(settings_row["settings_json"]) if settings_row else {}

    return {
        "dispatches": dispatches,
        "campaigns": campaigns,
        "gallery": gallery,
        "parchas": parchas,
        "events": events,
        "history": history,
        "charter": charter,
        "settings": settings,
        "meta": {
            "galleryCount": len(gallery),
            "eventCount": len(events),
            "parchaCount": len(parchas),
            "campaignCount": len(campaigns),
        },
    }


@router.get("/dispatches")
def list_dispatches() -> list[dict[str, Any]]:
    with db_session() as conn:
        rows = conn.execute("SELECT * FROM dispatches ORDER BY sort_order ASC, id ASC").fetchall()
    return [serialize_dispatch(r) for r in rows]


@router.get("/campaigns")
def list_campaigns(category: str | None = Query(default=None)) -> list[dict[str, Any]]:
    with db_session() as conn:
        if category and category.lower() != "all":
            rows = conn.execute(
                "SELECT * FROM campaigns WHERE category = ? ORDER BY sort_order ASC, display_index ASC",
                (category,),
            ).fetchall()
        else:
            rows = conn.execute(
                "SELECT * FROM campaigns ORDER BY sort_order ASC, display_index ASC"
            ).fetchall()
    return [serialize_campaign(r) for r in rows]


@router.get("/gallery")
def list_gallery(
    category: str | None = Query(default=None),
    q: str | None = Query(default=None, max_length=120),
) -> list[dict[str, Any]]:
    clauses: list[str] = []
    params: list[Any] = []
    if category and category.lower() != "all":
        clauses.append("category = ?")
        params.append(category)
    if q and q.strip():
        like = f"%{q.strip().lower()}%"
        clauses.append(
            "(LOWER(title) LIKE ? OR LOWER(caption) LIKE ? OR LOWER(tag) LIKE ? OR LOWER(category) LIKE ?)"
        )
        params.extend([like, like, like, like])
    sql = "SELECT * FROM gallery_items"
    if clauses:
        sql += " WHERE " + " AND ".join(clauses)
    sql += " ORDER BY sort_order ASC, id ASC"
    with db_session() as conn:
        rows = conn.execute(sql, params).fetchall()
    return [serialize_gallery(r) for r in rows]


@router.get("/parchas")
def list_parchas(topic: str | None = Query(default=None)) -> list[dict[str, Any]]:
    with db_session() as conn:
        if topic and topic.lower() != "all":
            rows = conn.execute(
                "SELECT * FROM parchas WHERE topic = ? ORDER BY sort_order ASC, id ASC",
                (topic,),
            ).fetchall()
        else:
            rows = conn.execute("SELECT * FROM parchas ORDER BY sort_order ASC, id ASC").fetchall()
    return [serialize_parcha(r) for r in rows]


@router.get("/events")
def list_events(
    organiser: str | None = Query(default=None),
    client_id: str | None = Query(default=None),
) -> list[dict[str, Any]]:
    with db_session() as conn:
        return _fetch_events(conn, organiser, client_id)


@router.post("/events/{event_id}/rsvp")
def toggle_event_rsvp(event_id: str, payload: RsvpRequest) -> dict[str, Any]:
    with db_session() as conn:
        ev = conn.execute("SELECT id, title, base_count FROM events WHERE id = ?", (event_id,)).fetchone()
        if not ev:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Event not found.")

        existing = conn.execute(
            "SELECT id FROM event_rsvps WHERE event_id = ? AND client_id = ?",
            (event_id, payload.client_id),
        ).fetchone()

        if payload.action == "save":
            if not existing:
                conn.execute(
                    "INSERT INTO event_rsvps (event_id, client_id) VALUES (?, ?)",
                    (event_id, payload.client_id),
                )
            saved = True
        elif payload.action == "remove":
            if existing:
                conn.execute("DELETE FROM event_rsvps WHERE id = ?", (existing["id"],))
            saved = False
        else:
            if existing:
                conn.execute("DELETE FROM event_rsvps WHERE id = ?", (existing["id"],))
                saved = False
            else:
                conn.execute(
                    "INSERT INTO event_rsvps (event_id, client_id) VALUES (?, ?)",
                    (event_id, payload.client_id),
                )
                saved = True

        rsvp_count = conn.execute(
            "SELECT COUNT(*) FROM event_rsvps WHERE event_id = ?", (event_id,)
        ).fetchone()[0]

    return {
        "eventId": event_id,
        "title": ev["title"],
        "saved": saved,
        "rsvpCount": rsvp_count,
        "totalCount": int(ev["base_count"]) + int(rsvp_count),
    }


@router.get("/events/{event_id}/ics")
def download_event_ics(event_id: str) -> Response:
    with db_session() as conn:
        ev = conn.execute("SELECT * FROM events WHERE id = ?", (event_id,)).fetchone()
    if not ev:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Event not found.")
    ics = "\r\n".join(
        [
            "BEGIN:VCALENDAR",
            "VERSION:2.0",
            "PRODID:-//SFI JNU Unit//Campus Dispatch//EN",
            "BEGIN:VEVENT",
            f"UID:{ev['id']}@sfijnuunit",
            f"DTSTART:{ev['iso_date']}",
            f"DTEND:{ev['iso_end']}",
            f"SUMMARY:{_clean_ics(ev['title'])}",
            f"LOCATION:{_clean_ics(ev['venue'])}",
            f"DESCRIPTION:{_clean_ics(ev['description'])}",
            "END:VEVENT",
            "END:VCALENDAR",
            "",
        ]
    )
    return Response(
        content=ics,
        media_type="text/calendar; charset=utf-8",
        headers={"Content-Disposition": f'attachment; filename="{ev["id"]}.ics"'},
    )


@router.get("/history")
def list_history(era: str | None = Query(default=None)) -> list[dict[str, Any]]:
    with db_session() as conn:
        if era and era.lower() != "all":
            rows = conn.execute(
                "SELECT * FROM history_chapters WHERE id = ? ORDER BY sort_order ASC, num ASC",
                (era,),
            ).fetchall()
        else:
            rows = conn.execute(
                "SELECT * FROM history_chapters ORDER BY sort_order ASC, num ASC"
            ).fetchall()
    return [serialize_history(r) for r in rows]


@router.get("/charter")
def get_charter() -> dict[str, Any]:
    with db_session() as conn:
        row = conn.execute("SELECT * FROM charter WHERE id = 1").fetchone()
    if not row:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Charter not found.")
    return serialize_charter(row)


@router.post("/memberships", status_code=status.HTTP_201_CREATED)
def submit_membership(payload: MembershipCreate) -> dict[str, Any]:
    year = datetime.now(timezone.utc).year
    interests = payload.interests or ["General inquiry"]
    with db_session() as conn:
        cur = conn.execute(
            """
            INSERT INTO memberships (
                ref_code, full_name, email, phone, programme, school, interests_json, message
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
            """,
            (
                f"TMP-{datetime.now(timezone.utc).timestamp()}",
                payload.fullName,
                payload.email,
                payload.phone,
                payload.programme,
                payload.school,
                json.dumps(interests, ensure_ascii=False),
                payload.message or "",
            ),
        )
        row_id = int(cur.lastrowid)
        ref_code = f"SFI-{year}-{row_id:04d}"
        conn.execute("UPDATE memberships SET ref_code = ? WHERE id = ?", (ref_code, row_id))

    return {
        "id": row_id,
        "refCode": ref_code,
        "fullName": payload.fullName,
        "email": payload.email,
        "programme": payload.programme,
        "school": payload.school,
        "interests": interests,
        "status": "new",
        "message": "Interest received and saved by the SFI JNU Unit backend.",
    }
