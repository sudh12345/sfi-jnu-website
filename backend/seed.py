"""Idempotent database seeder built from backend/seed_data.json."""

from __future__ import annotations

import json
import logging

from .auth import hash_password
from .config import (
    ADMIN_PASSWORD,
    ADMIN_PASSWORD_MIN_LENGTH,
    ADMIN_USERNAME,
    SEED_FILE,
)
from .db import db_session

logger = logging.getLogger("sfi_jnu.seed")


def seed_database() -> None:
    if not SEED_FILE.is_file():
        raise FileNotFoundError(f"Seed file missing: {SEED_FILE}")

    data = json.loads(SEED_FILE.read_text(encoding="utf-8"))

    with db_session() as conn:
        # 1. Require an explicitly configured strong ADMIN_PASSWORD on first bootstrap.
        #    Never fall back to a hardcoded default password and never overwrite an existing admin.
        admin_count = conn.execute("SELECT COUNT(*) FROM admin_users").fetchone()[0]
        if admin_count == 0:
            if not ADMIN_PASSWORD:
                raise RuntimeError(
                    "No admin account exists yet and ADMIN_PASSWORD is not set. "
                    f"Set ADMIN_PASSWORD (minimum {ADMIN_PASSWORD_MIN_LENGTH} characters) "
                    "in your environment or .env file before starting the server."
                )
            if len(ADMIN_PASSWORD) < ADMIN_PASSWORD_MIN_LENGTH:
                raise RuntimeError(
                    f"ADMIN_PASSWORD must be at least {ADMIN_PASSWORD_MIN_LENGTH} characters "
                    "long to initialize the admin account."
                )
            conn.execute(
                "INSERT INTO admin_users (username, password_hash, role) VALUES (?, ?, ?)",
                (ADMIN_USERNAME, hash_password(ADMIN_PASSWORD), "admin"),
            )
            logger.info("Initialized admin user '%s' from environment.", ADMIN_USERNAME)

        # 2. Hero Dispatches
        if conn.execute("SELECT COUNT(*) FROM dispatches").fetchone()[0] == 0:
            for idx, d in enumerate(data["HERO_DISPATCHES"]):
                conn.execute(
                    """
                    INSERT INTO dispatches (
                        sort_order, kicker, title_html, subline, lead,
                        primary_label, primary_href, secondary_label,
                        secondary_href, secondary_external
                    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                    """,
                    (
                        idx,
                        d["kicker"],
                        d["titleHTML"],
                        d["subline"],
                        d["lead"],
                        d["primaryLabel"],
                        d["primaryHref"],
                        d["secondaryLabel"],
                        d["secondaryHref"],
                        1 if d.get("secondaryExternal") else 0,
                    ),
                )

        # 3. Campaigns
        if conn.execute("SELECT COUNT(*) FROM campaigns").fetchone()[0] == 0:
            for idx, c in enumerate(data["CAMPAIGNS"]):
                conn.execute(
                    """
                    INSERT INTO campaigns (
                        id, sort_order, display_index, category, category_label,
                        thumb, title, summary, details_json
                    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
                    """,
                    (
                        c["id"],
                        idx,
                        c["index"],
                        c["category"],
                        c["categoryLabel"],
                        c["thumb"],
                        c["title"],
                        c["summary"],
                        json.dumps(c["details"], ensure_ascii=False),
                    ),
                )

        # 4. Gallery
        if conn.execute("SELECT COUNT(*) FROM gallery_items").fetchone()[0] == 0:
            for idx, g in enumerate(data["GALLERY"]):
                conn.execute(
                    """
                    INSERT INTO gallery_items (
                        sort_order, src, category, tag, title, caption, url, link_label
                    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
                    """,
                    (
                        idx,
                        g["src"],
                        g["category"],
                        g["tag"],
                        g["title"],
                        g["caption"],
                        g.get("url"),
                        g.get("linkLabel"),
                    ),
                )

        # 5. Parchas / Statements
        if conn.execute("SELECT COUNT(*) FROM parchas").fetchone()[0] == 0:
            for idx, p in enumerate(data["PARCHAS"]):
                conn.execute(
                    """
                    INSERT INTO parchas (
                        id, sort_order, date_label, topic, title, summary,
                        image_src, body_json, external_url, external_label
                    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                    """,
                    (
                        p["id"],
                        idx,
                        p["date"],
                        p["topic"],
                        p["title"],
                        p["summary"],
                        p.get("imageSrc"),
                        json.dumps(p["body"], ensure_ascii=False),
                        p.get("externalUrl"),
                        p.get("externalLabel"),
                    ),
                )

        # 6. Events
        if conn.execute("SELECT COUNT(*) FROM events").fetchone()[0] == 0:
            for idx, ev in enumerate(data["EVENTS"]):
                conn.execute(
                    """
                    INSERT INTO events (
                        id, sort_order, organiser, day, month, year,
                        iso_date, iso_end, event_type, title, venue,
                        description, base_count
                    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                    """,
                    (
                        ev["id"],
                        idx,
                        ev["organiser"],
                        ev["day"],
                        ev["month"],
                        int(ev["year"]),
                        ev["isoDate"],
                        ev["isoEnd"],
                        ev["type"],
                        ev["title"],
                        ev["venue"],
                        ev["description"],
                        int(ev.get("baseCount", 0)),
                    ),
                )

        # 7. Historical Chronicle Chapters
        if conn.execute("SELECT COUNT(*) FROM history_chapters").fetchone()[0] == 0:
            for idx, ch in enumerate(data["HISTORY_CHAPTERS"]):
                conn.execute(
                    """
                    INSERT INTO history_chapters (
                        id, sort_order, num, year_label, era_label,
                        stat_value, stat_label, title, paragraphs_json,
                        survey_json, facts_json
                    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                    """,
                    (
                        ch["id"],
                        idx,
                        ch["num"],
                        ch["year"],
                        ch["eraLabel"],
                        ch["statValue"],
                        ch["statLabel"],
                        ch["title"],
                        json.dumps(ch["paragraphs"], ensure_ascii=False),
                        json.dumps(ch["survey"], ensure_ascii=False) if ch.get("survey") else None,
                        json.dumps(ch["facts"], ensure_ascii=False),
                    ),
                )

        # 8. Charter
        if conn.execute("SELECT COUNT(*) FROM charter").fetchone()[0] == 0:
            ch = data["CHARTER_CONTENT"]
            conn.execute(
                """
                INSERT INTO charter (id, eyebrow, title, meta, paragraphs_json, bullets_json)
                VALUES (1, ?, ?, ?, ?, ?)
                """,
                (
                    ch["eyebrow"],
                    ch["title"],
                    ch["meta"],
                    json.dumps(ch["paragraphs"], ensure_ascii=False),
                    json.dumps(ch["bullets"], ensure_ascii=False),
                ),
            )

        # 9. Editable public site settings
        if conn.execute("SELECT COUNT(*) FROM site_settings").fetchone()[0] == 0:
            conn.execute(
                "INSERT INTO site_settings (id, settings_json) VALUES (1, ?)",
                (json.dumps(data.get("SITE_SETTINGS", {}), ensure_ascii=False),),
            )
