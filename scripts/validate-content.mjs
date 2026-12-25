#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";

const ROOT = process.cwd();
const CONTENT_DIR = path.join(ROOT, "content");
const SECTIONS_DIR = path.join(ROOT, "src", "_includes", "sections");

const REQUIRED_FILES = [
  "site.json",
  "seo.json",
  "theme.json",
  "navigation.json",
  "sections.json",
  "hero.json",
  "ticker.json",
  "stats.json",
  "about.json",
  "history.json",
  "campaigns.json",
  "collectives.json",
  "gallery.json",
  "statements.json",
  "events.json",
  "contacts.json",
  "charter.json",
  "footer.json",
  "privacy.json",
  "ui.json",
];

const errors = [];
const warnings = [];
const data = {};

function err(file, msg) {
  errors.push(`[${file}] ${msg}`);
}

function isNonEmptyString(v) {
  return typeof v === "string" && v.trim().length > 0;
}

function checkSafeUrl(file, field, val, { allowEmpty = false } = {}) {
  if (!val) {
    if (!allowEmpty) err(file, `${field}: link cannot be empty.`);
    return;
  }
  if (typeof val !== "string") {
    err(file, `${field}: expected a web link (text), got ${typeof val}.`);
    return;
  }
  const s = val.trim();
  const lower = s.toLowerCase();
  if (lower.startsWith("javascript:") || lower.startsWith("vbscript:") || lower.startsWith("data:text/html")) {
    err(file, `${field}: unsafe URL scheme "${s.slice(0, 32)}".`);
    return;
  }
  const ok =
    s.startsWith("https://") ||
    s.startsWith("http://") ||
    s.startsWith("#") ||
    s.startsWith("mailto:") ||
    s.startsWith("tel:") ||
    s.startsWith("assets/") ||
    s.startsWith("/assets/") ||
    s.startsWith("data:image/svg+xml") ||
    /^[a-z0-9/_-]+\.(html|xml|txt)$/i.test(s);
  if (!ok) {
    warnings.push(`[${file}] ${field}: unusual URL "${s}". Double-check that this link works.`);
  }
}

function checkLocalImage(file, field, val, { allowEmpty = false } = {}) {
  if (!val) {
    if (!allowEmpty) err(file, `${field}: image path is required.`);
    return;
  }
  if (typeof val !== "string") {
    err(file, `${field}: expected an image path, got ${typeof val}.`);
    return;
  }
  const cleaned = val.trim().replace(/^\/+/, "");
  if (cleaned.startsWith("https://") || cleaned.startsWith("http://")) return;
  if (cleaned.startsWith("data:image/svg+xml")) return;
  if (cleaned.includes("..")) {
    err(file, `${field}: image path cannot contain "..".`);
    return;
  }
  const abs = path.join(ROOT, cleaned);
  if (!fs.existsSync(abs)) {
    err(file, `${field}: image file not found at "${cleaned}". Upload the image or pick an existing file.`);
  }
}

function checkDate(file, field, val) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(val)) {
    err(file, `${field}: expected YYYY-MM-DD date, got "${val}".`);
    return;
  }
  const [y, m, d] = val.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  if (dt.getUTCFullYear() !== y || dt.getUTCMonth() !== m - 1 || dt.getUTCDate() !== d) {
    err(file, `${field}: "${val}" is not a real calendar date.`);
  }
}

function checkTime(file, field, val) {
  if (!val) return;
  if (!/^\d{2}:\d{2}$/.test(val)) {
    err(file, `${field}: expected 24-hour time HH:MM (e.g. 17:30), got "${val}".`);
    return;
  }
  const [hh, mm] = val.split(":").map(Number);
  if (hh < 0 || hh > 23 || mm < 0 || mm > 59) {
    err(file, `${field}: "${val}" is not a valid 24-hour time.`);
  }
}

