"""Pydantic v2 schemas for API requests and responses."""

from __future__ import annotations

import re
from typing import Literal
from urllib.parse import urlparse

from pydantic import BaseModel, Field, field_validator

from .config import ADMIN_PASSWORD_MIN_LENGTH

EMAIL_RE = re.compile(r"^[^\s@]+@[^\s@]+\.[^\s@]+$")
SLUG_RE = re.compile(r"^[a-z0-9][a-z0-9_-]{1,63}$")
ICS_DATE_RE = re.compile(r"^\d{8}T\d{6}Z?$")

MembershipStatus = Literal["new", "contacted", "approved", "archived"]
CampaignCategory = Literal["welfare", "academics", "justice", "culture"]
GalleryCategory = Literal["marches", "events", "statements", "posters"]
ParchaTopic = Literal["Statement", "Education", "Primer"]


def _validate_safe_link(value: str | None, *, allow_hash: bool = True) -> str | None:
    if value is None:
        return None
    s = value.strip()
    if not s:
        return None
    if allow_hash and s.startswith("#"):
        return s
    if s.startswith(("assets/", "uploads/")) and ".." not in s and "\\" not in s:
        return s
    parsed = urlparse(s)
    if parsed.scheme in {"http", "https"} and parsed.netloc:
        return s
    raise ValueError("URL must use http(s), an anchor (#...), or a safe relative assets/ or uploads/ path.")


def _validate_media_path(value: str | None) -> str | None:
    if value is None:
        return None
    s = value.strip()
    if not s:
        return None
    if s.startswith(("assets/", "uploads/")) and ".." not in s and "\\" not in s:
        return s
    parsed = urlparse(s)
    if parsed.scheme in {"http", "https"} and parsed.netloc:
        return s
    raise ValueError("Image path must start with assets/, uploads/, or https:// (no '..' traversal).")


class MembershipCreate(BaseModel):
    fullName: str = Field(..., min_length=2, max_length=120)
    email: str = Field(..., min_length=5, max_length=160)
    phone: str | None = Field(default=None, max_length=30)
    programme: str = Field(..., min_length=1, max_length=80)
    school: str = Field(..., min_length=1, max_length=80)
    interests: list[str] = Field(default_factory=list, max_length=10)
    message: str | None = Field(default="", max_length=2000)

    @field_validator("fullName", "programme", "school", mode="before")
    @classmethod
    def strip_text(cls, v: object) -> object:
        return v.strip() if isinstance(v, str) else v

    @field_validator("email")
    @classmethod
    def check_email(cls, v: str) -> str:
        val = v.strip().lower()
        if not EMAIL_RE.match(val):
            raise ValueError("Please enter a valid email address.")
        return val

    @field_validator("interests")
    @classmethod
    def clean_interests(cls, items: list[str]) -> list[str]:
        return [s.strip()[:60] for s in items if isinstance(s, str) and s.strip()]

    @field_validator("phone", mode="before")
    @classmethod
    def clean_phone(cls, v: object) -> str | None:
        if v is None:
            return None
        s = str(v).strip()
        return s or None

    @field_validator("message", mode="before")
    @classmethod
    def clean_message(cls, v: object) -> str:
        return str(v).strip() if v is not None else ""


class MembershipUpdate(BaseModel):
    status: MembershipStatus | None = None
    admin_notes: str | None = Field(default=None, max_length=2000)


class RsvpRequest(BaseModel):
    client_id: str = Field(..., min_length=8, max_length=128)
    action: Literal["toggle", "save", "remove"] = "toggle"

    @field_validator("client_id")
    @classmethod
    def validate_client_id(cls, v: str) -> str:
        val = v.strip()
        if not re.match(r"^[a-zA-Z0-9_-]{8,128}$", val):
            raise ValueError("Invalid client_id format.")
        return val


class LoginRequest(BaseModel):
    username: str = Field(..., min_length=1, max_length=80)
    password: str = Field(..., min_length=1, max_length=200)


