"""Row-to-API-dict serializers matching the frontend JSON contract."""

from __future__ import annotations

import json
import sqlite3
from typing import Any


def serialize_dispatch(row: sqlite3.Row) -> dict[str, Any]:
    item = {
        "id": row["id"],
        "kicker": row["kicker"],
        "titleHTML": row["title_html"],
        "subline": row["subline"],
        "lead": row["lead"],
        "primaryLabel": row["primary_label"],
        "primaryHref": row["primary_href"],
        "secondaryLabel": row["secondary_label"],
        "secondaryHref": row["secondary_href"],
    }
    if row["secondary_external"]:
        item["secondaryExternal"] = True
    return item


def serialize_campaign(row: sqlite3.Row) -> dict[str, Any]:
    return {
        "id": row["id"],
        "index": row["display_index"],
        "category": row["category"],
        "categoryLabel": row["category_label"],
        "thumb": row["thumb"],
        "title": row["title"],
        "summary": row["summary"],
        "details": json.loads(row["details_json"]),
        "sort_order": row["sort_order"],
    }


def serialize_gallery(row: sqlite3.Row) -> dict[str, Any]:
    item: dict[str, Any] = {
        "id": row["id"],
        "src": row["src"],
        "category": row["category"],
        "tag": row["tag"],
        "title": row["title"],
        "caption": row["caption"],
        "sort_order": row["sort_order"],
    }
    if row["url"]:
        item["url"] = row["url"]
    if row["link_label"]:
        item["linkLabel"] = row["link_label"]
    return item


def serialize_parcha(row: sqlite3.Row) -> dict[str, Any]:
    item: dict[str, Any] = {
        "id": row["id"],
        "date": row["date_label"],
        "topic": row["topic"],
        "title": row["title"],
        "summary": row["summary"],
        "body": json.loads(row["body_json"]),
        "sort_order": row["sort_order"],
    }
    if row["image_src"]:
        item["imageSrc"] = row["image_src"]
    if row["external_url"]:
        item["externalUrl"] = row["external_url"]
    if row["external_label"]:
        item["externalLabel"] = row["external_label"]
    return item


def serialize_event(row: sqlite3.Row, saved_ids: set[str] | None = None) -> dict[str, Any]:
    rsvp_count = int(row["rsvp_count"]) if "rsvp_count" in row.keys() else 0
    base_count = int(row["base_count"])
    return {
        "id": row["id"],
        "organiser": row["organiser"],
        "day": row["day"],
        "month": row["month"],
        "year": int(row["year"]),
        "isoDate": row["iso_date"],
        "isoEnd": row["iso_end"],
        "type": row["event_type"],
        "title": row["title"],
        "venue": row["venue"],
        "description": row["description"],
        "baseCount": base_count,
        "rsvpCount": rsvp_count,
        "totalCount": base_count + rsvp_count,
        "saved": row["id"] in saved_ids if saved_ids is not None else False,
        "sort_order": row["sort_order"],
    }


def serialize_history(row: sqlite3.Row) -> dict[str, Any]:
    item: dict[str, Any] = {
        "id": row["id"],
        "num": row["num"],
        "year": row["year_label"],
        "eraLabel": row["era_label"],
        "statValue": row["stat_value"],
        "statLabel": row["stat_label"],
        "title": row["title"],
        "paragraphs": json.loads(row["paragraphs_json"]),
        "facts": json.loads(row["facts_json"]),
    }
    if row["survey_json"]:
        item["survey"] = json.loads(row["survey_json"])
    return item


def serialize_charter(row: sqlite3.Row) -> dict[str, Any]:
    return {
        "eyebrow": row["eyebrow"],
        "title": row["title"],
        "meta": row["meta"],
        "paragraphs": json.loads(row["paragraphs_json"]),
        "bullets": json.loads(row["bullets_json"]),
    }


def serialize_membership(row: sqlite3.Row) -> dict[str, Any]:
    return {
        "id": row["id"],
        "refCode": row["ref_code"],
        "fullName": row["full_name"],
        "email": row["email"],
        "phone": row["phone"],
        "programme": row["programme"],
        "school": row["school"],
        "interests": json.loads(row["interests_json"]),
        "message": row["message"] or "",
        "status": row["status"],
        "adminNotes": row["admin_notes"] or "",
        "createdAt": row["created_at"],
        "updatedAt": row["updated_at"],
    }