// 1. Load & parse all JSON files
for (const file of REQUIRED_FILES) {
  const full = path.join(CONTENT_DIR, file);
  if (!fs.existsSync(full)) {
    err(file, `Missing required content file: content/${file}`);
    continue;
  }
  try {
    data[file] = JSON.parse(fs.readFileSync(full, "utf8"));
  } catch (e) {
    err(file, `Invalid JSON syntax — ${e.message}`);
  }
}

// 2. Validate site.json
if (data["site.json"]) {
  const s = data["site.json"];
  const f = "site.json";
  for (const key of ["unitName", "organizationName", "motto"]) {
    if (!isNonEmptyString(s[key])) err(f, `"${key}" cannot be empty.`);
  }
  checkLocalImage(f, "emblemSrc", s.emblemSrc);
  checkLocalImage(f, "bannerSrc", s.bannerSrc);
  checkLocalImage(f, "membershipPosterSrc", s.membershipPosterSrc);
  checkSafeUrl(f, "membershipUrl", s.membershipUrl);
  checkSafeUrl(f, "membershipEmbedUrl", s.membershipEmbedUrl);
  checkSafeUrl(f, "nationalUrl", s.nationalUrl, { allowEmpty: true });
}

// 3. Validate seo.json
if (data["seo.json"]) {
  const s = data["seo.json"];
  const f = "seo.json";
  if (!isNonEmptyString(s.title)) err(f, `"title" cannot be empty.`);
  if (!isNonEmptyString(s.description)) err(f, `"description" cannot be empty.`);
  checkSafeUrl(f, "siteUrl", s.siteUrl);
  checkSafeUrl(f, "canonicalUrl", s.canonicalUrl);
  checkSafeUrl(f, "ogImage", s.ogImage, { allowEmpty: true });
}

