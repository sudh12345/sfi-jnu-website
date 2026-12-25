#!/usr/bin/env python3
"""Export Office Bearers and gallery items from the local SQLite database
into the static files served by GitHub Pages (app.js, index.html, seed_data.json).

Usage:
    python3 scripts/export_static.py
    python3 scripts/export_static.py --db backend/data/sfi_jnu.db --uploads backend/data/uploads
    python3 scripts/export_static.py --dry-run
"""

from __future__ import annotations

import argparse
import html
import json
import os
import re
import shutil
import sqlite3
import sys
from pathlib import Path
from typing import Any

REPO_ROOT = Path(__file__).resolve().parent.parent
DEFAULT_DB = Path(os.getenv("SFI_DB_PATH", str(REPO_ROOT / "backend" / "data" / "sfi_jnu.db")))
DEFAULT_UPLOADS = Path(os.getenv("SFI_UPLOAD_DIR", str(REPO_ROOT / "backend" / "data" / "uploads")))
ASSETS_UPLOADS_DIR = REPO_ROOT / "assets" / "uploads"

APP_JS_PATH = REPO_ROOT / "app.js"
INDEX_HTML_PATH = REPO_ROOT / "index.html"
SEED_JSON_PATH = REPO_ROOT / "backend" / "seed_data.json"


def format_phone_display(phone: str) -> str:
    """Format +91XXXXXXXXXX as '+91 XXXXX XXXXX' for display, leaving other formats intact."""
    raw = phone.strip()
    compact = re.sub(r"\s+", "", raw)
    if re.fullmatch(r"\+91\d{10}", compact):
        return f"+91 {compact[3:8]} {compact[8:]}"
    return raw


def normalize_phone_href(phone: str) -> str:
    return re.sub(r"\s+", "", phone.strip())


def format_gallery_js(items: list[dict[str, Any]]) -> str:
    """Render the gallery list in the same readable JS format used by app.js."""
    if not items:
        return "let GALLERY = [];"
    blocks: list[str] = []
    for item in items:
        lines = [
            f"      src: {json.dumps(item['src'], ensure_ascii=False)},",
            f"      category: {json.dumps(item['category'], ensure_ascii=False)},",
            f"      tag: {json.dumps(item['tag'], ensure_ascii=False)},",
            f"      title: {json.dumps(item['title'], ensure_ascii=False)},",
            f"      caption: {json.dumps(item['caption'], ensure_ascii=False)},",
        ]
        if item.get("url"):
            lines.append(f"      url: {json.dumps(item['url'], ensure_ascii=False)},")
        if item.get("linkLabel"):
            lines.append(f"      linkLabel: {json.dumps(item['linkLabel'], ensure_ascii=False)},")
        lines[-1] = lines[-1].rstrip(",")
        blocks.append("    {\n" + "\n".join(lines) + "\n    }")
    return "let GALLERY = [\n" + ",\n".join(blocks) + "\n  ];"


def copy_upload_if_needed(src: str, uploads_dir: Path, dry_run: bool, copied: list[str]) -> str:
    """Copy local 'uploads/<file>' assets into 'assets/uploads/<file>' for static hosting."""
    cleaned = src.strip()
    if cleaned.startswith("/uploads/"):
        rel_name = cleaned[len("/uploads/"):]
    elif cleaned.startswith("uploads/"):
        rel_name = cleaned[len("uploads/"):]
    else:
        return cleaned

    filename = Path(rel_name).name
    if not filename or filename != rel_name:
        return cleaned

    uploads_root = uploads_dir.resolve()
    source_path = (uploads_root / filename).resolve()
    if source_path.parent != uploads_root or not source_path.is_file():
        print(f"Warning: referenced upload not found: {source_path}", file=sys.stderr)
        return cleaned

    dest_path = ASSETS_UPLOADS_DIR / filename
    if not dry_run:
        ASSETS_UPLOADS_DIR.mkdir(parents=True, exist_ok=True)
        shutil.copy2(source_path, dest_path)
    copied.append(f"assets/uploads/{filename}")
    return f"assets/uploads/{filename}"


