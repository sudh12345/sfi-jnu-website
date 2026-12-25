# Phase 2 Setup, Deployment & Verification Guide

## 1. Current GitHub Pages Setup (verified via GitHub API)
- **Live URL:** `https://sudh12345.github.io/sfi-jnu-website/` (HTTPS enforced)
- **Build type:** `legacy` (branch deploy, not Actions)
- **Publishing branch:** `gh-pages` (`/` root), currently at commit `97f476c` (*"Add SFI JNU 56 Years of Study, Struggle & Sacrifices chronicle"*)
- **`main` branch:** `4bb8a31` — **7 commits ahead of `gh-pages`** (so the Google Form embed, privacy page, SEO, and export script on `main` are not currently live).

## 2. How to Switch GitHub Pages to GitHub Actions
> Do this **only after** reviewing and merging this branch into `main`.

1. Merge the PR into `main`.
2. Open **Repository → Settings → Pages**.
3. Under **Build and deployment → Source**, change **Deploy from a branch** to **GitHub Actions**.
4. Wait ~1 minute for the **Deploy to GitHub Pages** workflow (`.github/workflows/deploy.yml`) to complete (it only runs when `github.ref == 'refs/heads/main'`).
5. Confirm `https://sudh12345.github.io/sfi-jnu-website/` and `/privacy.html` load cleanly.

### How to Roll Back Immediately
The `gh-pages` branch is **not deleted**. To roll back to the previous live site at any time:
1. Open **Repository → Settings → Pages**.
2. Change **Source** back to **Deploy from a branch**.
3. Select branch **`gh-pages`** and folder **`/ (root)`**, then click **Save**.
4. Wait ~30 seconds for GitHub Pages to switch back to `97f476c`.

## 3. Setting Up Pages CMS (`.pages.yml`)
1. Go to [app.pagescms.org](https://app.pagescms.org) and sign in with GitHub (or invite editors by email inside Pages CMS once the repo is connected).
2. Select **`sudh12345/sfi-jnu-website`** and branch **`main`** (or test first on `phase-1-single-source-of-truth`).
3. Pages CMS reads `.pages.yml` automatically and presents all 20 content files grouped under plain menu names:
   - **Content:** Events calendar, Statements & flyers, Photos & posters, Campaigns & demands, Collectives (RoSC & Dastak), History timeline
   - **Home:** Hero banner, About tabs, Unit charter popup, Follower numbers, Scrolling slogan strip
   - **Site:** Unit info & main images, Contacts & social links, Section order & headings, Navigation menu, Footer, Privacy page
   - **Settings:** Search & link previews, Colours & fonts, Button & popup labels
4. Technical fields (`id`, `panoramic`, `useBannerSetting`, `includeOfficeBearers`, `includeContactNote`, `useSocialChannels`, `anchor`, SEO boilerplate) are hidden.
   - **Stats** derive count-up animation directly from the visible `value` string (no hidden `countTarget`/`decimals`/`suffix`/`plain`).
   - **Contacts** derive `tel:` links and copy values directly from the single `phone` field (no hidden `phoneHref`), and social icons are inferred from the URL.
   - **Categories are fixed** in `.pages.yml` dropdowns (editable tab lists were removed from the CMS so dropdowns always match the site filter tabs; adding a new category requires updating both JSON and `.pages.yml`).
   - **Events** use a **date picker** and optional `HH:MM` time — slug IDs and UTC `.ics` calendar fields are computed automatically during build (`src/lib/normalize.js`).
5. **Photo uploads & EXIF/GPS privacy:** Pages CMS commits raw uploaded bytes directly to `assets/uploads/` **before** any build runs — it cannot strip EXIF/GPS before committing to a public GitHub repo. As defense in depth:
   - `scripts/validate-content.mjs` **fails the build** if any file in `assets/uploads/` contains raw EXIF/GPS metadata.
   - `scripts/optimize-images.mjs` resizes images wider than `1600px`, compresses them, auto-orients them, and strips EXIF/GPS inside `_site/assets/uploads/`.
   - Editors should disable camera location or upload a screenshot / WhatsApp / Signal copy so geotagged bytes never enter public git history (or move to a private repo if a hard guarantee is required).
6. `scripts/validate-content.mjs` runs before every build. Any bad date, missing image, unsafe URL, invalid colour, incomplete phone, raw EXIF upload, or broken JSON **aborts the build so the old live site stays online**.

## 4. Old (`main`) vs New (Eleventy) Comparison
Screenshots stored in `docs/screenshots/`:
- `old-desktop.png` vs `new-desktop.png` (1280×800)
- `old-phone.png` vs `new-phone.png` (390×844)
- `old-privacy.png` vs `new-privacy.png` (1280×800)

| Check | Old (`main` @ `4bb8a31`) | New (Eleventy `_site/`) | Difference |
| --- | --- | --- | --- |
| Desktop page height | `21,080px` | `21,080px` | **0px** (every section exact match) |
| Phone page height (`390×844`) | `47,021px` (55.7 screens) | `47,021px` (55.7 screens) | **0px** (every section exact match) |
| Phone horizontal overflow | `false` | `false` | None |
| Phone screenshot pixel diff | — | — | **0 / 329,160 pixels (0.000%)** |
| Desktop screenshot pixel diff | — | — | **684 / 1,024,000 pixels (0.067%)** — minor subpixel/progress-bar timing across Y bands 0/500/600/700 after pausing the hero slider |
| Privacy page (`privacy.html`) | Dark text on dark background (unreadable) | Dark text on `#fbf8f2` newsprint paper | **Intentional contrast fix** (`99.4%` pixels changed) |

## 5. Automated End-to-End Test Results (Phone Viewport `390×844`)
Simulated editor actions without touching code (reverted before committing so no fake data remains on the branch):
1. **Negative validation test:** Added event with invalid date `2027-02-30` → `npm run validate` **failed** (`Build aborted so the previous live site stays online.`).
2. **Text edit:** Updated `establishedLabel` in `content/site.json` → rendered in built HTML.
3. **Add event (plain fields only, no slug/ICS):** Added `date: "2027-01-20"`, `startTime: "17:30"`, `endTime: "19:00"`, `venue: "Teflas"` → build computed:
   - `id`: `"2027-01-20-test-event-plain-date-picker"`
   - Display: `20 JAN 2027`, `Teflas · 5:30 PM`
   - `.ics` UTC: `DTSTART:20270120T120000Z`, `DTEND:20270120T133000Z`
   - Screenshot: `docs/screenshots/phase2-test-phone-event.png`
4. **Photo upload simulation:** Placed a `2400×1600` (`786KB`) JPEG with camera EXIF metadata in `assets/uploads/` → build resized to `1600×1067`, compressed to **`193KB`** (75% smaller), stripped EXIF (`hasExif: false`), and bumped computed gallery count from `22` to `23`.
   - Screenshot: `docs/screenshots/phase2-test-phone-upload.png`

> **Before deleting `backend/`, `admin.*`, `render.yaml`, and `scripts/export_static.py`:** Connect `sudh12345/sfi-jnu-website` in Pages CMS, invite a non-coder editor, and run the real edit + event + phone photo upload test once via `app.pagescms.org`. Once confirmed live, those legacy files can be safely deleted (and the footer "Admin Console" link removed).
