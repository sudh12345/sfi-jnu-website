# SFI JNU Unit Website

Static website for the **Students' Federation of India (SFI) — Jawaharlal Nehru University (JNU) Unit**, built with [Eleventy](https://www.11ty.dev/) from editable JSON files in `content/` and managed with [Pages CMS](https://pagescms.org/) (`.pages.yml`).

- **Live site (GitHub Pages):** https://sudh12345.github.io/sfi-jnu-website/
- **Deployment & rollback guide:** [`docs/phase-2-guide.md`](docs/phase-2-guide.md)
- **Content source audit (for unit review):** [`docs/content_audit.md`](docs/content_audit.md)

## Pages
- `index.html` — Hero, single Join button, latest 3 statements, upcoming events (hidden automatically when none are scheduled), campaigns, short about + collectives, and contact details.
- `statements.html` — Full list of statements, pamphlets, and notes with category filters.
- `history.html` — History timeline with period filters, milestones, and 2006 survey bars.
- `gallery.html` — Photos and posters with category filters, search, and zoom lightbox.
- `privacy.html` — Static site privacy policy.

## Content (`content/*.json` — 18 files)
All visible copy, links, images, colours, and home section ordering live in `content/`:
- **Content:** `events.json`, `statements.json`, `gallery.json`, `campaigns.json`, `collectives.json`, `history.json`
- **Home:** `hero.json`, `about.json`, `charter.json`
- **Site:** `site.json`, `contacts.json`, `sections.json`, `navigation.json`, `footer.json`, `privacy.json`
- **Settings:** `seo.json`, `theme.json`, `ui.json`

### Editing in Pages CMS
- Open [app.pagescms.org](https://app.pagescms.org) and select **`sudh12345/sfi-jnu-website`**.
- Turn off **"Show on website"** to keep any item as a draft. Drag items to reorder.
- **Events** use a plain date picker (`YYYY-MM-DD`) and optional 24-hour IST times (`HH:MM`). Slug IDs and `.ics` calendar files are generated automatically during the build.
- **Phone numbers** generate tap-to-call (`tel:`) and copy values from the single `Phone number` field.
- **Uploaded photos** go to `assets/uploads/` and are automatically resized (max `1600px` wide) and compressed during the build (`scripts/optimize-images.mjs`). Originals are kept in `assets/uploads/` (including any camera metadata).
- **Categories are fixed** in Pages CMS dropdowns (`SFI JNU`/`JNUSU`/`RoSC`/`Dastak`, `Statement`/`Education`/`Primer`, `Marches`/`Events`/`Statements`/`Posters`, `Welfare`/`Academics`/`Social Justice`/`Culture`). Updating a category requires editing both `content/*.json` and `.pages.yml`.

## Local Development
Requires Node.js 22+.

```bash
npm ci
npm run build      # validate content -> Eleventy build -> resize & compress uploads
npm run dev        # local server on http://localhost:8080
npm run validate   # validate content/*.json only
npm run clean      # remove _site/
```

## Deployment & Rollback
- `.github/workflows/deploy.yml` runs **only on `refs/heads/main`** and deploys `_site/` to GitHub Pages.
- `.github/workflows/ci.yml` runs `npm ci && npm run build` on every push and PR.
- GitHub Pages is currently serving legacy branch `gh-pages` (`97f476c`). After merging to `main`, switch **Settings → Pages → Source** to **GitHub Actions**. To roll back, switch back to **`gh-pages` / `/ (root)`**.