def load_from_db(db_path: Path) -> tuple[dict[str, Any], list[dict[str, Any]]]:
    if not db_path.is_file():
        raise FileNotFoundError(
            f"SQLite database not found at {db_path}. "
            "Start the backend locally first or pass --db /path/to/sfi_jnu.db."
        )

    uri = f"file:{db_path.resolve()}?mode=ro"
    conn = sqlite3.connect(uri, uri=True)
    conn.row_factory = sqlite3.Row
    try:
        settings: dict[str, Any] = {}
        tables = {
            row["name"]
            for row in conn.execute("SELECT name FROM sqlite_master WHERE type='table'").fetchall()
        }
        if "site_settings" in tables:
            row = conn.execute("SELECT settings_json FROM site_settings WHERE id = 1").fetchone()
            if row and row["settings_json"]:
                parsed = json.loads(row["settings_json"])
                if isinstance(parsed, dict):
                    settings = parsed

        gallery_items: list[dict[str, Any]] = []
        if "gallery_items" in tables:
            rows = conn.execute(
                "SELECT src, category, tag, title, caption, url, link_label "
                "FROM gallery_items ORDER BY sort_order ASC, id ASC"
            ).fetchall()
            for r in rows:
                entry: dict[str, Any] = {
                    "src": r["src"],
                    "category": r["category"],
                    "tag": r["tag"],
                    "title": r["title"],
                    "caption": r["caption"],
                }
                if r["url"]:
                    entry["url"] = r["url"]
                if r["link_label"]:
                    entry["linkLabel"] = r["link_label"]
                gallery_items.append(entry)
    finally:
        conn.close()

    return settings, gallery_items


def update_app_js(
    content: str,
    settings: dict[str, Any],
    gallery_items: list[dict[str, Any]],
) -> str:
    gallery_block = format_gallery_js(gallery_items)
    new_content, count = re.subn(
        r"let GALLERY = \[[\s\S]*?\n  \];",
        lambda _: gallery_block,
        content,
        count=1,
    )
    if count != 1:
        raise RuntimeError("Could not locate 'let GALLERY = [...];' block in app.js")

    total = len(gallery_items)
    new_content = re.sub(
        r'secondaryLabel: "Explore \d+ Official Posts"',
        f'secondaryLabel: "Explore {total} Official Posts"',
        new_content,
    )

    if settings.get("presidentName") and settings.get("secretaryName"):
        pres_name = settings["presidentName"].strip()
        sec_name = settings["secretaryName"].strip()
        pres_phone = format_phone_display(settings.get("presidentPhone", ""))
        sec_phone = format_phone_display(settings.get("secretaryPhone", ""))
        if pres_phone and sec_phone:
            new_content = re.sub(
                r"contact President [^()]+ \([^)]+\) and Secretary [^()]+ \([^)]+\)",
                lambda _: (
                    f"contact President {pres_name} ({pres_phone}) "
                    f"and Secretary {sec_name} ({sec_phone})"
                ),
                new_content,
            )

    if settings.get("email"):
        email = settings["email"].strip()
        new_content = re.sub(
            r"email [A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}, or contact President",
            lambda _: f"email {email}, or contact President",
            new_content,
        )

    return new_content


def _replace_attr(tag: str, attr: str, value: str) -> str:
    escaped = (
        value.replace("&", "&amp;")
        .replace("<", "&lt;")
        .replace(">", "&gt;")
        .replace('"', "&quot;")
    )
    pattern = re.compile(rf'(?<=\s){re.escape(attr)}="[^"]*"')
    if pattern.search(tag):
        return pattern.sub(lambda _: f'{attr}="{escaped}"', tag, count=1)
    return tag