class PasswordChangeRequest(BaseModel):
    current_password: str = Field(..., min_length=1, max_length=200)
    new_password: str = Field(..., min_length=ADMIN_PASSWORD_MIN_LENGTH, max_length=200)


class CampaignPayload(BaseModel):
    id: str = Field(..., min_length=2, max_length=64)
    index: str = Field(default="01", min_length=1, max_length=8)
    category: CampaignCategory
    categoryLabel: str = Field(..., min_length=2, max_length=60)
    thumb: str = Field(..., min_length=1, max_length=300)
    title: str = Field(..., min_length=2, max_length=160)
    summary: str = Field(..., min_length=2, max_length=500)
    details: list[str] = Field(default_factory=list, max_length=20)
    sort_order: int = 0

    @field_validator("id")
    @classmethod
    def check_slug(cls, v: str) -> str:
        val = v.strip().lower()
        if not SLUG_RE.match(val):
            raise ValueError("ID must be lowercase letters, numbers, hyphens, or underscores.")
        return val

    @field_validator("thumb")
    @classmethod
    def check_thumb(cls, v: str) -> str:
        return _validate_media_path(v) or ""


class GalleryPayload(BaseModel):
    src: str = Field(..., min_length=1, max_length=300)
    category: GalleryCategory
    tag: str = Field(..., min_length=2, max_length=80)
    title: str = Field(..., min_length=2, max_length=180)
    caption: str = Field(..., min_length=2, max_length=600)
    url: str | None = Field(default=None, max_length=400)
    linkLabel: str | None = Field(default=None, max_length=80)
    sort_order: int = 0

    @field_validator("src")
    @classmethod
    def check_src(cls, v: str) -> str:
        return _validate_media_path(v) or ""

    @field_validator("url")
    @classmethod
    def check_url(cls, v: str | None) -> str | None:
        return _validate_safe_link(v, allow_hash=False)


class ParchaPayload(BaseModel):
    id: str = Field(..., min_length=2, max_length=64)
    date: str = Field(..., min_length=1, max_length=60)
    topic: ParchaTopic
    title: str = Field(..., min_length=2, max_length=200)
    summary: str = Field(..., min_length=2, max_length=600)
    imageSrc: str | None = Field(default=None, max_length=300)
    body: list[str] = Field(default_factory=list, min_length=1, max_length=50)
    externalUrl: str | None = Field(default=None, max_length=400)
    externalLabel: str | None = Field(default=None, max_length=80)
    sort_order: int = 0

    @field_validator("id")
    @classmethod
    def check_slug(cls, v: str) -> str:
        val = v.strip().lower()
        if not SLUG_RE.match(val):
            raise ValueError("ID must be lowercase letters, numbers, hyphens, or underscores.")
        return val

    @field_validator("imageSrc")
    @classmethod
    def check_img(cls, v: str | None) -> str | None:
        return _validate_media_path(v)

    @field_validator("externalUrl")
    @classmethod
    def check_ext_url(cls, v: str | None) -> str | None:
        return _validate_safe_link(v, allow_hash=True)


class EventPayload(BaseModel):
    id: str = Field(..., min_length=2, max_length=64)
    organiser: str = Field(..., min_length=2, max_length=40)
    day: str = Field(..., min_length=1, max_length=4)
    month: str = Field(..., min_length=3, max_length=12)
    year: int = Field(..., ge=1966, le=2100)
    isoDate: str = Field(..., min_length=8, max_length=32)
    isoEnd: str = Field(..., min_length=8, max_length=32)
    type: str = Field(..., min_length=2, max_length=80)
    title: str = Field(..., min_length=2, max_length=200)
    venue: str = Field(..., min_length=2, max_length=200)
    description: str = Field(..., min_length=2, max_length=1000)
    baseCount: int = Field(default=0, ge=0, le=100000)
    sort_order: int = 0

    @field_validator("id")
    @classmethod
    def check_slug(cls, v: str) -> str:
        val = v.strip().lower()
        if not SLUG_RE.match(val):
            raise ValueError("ID must be lowercase letters, numbers, hyphens, or underscores.")
        return val

    @field_validator("isoDate", "isoEnd")
    @classmethod
    def check_ics_date(cls, v: str) -> str:
        val = v.strip()
        if not ICS_DATE_RE.match(val):
            raise ValueError("ICS timestamp must match YYYYMMDDTHHMMSS (optional trailing Z).")
        return val


