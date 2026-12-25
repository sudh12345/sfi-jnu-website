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
- Official Membership Form: https://docs.google.com/forms/d/e/1FAIpQLSeCUGpux9UXDgDKb3yVSjzxef4VRsf_WY5mG1mTgFbfBOYFQA/viewform
- SFI JNU Instagram: https://www.instagram.com/sfijnuunit/
- SFI JNU Facebook (99K+ followers): https://www.facebook.com/sfijnuunit/
- SFI JNU WhatsApp Channel: https://whatsapp.com/channel/0029VanLB0I3GJOxJJmZxg0x
- SFI JNU X (Twitter): https://x.com/sfijnuunit
- SFI JNU YouTube: https://youtube.com/@sfijnuunit2023
- RoSC (Red October Study Circle): https://www.instagram.com/roscjnu/
- Dastak JNU (Cultural Forum): https://www.instagram.com/dastakjnu/

## Run Locally

### Full Stack (Website + FastAPI/SQLite Backend + Admin Console)
1. Install backend dependencies:
   ```bash
   pip install -r backend/requirements.txt
   ```
2. Create a local `.env` file from the template and set a **strong `ADMIN_PASSWORD`** (minimum 12 characters). There is **no default password** — startup will fail on a fresh database if `ADMIN_PASSWORD` is missing or too short:
   ```bash
   cp .env.example .env
   python3 -c "import secrets; print(secrets.token_urlsafe(24))"
   # Paste the generated value into ADMIN_PASSWORD= in .env
   ```
3. Start the server:
   ```bash
   uvicorn backend.main:app --reload --port 8000
   ```

- **Main Website:** `http://localhost:8000/`
- **Admin Console:** `http://localhost:8000/admin` (sign in with `ADMIN_USERNAME` and the `ADMIN_PASSWORD` you configured)
- **Interactive API Docs (Swagger):** `http://localhost:8000/docs` (enabled in development, disabled when `ENABLE_API_DOCS=false`)
- **SQLite Database & Uploads:** auto-created on first startup under `backend/data/sfi_jnu.db` and `backend/data/uploads/` (gitignored)

### Static-Only Hosting (GitHub Pages)
The public membership form uses the embedded Google Form directly, and `app.js` skips `/api/bootstrap` outside `localhost` / `127.0.0.1` / `[::1]` so GitHub Pages runs purely statically with zero failed API requests. To preview static files locally:
```bash
python3 -m http.server 8080
```

### Export Local Admin Edits to Static Files (GitHub Pages)
After updating Office Bearers (OBs) or gallery items in the local Admin Console (`http://localhost:8000/admin`), export the changes from your local SQLite database into `app.js`, `index.html`, and `backend/seed_data.json` (and copy any uploaded images from `backend/data/uploads/` into `assets/uploads/`):
```bash
python3 scripts/export_static.py
```
Optional flags:
- `--dry-run` — preview what would change without modifying any files
- `--db /path/to/sfi_jnu.db` — specify a custom SQLite database path
- `--uploads /path/to/uploads` — specify a custom local uploads directory

Then review `git diff`, commit, and push to GitHub so GitHub Pages publishes the updated static data and images.

## Environment Variables

| Variable | Default (Dev) | Production (Render) | Purpose |
| --- | --- | --- | --- |
| `APP_ENV` | `development` | `production` | Enables strict production CORS & security defaults |
| `ADMIN_USERNAME` | `admin` | `admin` | Initial admin username (used only when DB has no admin yet) |
| `ADMIN_PASSWORD` | *(required on fresh DB)* | `generateValue: true` | Initial admin password (**min 12 chars**; never overwritten on redeploy) |
| `SESSION_TTL_HOURS` | `12` | `12` | Bearer session token lifetime in hours |
| `LOGIN_RATE_LIMIT_MAX_ATTEMPTS` | `5` | `5` | Failed login limit per sliding window |
| `LOGIN_RATE_LIMIT_WINDOW_SECONDS` | `900` | `900` | Rate-limit window length in seconds (15 min) |
| `TRUST_PROXY_HEADERS` | `false` | `true` | Honor `X-Forwarded-For` from Render's reverse proxy for rate limiting |
| `ENABLE_API_DOCS` | `true` | `false` | Expose `/docs`, `/redoc`, and `/openapi.json` |
| `ALLOWED_ORIGINS` | local dev origins | *(empty = same-origin only)* | Comma-separated CORS origins (wildcards ignored in production) |
| `SFI_DATA_DIR` | `backend/data` | `/var/data` | Root directory for persistent data |
| `SFI_DB_PATH` | `backend/data/sfi_jnu.db` | `/var/data/sfi_jnu.db` | SQLite database file path |
| `SFI_UPLOAD_DIR` | `backend/data/uploads` | `/var/data/uploads` | Uploaded images directory |