def update_index_html(
    content: str,
    settings: dict[str, Any],
    gallery_count: int,
) -> str:
    out = content

    # Update text nodes wired with data-setting-text (OB names and address)
    for key in ("presidentName", "secretaryName", "address"):
        val = settings.get(key)
        if not val:
            continue
        escaped_text = html.escape(str(val).strip(), quote=False)
        out = re.sub(
            rf'(<[a-z0-9]+\b[^>]*\bdata-setting-text="{re.escape(key)}"[^>]*>)[^<]*(</[a-z0-9]+>)',
            lambda m, t=escaped_text: f"{m.group(1)}{t}{m.group(2)}",
            out,
        )

    # Update phone href, display text, and copy button metadata
    for role_key, name_key in (
        ("presidentPhone", "presidentName"),
        ("secretaryPhone", "secretaryName"),
    ):
        phone = settings.get(role_key)
        if phone:
            href_val = f"tel:{normalize_phone_href(str(phone))}"
            copy_val = normalize_phone_href(str(phone))
            display_val = html.escape(format_phone_display(str(phone)), quote=False)

            def _repl_phone_anchor(m: re.Match[str], h: str = href_val, d: str = display_val) -> str:
                open_tag = _replace_attr(m.group(1), "href", h)
                return f"{open_tag}{d}{m.group(2)}"

            out = re.sub(
                rf'(<a\b[^>]*\bdata-setting-phone="{re.escape(role_key)}"[^>]*>)[^<]*(</a>)',
                _repl_phone_anchor,
                out,
            )

            def _repl_copy_btn(
                m: re.Match[str],
                cv: str = copy_val,
                nk: str = name_key,
            ) -> str:
                tag = _replace_attr(m.group(0), "data-copy", cv)
                name = str(settings.get(nk, "")).strip()
                if name:
                    tag = _replace_attr(tag, "data-copy-label", f"{name}'s number")
                return tag

            out = re.sub(
                rf'<button\b[^>]*\bdata-setting-copy="{re.escape(role_key)}"[^>]*>',
                _repl_copy_btn,
                out,
            )

    # Update email links, copy buttons, and display text
    email = settings.get("email")
    if email:
        email_str = str(email).strip()
        email_text = html.escape(email_str, quote=False)
        out = re.sub(
            r'(<a\b[^>]*\bdata-setting-email="email"[^>]*>)[^<]*(</a>)',
            lambda m: f'{_replace_attr(m.group(1), "href", f"mailto:{email_str}")}{email_text}{m.group(2)}',
            out,
        )
        out = re.sub(
            r'<button\b[^>]*\bdata-setting-copy="email"[^>]*>',
            lambda m: _replace_attr(m.group(0), "data-copy", email_str),
            out,
        )

    # Update uploaded image srcs wired with data-setting-src
    for img_key in ("emblemSrc", "roscLogoSrc", "dastakLogoSrc", "bannerSrc"):
        img_src = settings.get(img_key)
        if not img_src:
            continue
        out = re.sub(
            rf'<img\b[^>]*\bdata-setting-src="{re.escape(img_key)}"[^>]*>',
            lambda m, s=str(img_src).strip(): _replace_attr(m.group(0), "src", s),
            out,
        )

    # Update static gallery counts
    out = re.sub(r"Explore \d+ Official Posts", f"Explore {gallery_count} Official Posts", out)
    out = re.sub(
        r"\d+ uncropped photographs, posters, memorandums, and press statements",
        f"{gallery_count} uncropped photographs, posters, memorandums, and press statements",
        out,
    )
    out = re.sub(r'data-gfilter="all">All \(\d+\)</button>', f'data-gfilter="all">All ({gallery_count})</button>', out)
    out = re.sub(r"Showing \d+ of \d+ plates", f"Showing {gallery_count} of {gallery_count} plates", out)
    out = re.sub(
        r'(id="lightbox-counter">01 / )\d+(</span>)',
        rf"\g<1>{gallery_count:02d}\g<2>",
        out,
    )

    return out


