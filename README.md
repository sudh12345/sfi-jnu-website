# SFI JNU Unit — Official Website Build (Real Media)

Responsive website built for the **Students' Federation of India (SFI) — Jawaharlal Nehru University (JNU) Unit**, using **only real media** fetched from publicly accessible official posts on `@sfijnuunit` (X) and verified contact details from the unit's official WhatsApp Channel and letterhead. Zero AI-generated images remain in this project.

## Real Media Included (`assets/`)
- `logo-sfijnu.jpg` — Official red-and-white SFI JNU emblem (`@sfijnuunit` profile avatar)
- `logo-rosc.jpg` — Official **Red October Study Circle (RoSC)** logo (`@roscjnu`, uploaded 640×640 original)
- `logo-dastak.jpg` — Official **DASTAK JNU** cultural forum logo (`@dastakjnu`, uploaded 640×640 original)
- `banner-march.jpg` — Real student-teacher solidarity march banner (`@sfijnuunit` profile banner)
- `post-join.jpg` — Official **JOIN SFI JNU — Study & Struggle** poster with scannable QR codes (31 Oct 2026)
- `post-lecture.jpg` — **Mapping Inclusion** public lecture poster, SSS II (18 Aug 2026)
- `post-statement.jpg` — Official statement letterhead: *Hindutva Intimidation Cannot Be the Measure of Democracy* (14 Aug 2026)
- `post-independence.jpg` — 15th August Independence Day poster
- `post-history-thread.jpg` — Cover graphic for the 15 Aug 2026 historical thread
- `fb-bekhauf-azadi.jpg` — Bekhauf Azaadi March photograph (from official Facebook archive)
- `fb-save-democracy-march.jpg` — Save Democracy March poster, 6 Dec (Barak Hostel to North Gate)
- `fb-workers-march.jpg` — March of Over One Lakh Workers in Delhi poster
- `fb-workers-flags.jpg` — Wide red-flag solidarity rally photograph
- `fb-public-meeting.jpg` — Public Meeting poster: *The Indian Working Class's Challenge to the Neoliberal State* (29 Nov, Teflas)
- `fb-meeting-teflas.jpg` — Study & Struggle public meeting photo at Teflas
- `fb-tdor-vigil.jpg` — Candlelight Vigil poster — Transgender Day of Remembrance (20 Nov, Sabarmati Dhaba)
- `fb-books-in-hand.jpg` — Books in Hand Protest poster (19 Nov, Sabarmati Dhaba)
- `fb-campus-rally.jpg` — Campus solidarity march photograph
- `fb-hunger-strike-night.jpg` — Indefinite hunger strike night gathering at Sabarmati T-Point
- `fb-workers-solidarity.jpg` — Solidarity with protesting contract workers of JNU flyer
- `fb-reservation-statement.jpg` — Official PhD Prospectus 2026–27 reservation analysis
- `fb-sss3-memorandum.jpg` — Memorandum for microphone & smart board repair in SSS-3 Room 334
- `fb-delhi-air-statement.jpg` — *Who Has the Right to Breathe Clean Air?* Delhi AQI statement cover
- `fb-phd-helpdesk-2026.jpg` — Official SFI JNU 2026 PhD Admission Helpdesk poster
- `fb-mahaparinirvan.jpg` — Mahaparinirvan Diwas poster (Dr. B.R. Ambedkar, 6 Dec)

> **Note:** The 16 `fb-*.jpg` assets (3.08 MB total, web-optimized progressive JPEGs) were extracted from the uploaded official `facebook.com/sfijnuunit/` snapshot (`assets/(20+) Facebook.7z`). You can safely remove `assets/(20+) Facebook.7z` once you've verified everything if you want to reduce repository size. Instagram returned HTTP `429` when checked unauthenticated.

## Official Channels Wired In
- Official Membership Form: https://forms.gle/joGdgYzSRzpbCAcL7
- SFI JNU Instagram: https://www.instagram.com/sfijnuunit/
- SFI JNU Facebook (99K+ followers): https://www.facebook.com/sfijnuunit/
- SFI JNU WhatsApp Channel: https://whatsapp.com/channel/0029VanLB0I3GJOxJJmZxg0x
- SFI JNU X (Twitter): https://x.com/sfijnuunit
- SFI JNU YouTube: https://youtube.com/@sfijnuunit2023
- RoSC (Red October Study Circle): https://www.instagram.com/roscjnu/
- Dastak JNU (Cultural Forum): https://www.instagram.com/dastakjnu/

## Run Locally

### Full Stack (Website + Local FastAPI/SQLite Backend + Admin Console)
```bash
pip install -r backend/requirements.txt
cp .env.example .env   # Optional: set your own ADMIN_PASSWORD
uvicorn backend.main:app --reload --port 8000
```

- **Main Website:** `http://localhost:8000/`
- **Admin Console:** `http://localhost:8000/admin` (default local dev credentials: `admin` / `SfiJnu@1970` unless overridden by `ADMIN_PASSWORD` in `.env`)
- **Interactive API Docs (Swagger):** `http://localhost:8000/docs`
- **SQLite Database:** auto-created and seeded on first startup at `backend/data/sfi_jnu.db` (gitignored)

### Static-Only Preview (GitHub Pages Fallback)
The frontend automatically falls back to its built-in static content and `localStorage` if `/api/bootstrap` is unavailable:
```bash
python3 -m http.server 8080
```

## Backend Overview (`backend/`)
- **Public API (`/api/*`):**
  - `GET /api/health` — liveness & database check
  - `GET /api/bootstrap` — full site payload (dispatches, campaigns, gallery, parchas, events, history, charter)
  - `GET /api/campaigns`, `GET /api/gallery`, `GET /api/parchas`, `GET /api/events`, `GET /api/history`, `GET /api/charter`
  - `POST /api/events/{event_id}/rsvp` — persistent RSVP toggle with server-side counts
  - `GET /api/events/{event_id}/ics` — downloadable `.ics` calendar export
  - `POST /api/memberships` — validates and persists membership/interest submissions with a unique reference code (`SFI-YYYY-NNNN`)
- **Protected Admin API (`/api/admin/*`, Bearer session token):**
  - `POST /api/admin/login`, `POST /api/admin/logout`, `GET /api/admin/me`, `POST /api/admin/change-password`
  - `GET /api/admin/overview` — live counts, top events by RSVP, school breakdown, recent submissions
  - `GET/PATCH/DELETE /api/admin/memberships` & `GET /api/admin/memberships/export.csv`
  - Full CRUD for `/api/admin/events`, `/api/admin/parchas`, `/api/admin/campaigns`, `/api/admin/gallery`
  - `PUT /api/admin/history/{id}`, `PUT /api/admin/charter`
  - `POST /api/admin/uploads` — validated image upload (JPG/PNG/WebP/GIF, max 5 MB) served from `/uploads/`