// 4. Validate theme.json
if (data["theme.json"]) {
  const t = data["theme.json"];
  const f = "theme.json";
  const colors = t.colors || {};
  for (const [k, v] of Object.entries(colors)) {
    if (typeof v !== "string" || !/^(#[0-9a-fA-F]{3,8}|rgba?\([^)]+\))$/.test(v.trim())) {
      err(f, `colors.${k}: "${v}" must be a valid hex (#c8161d) or rgba(...) colour.`);
    }
  }
}

// 5. Validate sections.json
if (data["sections.json"]) {
  const f = "sections.json";
  const order = data[f].order;
  if (!Array.isArray(order) || order.length === 0) {
    err(f, `"order" must be a non-empty list of sections.`);
  } else {
    order.forEach((sec, i) => {
      if (!isNonEmptyString(sec.id)) {
        err(f, `order[${i}]: missing section "id".`);
      } else {
        const partial = path.join(SECTIONS_DIR, `${sec.id}.njk`);
        if (!fs.existsSync(partial)) {
          err(f, `order[${i}]: unknown section "${sec.id}" (no template at src/_includes/sections/${sec.id}.njk).`);
        }
      }
    });
  }
}

// 6. Validate hero.json
if (data["hero.json"]) {
  const f = "hero.json";
  const slides = data[f].slides;
  if (!Array.isArray(slides)) {
    err(f, `"slides" must be a list.`);
  } else {
    slides.forEach((sl, i) => {
      if (!isNonEmptyString(sl.titleLine1)) err(f, `slides[${i}]: headline line 1 is required.`);
      checkLocalImage(f, `slides[${i}].image`, sl.image);
      checkSafeUrl(f, `slides[${i}].primaryHref`, sl.primaryHref, { allowEmpty: true });
      checkSafeUrl(f, `slides[${i}].secondaryHref`, sl.secondaryHref, { allowEmpty: true });
    });
  }
}

// 7. Validate contacts.json
if (data["contacts.json"]) {
  const f = "contacts.json";
  const c = data[f];
  if (c.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(c.email)) {
    err(f, `"email" (${c.email}) does not look like a valid email address.`);
  }
  (c.officeBearers || []).forEach((ob, i) => {
    if (!isNonEmptyString(ob.name)) err(f, `officeBearers[${i}]: name is required.`);
    if (ob.phone) {
      const digits = String(ob.phone).replace(/\D/g, "");
      if (digits.length < 7) {
        err(f, `officeBearers[${i}] ("${ob.name}"): phone number "${ob.phone}" looks incomplete.`);
      }
    }
  });
  (c.socialChannels || []).forEach((ch, i) => {
    if (!isNonEmptyString(ch.name)) err(f, `socialChannels[${i}]: name is required.`);
    checkSafeUrl(f, `socialChannels[${i}].url`, ch.url);
  });
}

// 8. Validate about.json
if (data["about.json"]) {
  const f = "about.json";
  const a = data[f];
  if (a.panoramicPlate?.image) checkLocalImage(f, "panoramicPlate.image", a.panoramicPlate.image);
  (a.tabs || []).forEach((tab, i) => {
    if (!isNonEmptyString(tab.label)) err(f, `tabs[${i}]: tab label is required.`);
    if (!isNonEmptyString(tab.title)) err(f, `tabs[${i}]: tab title is required.`);
    checkLocalImage(f, `tabs[${i}].image`, tab.image, { allowEmpty: true });
  });
}

// 9. Validate gallery.json
if (data["gallery.json"]) {
  const f = "gallery.json";
  const g = data[f];
  const validCats = new Set((g.categories || []).map((c) => c.id));
  if (!Array.isArray(g.items)) {
    err(f, `"items" must be a list.`);
  } else {
    g.items.forEach((item, i) => {
      if (!isNonEmptyString(item.title)) err(f, `items[${i}]: title is required.`);
      checkLocalImage(f, `items[${i}].src`, item.src);
      if (item.category && validCats.size && !validCats.has(item.category)) {
        err(f, `items[${i}] ("${item.title}"): unknown category "${item.category}". Valid: ${[...validCats].join(", ")}.`);
      }
      checkSafeUrl(f, `items[${i}].url`, item.url, { allowEmpty: true });
    });
  }
}

// 10. Validate campaigns.json
if (data["campaigns.json"]) {
  const f = "campaigns.json";
  const c = data[f];
  const validCats = new Set((c.categories || []).map((x) => x.id));
  (c.items || []).forEach((item, i) => {
    if (!isNonEmptyString(item.title)) err(f, `items[${i}]: title is required.`);
    if (item.category && validCats.size && !validCats.has(item.category)) {
      err(f, `items[${i}] ("${item.title}"): unknown category "${item.category}". Valid: ${[...validCats].join(", ")}.`);
    }
    checkLocalImage(f, `items[${i}].thumb`, item.thumb, { allowEmpty: true });
  });
}

// 11. Validate collectives.json
if (data["collectives.json"]) {
  const f = "collectives.json";
  (data[f].items || []).forEach((item, i) => {
    if (!isNonEmptyString(item.name)) err(f, `items[${i}]: name is required.`);
    checkLocalImage(f, `items[${i}].logoSrc`, item.logoSrc, { allowEmpty: true });
    checkSafeUrl(f, `items[${i}].followUrl`, item.followUrl, { allowEmpty: true });
  });
}

// 12. Validate statements.json
if (data["statements.json"]) {
  const f = "statements.json";
  const s = data[f];
  const validTopics = new Set((s.topics || []).map((t) => t.id));
  (s.items || []).forEach((item, i) => {
    if (!isNonEmptyString(item.title)) err(f, `items[${i}]: title is required.`);
    if (item.topic && validTopics.size && !validTopics.has(item.topic)) {
      err(f, `items[${i}] ("${item.title}"): unknown topic "${item.topic}". Valid: ${[...validTopics].join(", ")}.`);
    }
    checkLocalImage(f, `items[${i}].imageSrc`, item.imageSrc, { allowEmpty: true });
    checkSafeUrl(f, `items[${i}].externalUrl`, item.externalUrl, { allowEmpty: true });
  });
}

// 13. Validate events.json (supports plain date-picker entries OR legacy isoDate entries)
if (data["events.json"]) {
  const f = "events.json";
  const evData = data[f];
  const validOrgs = new Set((evData.organisers || []).map((o) => o.id));
  if (!Array.isArray(evData.items)) {
    err(f, `"items" must be a list.`);
  } else {
    evData.items.forEach((ev, i) => {
      if (!isNonEmptyString(ev.title)) err(f, `items[${i}]: event title is required.`);
      if (!isNonEmptyString(ev.venue)) err(f, `items[${i}] ("${ev.title || "untitled"}"): venue is required.`);
      if (ev.organiser && validOrgs.size && !validOrgs.has(ev.organiser)) {
        err(f, `items[${i}] ("${ev.title}"): unknown organiser "${ev.organiser}". Valid: ${[...validOrgs].join(", ")}.`);
      }
      if (ev.date) {
        checkDate(f, `items[${i}].date`, ev.date);
        checkTime(f, `items[${i}].startTime`, ev.startTime);
        checkTime(f, `items[${i}].endTime`, ev.endTime);
      } else if (!ev.day || !ev.month || !ev.year) {
        err(f, `items[${i}] ("${ev.title || "untitled"}"): please pick a date (YYYY-MM-DD).`);
      }
      if (ev.baseCount !== undefined && (typeof ev.baseCount !== "number" || ev.baseCount < 0 || Number.isNaN(ev.baseCount))) {
        err(f, `items[${i}].baseCount: must be a non-negative number.`);
      }
    });
  }
}

// 14. Validate history.json
if (data["history.json"]) {
  const f = "history.json";
  const h = data[f];
  (h.chapters || []).forEach((ch, i) => {
    if (!isNonEmptyString(ch.title)) err(f, `chapters[${i}]: chapter title is required.`);
    if (!Array.isArray(ch.paragraphs) || ch.paragraphs.length === 0) {
      err(f, `chapters[${i}] ("${ch.title}"): must have at least one paragraph.`);
    }
    (ch.survey || []).forEach((row, j) => {
      if (typeof row.pct !== "number" || row.pct < 0 || row.pct > 100) {
        err(f, `chapters[${i}].survey[${j}].pct: percentage must be between 0 and 100.`);
      }
    });
  });
}

// 15. Check uploaded images in assets/uploads/ for raw EXIF/GPS metadata
const UPLOADS_DIR = path.join(ROOT, "assets", "uploads");
if (fs.existsSync(UPLOADS_DIR)) {
  const uploadFiles = fs.readdirSync(UPLOADS_DIR, { withFileTypes: true })
    .filter((d) => d.isFile() && /\.(jpe?g|png|webp|tiff?)$/i.test(d.name))
    .map((d) => path.join(UPLOADS_DIR, d.name));

  for (const fp of uploadFiles) {
    try {
      const meta = await sharp(fp).metadata();
      if (meta.exif && meta.exif.length > 0) {
        const rel = path.relative(ROOT, fp);
        err(
          rel,
          "contains camera EXIF/GPS metadata in the git repo. " +
          "Strip location/metadata before uploading (Pages CMS commits raw bytes directly to GitHub). " +
          "If this repo is public, removing the file later does not remove it from git history unless history is rewritten."
        );
      }
    } catch (e) {
      err(path.relative(ROOT, fp), `could not read image file — ${e.message}`);
    }
  }
}

// Output results
if (warnings.length) {
  console.warn("Content warnings:");
  warnings.forEach((w) => console.warn("  !", w));
}

if (errors.length) {
  console.error(`\nContent validation FAILED with ${errors.length} error(s):\n`);
  errors.forEach((e) => console.error("  ✗", e));
  console.error("\nBuild aborted so the previous live site stays online. Fix the entry above and try again.\n");
  process.exit(1);
}

console.log(`Content validation passed (${REQUIRED_FILES.length} files checked, ${warnings.length} warning(s)).`);