def update_seed_data(
    seed_data: dict[str, Any],
    settings: dict[str, Any],
    gallery_items: list[dict[str, Any]],
) -> dict[str, Any]:
    seed_data["GALLERY"] = gallery_items
    if settings:
        merged_settings = dict(seed_data.get("SITE_SETTINGS", {}))
        merged_settings.update(settings)
        seed_data["SITE_SETTINGS"] = merged_settings

    if settings.get("presidentName") and settings.get("secretaryName"):
        pres_name = settings["presidentName"].strip()
        sec_name = settings["secretaryName"].strip()
        pres_phone = format_phone_display(settings.get("presidentPhone", ""))
        sec_phone = format_phone_display(settings.get("secretaryPhone", ""))
        for parcha in seed_data.get("PARCHAS", []):
            if parcha.get("id") == "p-03" and isinstance(parcha.get("body"), list):
                updated_body = []
                for line in parcha["body"]:
                    if pres_phone and sec_phone:
                        line = re.sub(
                            r"contact President [^()]+ \([^)]+\) and Secretary [^()]+ \([^)]+\)",
                            lambda _: (
                                f"contact President {pres_name} ({pres_phone}) "
                                f"and Secretary {sec_name} ({sec_phone})"
                            ),
                            line,
                        )
                    if settings.get("email"):
                        email = settings["email"].strip()
                        line = re.sub(
                            r"email [A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}, or contact President",
                            lambda _: f"email {email}, or contact President",
                            line,
                        )
                    updated_body.append(line)
                parcha["body"] = updated_body
    return seed_data


def main() -> int:
    parser = argparse.ArgumentParser(
        description="Export Office Bearers and gallery items from SQLite into static frontend files."
    )
    parser.add_argument("--db", type=Path, default=DEFAULT_DB, help=f"Path to SQLite DB (default: {DEFAULT_DB})")
    parser.add_argument(
        "--uploads",
        type=Path,
        default=DEFAULT_UPLOADS,
        help=f"Path to local uploads directory (default: {DEFAULT_UPLOADS})",
    )
    parser.add_argument("--dry-run", action="store_true", help="Show what would be updated without writing files.")
    args = parser.parse_args()

    try:
        raw_settings, raw_gallery = load_from_db(args.db)
    except Exception as exc:
        print(f"Error: {exc}", file=sys.stderr)
        return 1

    copied_uploads: list[str] = []
    gallery_items: list[dict[str, Any]] = []
    for item in raw_gallery:
        new_item = dict(item)
        new_item["src"] = copy_upload_if_needed(new_item["src"], args.uploads, args.dry_run, copied_uploads)
        gallery_items.append(new_item)

    settings = dict(raw_settings)
    for img_key in ("emblemSrc", "roscLogoSrc", "dastakLogoSrc", "bannerSrc"):
        if settings.get(img_key):
            settings[img_key] = copy_upload_if_needed(
                str(settings[img_key]), args.uploads, args.dry_run, copied_uploads
            )

    modified: list[str] = []

    app_js_orig = APP_JS_PATH.read_text(encoding="utf-8")
    app_js_next = update_app_js(app_js_orig, settings, gallery_items)
    if app_js_next != app_js_orig:
        if not args.dry_run:
            APP_JS_PATH.write_text(app_js_next, encoding="utf-8")
        modified.append("app.js")

    index_orig = INDEX_HTML_PATH.read_text(encoding="utf-8")
    index_next = update_index_html(index_orig, settings, len(gallery_items))
    if index_next != index_orig:
        if not args.dry_run:
            INDEX_HTML_PATH.write_text(index_next, encoding="utf-8")
        modified.append("index.html")

    seed_orig = SEED_JSON_PATH.read_text(encoding="utf-8")
    seed_data = update_seed_data(json.loads(seed_orig), settings, gallery_items)
    seed_next = json.dumps(seed_data, indent=2, ensure_ascii=False) + "\n"
    if seed_next != seed_orig:
        if not args.dry_run:
            SEED_JSON_PATH.write_text(seed_next, encoding="utf-8")
        modified.append("backend/seed_data.json")

    mode = "Dry run complete" if args.dry_run else "Export complete"
    print(f"{mode}:")
    if settings:
        print(
            f"  Office Bearers: President={settings.get('presidentName', '-')}"
            f" ({format_phone_display(str(settings.get('presidentPhone', '-')))}), "
            f"Secretary={settings.get('secretaryName', '-')}"
            f" ({format_phone_display(str(settings.get('secretaryPhone', '-')))})"
        )
    print(f"  Gallery items:  {len(gallery_items)}")
    print(f"  Uploads copied: {len(copied_uploads)}" + (f" ({', '.join(copied_uploads)})" if copied_uploads else ""))
    print(f"  Files updated:  {', '.join(modified) if modified else 'none (already up to date)'}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