class HistoryUpdate(BaseModel):
    year: str = Field(..., min_length=2, max_length=32)
    eraLabel: str = Field(..., min_length=2, max_length=80)
    statValue: str = Field(..., min_length=1, max_length=60)
    statLabel: str = Field(..., min_length=2, max_length=240)
    title: str = Field(..., min_length=2, max_length=200)
    paragraphs: list[str] = Field(..., min_length=1, max_length=30)
    facts: list[str] = Field(default_factory=list, max_length=20)
    survey: list[dict] | None = None


class CharterUpdate(BaseModel):
    eyebrow: str = Field(..., min_length=2, max_length=120)
    title: str = Field(..., min_length=2, max_length=160)
    meta: str = Field(..., min_length=2, max_length=200)
    paragraphs: list[str] = Field(..., min_length=1, max_length=20)
    bullets: list[str] = Field(..., min_length=1, max_length=30)


class SiteSettingsUpdate(BaseModel):
    unitName: str = Field(..., min_length=2, max_length=120)
    presidentName: str = Field(..., min_length=1, max_length=80)
    presidentPhone: str = Field(..., min_length=6, max_length=30)
    secretaryName: str = Field(..., min_length=1, max_length=80)
    secretaryPhone: str = Field(..., min_length=6, max_length=30)
    email: str = Field(..., min_length=5, max_length=160)
    address: str = Field(..., min_length=5, max_length=240)
    membershipUrl: str = Field(..., min_length=1, max_length=400)
    instagramUrl: str = Field(..., min_length=1, max_length=400)
    facebookUrl: str = Field(..., min_length=1, max_length=400)
    xUrl: str = Field(..., min_length=1, max_length=400)
    youtubeUrl: str = Field(..., min_length=1, max_length=400)
    whatsappUrl: str = Field(..., min_length=1, max_length=400)
    roscUrl: str = Field(..., min_length=1, max_length=400)
    dastakUrl: str = Field(..., min_length=1, max_length=400)
    nationalUrl: str = Field(..., min_length=1, max_length=400)
    emblemSrc: str = Field(..., min_length=1, max_length=300)
    roscLogoSrc: str = Field(..., min_length=1, max_length=300)
    dastakLogoSrc: str = Field(..., min_length=1, max_length=300)
    bannerSrc: str = Field(..., min_length=1, max_length=300)

    @field_validator(
        "membershipUrl",
        "instagramUrl",
        "facebookUrl",
        "xUrl",
        "youtubeUrl",
        "whatsappUrl",
        "roscUrl",
        "dastakUrl",
        "nationalUrl",
    )
    @classmethod
    def validate_public_url(cls, value: str) -> str:
        result = _validate_safe_link(value, allow_hash=False)
        if not result or not result.startswith(("http://", "https://")):
            raise ValueError("Public links must use http:// or https://.")
        return result

    @field_validator("emblemSrc", "roscLogoSrc", "dastakLogoSrc", "bannerSrc")
    @classmethod
    def validate_media_src(cls, value: str) -> str:
        result = _validate_media_path(value)
        if not result:
            raise ValueError("Media path is required.")
        return result

    @field_validator("email")
    @classmethod
    def validate_settings_email(cls, value: str) -> str:
        result = value.strip().lower()
        if not EMAIL_RE.match(result):
            raise ValueError("Please enter a valid email address.")
        return result
