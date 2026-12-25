# SFI JNU Unit Website

Static website for the **Students' Federation of India (SFI) — Jawaharlal Nehru University (JNU) Unit**, built with [Eleventy](https://www.11ty.dev/) from editable JSON files in `content/` and configured for [Pages CMS](https://pagescms.org/) (`.pages.yml`).

- **Live site (GitHub Pages):** https://sudh12345.github.io/sfi-jnu-website/
- **Setup, switch/rollback & QA docs:** [`docs/phase-2-guide.md`](docs/phase-2-guide.md)
- **Content source audit (for unit approval):** [`docs/content_audit.md`](docs/content_audit.md)

---

## How Content Works (Single Source of Truth)

All visible text, links, images, section ordering, show/hide toggles, theme colours, SEO tags, and privacy page copy live in **20 JSON files** under `content/`:

| Group | Files |
| --- | --- |
| **Content** | `events.json`, `statements.json`, `gallery.json`, `campaigns.json`, `collectives.json`, `history.json` |
| **Home** | `hero.json`, `about.json`, `charter.json`, `stats.json`, `ticker.json` |
| **Site** | `site.json`, `contacts.json`, `sections.json`, `navigation.json`, `footer.json`, `privacy.json` |
| **Settings** | `seo.json`, `theme.json`, `ui.json` |

HTML templates (`src/`) and JavaScript (`src/js/app.js`) contain layout and interactivity only — no hardcoded copy or localhost API calls.

### Editing without code (Pages CMS)
1. Open [app.pagescms.org](https://app.pagescms.org), connect **`sudh12345/sfi-jnu-website`**, and invite unit editors by email.
2. All 20 `content/*.json` files appear under plain menu names (`Content — ...`, `Home — ...`, `Site — ...`, `Settings — ...`).
3. Turn off **"Show on website"** on any item to keep it as a hidden draft. Drag items to reorder.
4. **Events** use a plain date picker (`YYYY-MM-DD`) and optional 24-hour IST start/end times (`HH:MM`). Slug IDs, display dates, and UTC `.ics` calendar fields are generated automatically during the build (`src/lib/normalize.js`).
5. **Stats** animate straight from the visible value you type (for example `99K+`, `21.5K+`, `1,250+`, `1970`).
6. **Phone numbers** generate tap-to-call (`tel:`) and copy values automatically from the single `Phone number` field.
7. **Social icons** are picked automatically from the profile URL (Instagram, Facebook, X, YouTube, WhatsApp, or a generic globe icon).
8. **Categories are fixed** in Pages CMS dropdowns so they always match the site filter tabs:
   - Events organisers: `SFI JNU`, `JNUSU`, `RoSC`, `Dastak`
   - Statements categories: `Statement`, `Education`, `Primer`
   - Gallery categories: `Marches`, `Events`, `Statements`, `Posters`
   - Campaigns topics: `Welfare`, `Academics`, `Social Justice`, `Culture`
   *(Adding a new category tab requires updating both `content/*.json` and `.pages.yml`.)*

---

## Important Privacy Note on Photo Uploads (EXIF / GPS)

**Pages CMS commits uploaded photos directly to GitHub before any build runs.** Pages CMS does not strip camera EXIF/GPS metadata on upload.

- On a **public GitHub repository**, any raw geotagged photo committed into `assets/uploads/` remains visible in public git history even if removed later or stripped in `_site/`.
- Our build (`scripts/optimize-images.mjs`) resizes uploaded images to max `1600px` wide, compresses them, auto-orients them, and strips EXIF/GPS inside `_site/assets/uploads/`.
- Our validator (`scripts/validate-content.mjs`) **fails the build** if any file in `assets/uploads/` contains raw EXIF/GPS metadata, so accidental raw uploads are caught right away — though stripping metadata beforehand is still essential on a public repo.
- **Before uploading from a phone:** turn off camera location tagging, or share the photo through WhatsApp/Signal or take a screenshot first (which strips metadata automatically).
- If you need a hard technical guarantee that raw uploads are never public, keep the repository **private** (note: GitHub Pages for private repos requires a paid GitHub plan, or hosting on a platform like Cloudflare Pages / Netlify that deploys private repos on a free tier).

---

## Local Development & Build

Requires Node.js 22+.

```bash
npm ci
npm run build      # validate content -> Eleventy build -> optimize uploaded images
npm run dev        # local Eleventy server on http://localhost:8080
npm run validate   # validate content/*.json and assets/uploads/ only
npm run clean      # remove _site/
```

If any JSON file is malformed, an image is missing, an event date is invalid, a URL is unsafe, or an uploaded file in `assets/uploads/` contains raw EXIF metadata, `npm run build` fails with a plain-English message so the previous live site stays online.

---

## Deployment & Rollback (GitHub Pages)

- **Deploy workflow:** [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml) runs **only on `refs/heads/main`** and publishes `_site/` to GitHub Pages.
- **CI workflow:** [`.github/workflows/ci.yml`](.github/workflows/ci.yml) runs `npm ci && npm run build` and legacy backend tests on every push and PR.
- **Current live branch:** GitHub Pages is currently configured to serve the legacy **`gh-pages`** branch (`97f476c`). After merging to `main`, switch **Settings → Pages → Source** to **GitHub Actions**. To roll back, switch Source back to **`gh-pages` / `/ (root)`**.

See [`docs/phase-2-guide.md`](docs/phase-2-guide.md) for full details and screenshot comparisons.

---

## Legacy Files (Kept Temporarily)

`backend/`, `admin.html`, `admin.css`, `admin.js`, `render.yaml`, `scripts/export_static.py`, and the footer `"Admin Console"` link are **temporarily kept** until the unit finishes a live Pages CMS phone test. They are not used by the Eleventy build and are scheduled for removal once Pages CMS is confirmed working.

## Official Channels
- Membership Form: https://docs.google.com/forms/d/e/1FAIpQLSeCUGpux9UXDgDKb3yVSjzxef4VRsf_WY5mG1mTgFbfBOYFQA/viewform
- Instagram: https://www.instagram.com/sfijnuunit/
- Facebook: https://www.facebook.com/sfijnuunit/
- WhatsApp Channel: https://whatsapp.com/channel/0029VanLB0I3GJOxJJmZxg0x
- X (Twitter): https://x.com/sfijnuunit
- YouTube: https://youtube.com/@sfijnuunit2023
- RoSC: https://www.instagram.com/roscjnu/
- Dastak JNU: https://www.instagram.com/dastakjnu/