## Secure Initial Admin Setup
- On startup, the backend checks whether any row exists in `admin_users`.
- **Fresh database:** It requires `ADMIN_PASSWORD` to be explicitly set and at least **12 characters** long. If missing or shorter, startup fails fast rather than creating a weak/default account.
- **Existing database:** `seed.py` never overwrites existing admin accounts or passwords. To rotate your password after first login, use **Admin Console → Settings → Change Admin Password** (which also revokes all previous sessions).
- **Secrets:** Passwords are hashed with `scrypt` (random 16-byte salt, constant-time comparison). Admin sessions use SHA-256-hashed opaque Bearer tokens stored in SQLite and kept in browser `sessionStorage` (no cookies, zero CSRF surface, `Cache-Control: no-store`).

## Deploy on Render (Blueprint)

> **Cost notice:** Free Render web services have ephemeral filesystems and **cannot** attach persistent disks, so SQLite data and uploaded images would be lost on restart/redeploy. The provided [`render.yaml`](render.yaml) uses a paid **0.5c-512mb** (legacy `starter`) web service with a **1 GB persistent disk** in the **Singapore** region:
> - Hobby workspace: **$0/month** (5 GB bandwidth & 500 build minutes/month included; overage $0.15/GB)
> - Web service (`0.5c-512mb` / Starter — 0.5 CPU, 512 MB RAM): **$7.00/month**
> - Persistent disk (1 GB SSD at `/var/data`): **$0.25/month**
> - **Estimated base cost:** **~$7.25/month** (plus bandwidth overages if exceeded)

### Manual Setup Steps
1. Merge the `deploy/render-full-stack` branch into `main` only when you are ready to deploy.
2. Sign in to [Render](https://render.com/), click **New → Blueprint**, and connect `sudh12345/sfi-jnu-website`.
3. Select the branch containing `render.yaml` and review the planned resources (`sfi-jnu-website`, region `singapore`, plan `0.5c-512mb`, disk `sfi-jnu-data` 1 GB at `/var/data`).
4. Confirm billing and apply the Blueprint. Render runs `pip install -r backend/requirements.txt` and starts `uvicorn backend.main:app --host 0.0.0.0 --port $PORT --workers 1`, verifying readiness via `GET /api/health`.
5. Note your generated free subdomain URL (`https://<service-name>.onrender.com`).

### Persistence & Backups
- SQLite DB lives at `/var/data/sfi_jnu.db` (with WAL mode and `schema_migrations` tracking applied schema versions safely across redeploys).
- Uploaded images live at `/var/data/uploads/` and are served from `/uploads/` with `X-Content-Type-Options: nosniff` and a restrictive CSP sandbox header.
- Existing database rows, admin credentials, and uploaded files are preserved across restarts and redeploys. Consider periodically downloading a backup of `/var/data/sfi_jnu.db` and `/var/data/uploads/` via Render Shell or disk snapshots.

### Accessing the Admin Dashboard & Generated Password
1. In the Render Dashboard, open the **sfi-jnu-website** service → **Environment**.
2. Locate **`ADMIN_PASSWORD`** (generated automatically via `generateValue: true`) and click the reveal/copy icon.
3. Visit `https://<your-service>.onrender.com/admin` and sign in with `ADMIN_USERNAME` (`admin`) and that password.
4. Change your password inside **Settings → Change Admin Password** if desired; your new password is saved securely in `/var/data/sfi_jnu.db` and won't be overwritten on redeploy.

### Updating & Redeploying
Because `render.yaml` sets `autoDeployTrigger: off`, pushes to GitHub will **not** deploy automatically:
1. Push your reviewed changes to the tracked branch (`main`).
2. In the Render Dashboard, open **sfi-jnu-website** → **Manual Deploy → Deploy latest commit**.
3. Render checks `/api/health` before completing the deploy. Note that services with an attached persistent disk experience a brief restart during cutover.

## Backend Overview (`backend/`)
- **Public API (`/api/*`):**
  - `GET /api/health` — liveness check verifying SQLite connectivity and upload directory access
  - `GET /api/bootstrap` — full site payload (dispatches, campaigns, gallery, parchas, events, history, charter)
  - `GET /api/campaigns`, `GET /api/gallery`, `GET /api/parchas`, `GET /api/events`, `GET /api/history`, `GET /api/charter`
  - `POST /api/events/{event_id}/rsvp` — persistent RSVP toggle with server-side counts
  - `GET /api/events/{event_id}/ics` — downloadable `.ics` calendar export
  - `POST /api/memberships` — validates and persists membership/interest submissions with a unique reference code (`SFI-YYYY-NNNN`)
- **Protected Admin API (`/api/admin/*`, Bearer session token, rate-limited login):**
  - `POST /api/admin/login`, `POST /api/admin/logout`, `GET /api/admin/me`, `POST /api/admin/change-password`
  - `GET /api/admin/overview` — live counts, top events by RSVP, school breakdown, recent submissions
  - `GET/PATCH/DELETE /api/admin/memberships` & `GET /api/admin/memberships/export.csv`
  - Full CRUD for `/api/admin/events`, `/api/admin/parchas`, `/api/admin/campaigns`, `/api/admin/gallery`
  - `PUT /api/admin/history/{id}`, `PUT /api/admin/charter`
  - `POST /api/admin/uploads` — validated image upload (JPG/PNG/WebP/GIF, magic-byte check, max 5 MB) served from `/uploads/`


