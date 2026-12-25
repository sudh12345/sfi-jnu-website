#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";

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

const err = (file, msg) => errors.push(`[${file}] ${msg}`);
const isNonEmptyString = (v) => typeof v === "string" && v.trim().length > 0;

function checkSafeUrl(file, field, val, { allowEmpty = false } = {}) {
  if (!val) {
    if (!allowEmpty) err(file, `${field}: link cannot be empty.`);
    return;
  }
  if (typeof val !== "string") {
    err(file, `${field}: expected a web link (text).`);
    return;
  }
  const s = val.trim();
  const lower = s.toLowerCase();
  if (lower.startsWith("javascript:") || lower.startsWith("vbscript:") || lower.startsWith("data:text/html")) {
    err(file, `${field}: unsafe URL scheme.`);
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
    /^[a-z0-9/_-]+(\.(html|xml|txt))?(#[a-z0-9_-]+)?$/i.test(s);
  if (!ok) {
    warnings.push(`[${file}] ${field}: unusual URL "${s}".`);
  }
}

function checkLocalImage(file, field, val, { allowEmpty = false } = {}) {
  if (!val) {
    if (!allowEmpty) err(file, `${field}: image path is required.`);
    return;
  }
  const cleaned = String(val).trim().replace(/^\/+/, "");
  if (cleaned.startsWith("https://") || cleaned.startsWith("http://") || cleaned.startsWith("data:image/svg+xml")) return;
  if (cleaned.includes("..")) {
    err(file, `${field}: image path cannot contain "..".`);
    return;
  }
  if (!fs.existsSync(path.join(ROOT, cleaned))) {
    err(file, `${field}: image file not found at "${cleaned}".`);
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
    err(file, `${field}: expected 24-hour time HH:MM, got "${val}".`);
    return;
  }
  const [hh, mm] = val.split(":").map(Number);
  if (hh < 0 || hh > 23 || mm < 0 || mm > 59) {
    err(file, `${field}: "${val}" is not a valid 24-hour time.`);
  }
}

for (const file of REQUIRED_FILES) {
  const full = path.join(CONTENT_DIR, file);
  if (!fs.existsSync(full)) {
    err(file, `Missing required file: content/${file}`);
    continue;
  }
  try {
    data[file] = JSON.parse(fs.readFileSync(full, "utf8"));
  } catch (e) {
    err(file, `Invalid JSON syntax — ${e.message}`);
  }
}

if (data["site.json"]) {
  const s = data["site.json"];
  for (const key of ["unitName", "organizationName", "joinLabel"]) {
    if (!isNonEmptyString(s[key])) err("site.json", `"${key}" cannot be empty.`);
  }
  checkLocalImage("site.json", "emblemSrc", s.emblemSrc);
  checkSafeUrl("site.json", "membershipUrl", s.membershipUrl);
  checkSafeUrl("site.json", "nationalUrl", s.nationalUrl, { allowEmpty: true });
}

if (data["seo.json"]) {
  const s = data["seo.json"];
  if (!isNonEmptyString(s.title)) err("seo.json", `"title" cannot be empty.`);
  if (!isNonEmptyString(s.description)) err("seo.json", `"description" cannot be empty.`);
  checkSafeUrl("seo.json", "siteUrl", s.siteUrl);
  checkSafeUrl("seo.json", "ogImage", s.ogImage, { allowEmpty: true });
}

if (data["theme.json"]) {
  const colors = data["theme.json"].colors || {};
  for (const [k, v] of Object.entries(colors)) {
    if (typeof v !== "string" || !/^(#[0-9a-fA-F]{3,8}|rgba?\([^)]+\))$/.test(v.trim())) {
      err("theme.json", `colors.${k}: "${v}" must be a valid hex or rgba colour.`);
    }
  }
}

if (data["sections.json"]) {
  const order = data["sections.json"].order;
  if (!Array.isArray(order) || order.length === 0) {
    err("sections.json", `"order" must be a non-empty list.`);
  } else {
    order.forEach((sec, i) => {
      if (!isNonEmptyString(sec.id)) err("sections.json", `order[${i}]: missing section id.`);
      else if (!fs.existsSync(path.join(SECTIONS_DIR, `${sec.id}.njk`))) {
        err("sections.json", `order[${i}]: unknown section "${sec.id}".`);
      }
    });
  }
}

if (data["hero.json"]) {
  const h = data["hero.json"];
  if (!isNonEmptyString(h.headline)) err("hero.json", `"headline" cannot be empty.`);
  checkLocalImage("hero.json", "image", h.image, { allowEmpty: true });
  checkSafeUrl("hero.json", "secondaryHref", h.secondaryHref, { allowEmpty: true });
}

if (data["contacts.json"]) {
  const c = data["contacts.json"];
  if (c.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(c.email)) {
    err("contacts.json", `"email" (${c.email}) is invalid.`);
  }
  (c.officeBearers || []).forEach((ob, i) => {
    if (!isNonEmptyString(ob.name)) err("contacts.json", `officeBearers[${i}]: name is required.`);
    if (ob.phone && String(ob.phone).replace(/\D/g, "").length < 7) {
      err("contacts.json", `officeBearers[${i}].phone: phone number looks incomplete.`);
    }
  });
  (c.socialChannels || []).forEach((ch, i) => {
    if (!isNonEmptyString(ch.name)) err("contacts.json", `socialChannels[${i}]: name is required.`);
    checkSafeUrl("contacts.json", `socialChannels[${i}].url`, ch.url);
  });
}

if (data["gallery.json"]) {
  const g = data["gallery.json"];
  const validCats = new Set((g.categories || []).map((c) => c.id));
  (g.items || []).forEach((item, i) => {
    if (!isNonEmptyString(item.title)) err("gallery.json", `items[${i}]: title is required.`);
    checkLocalImage("gallery.json", `items[${i}].src`, item.src);
    if (item.category && validCats.size && !validCats.has(item.category)) {
      err("gallery.json", `items[${i}]: unknown category "${item.category}".`);
    }
    checkSafeUrl("gallery.json", `items[${i}].url`, item.url, { allowEmpty: true });
  });
}

if (data["campaigns.json"]) {
  const c = data["campaigns.json"];
  const validCats = new Set((c.categories || []).map((x) => x.id));
  (c.items || []).forEach((item, i) => {
    if (!isNonEmptyString(item.title)) err("campaigns.json", `items[${i}]: title is required.`);
    if (item.category && validCats.size && !validCats.has(item.category)) {
      err("campaigns.json", `items[${i}]: unknown category "${item.category}".`);
    }
  });
}

if (data["collectives.json"]) {
  (data["collectives.json"].items || []).forEach((item, i) => {
    if (!isNonEmptyString(item.name)) err("collectives.json", `items[${i}]: name is required.`);
    checkLocalImage("collectives.json", `items[${i}].logoSrc`, item.logoSrc, { allowEmpty: true });
    checkSafeUrl("collectives.json", `items[${i}].followUrl`, item.followUrl, { allowEmpty: true });
  });
}

if (data["statements.json"]) {
  const s = data["statements.json"];
  const validTopics = new Set((s.topics || []).map((t) => t.id));
  (s.items || []).forEach((item, i) => {
    if (!isNonEmptyString(item.title)) err("statements.json", `items[${i}]: title is required.`);
    if (item.publishDate) {
      checkDate("statements.json", `items[${i}].publishDate`, item.publishDate);
    }
    if (item.topic && validTopics.size && !validTopics.has(item.topic)) {
      err("statements.json", `items[${i}]: unknown topic "${item.topic}".`);
    }
    checkLocalImage("statements.json", `items[${i}].imageSrc`, item.imageSrc, { allowEmpty: true });
    checkSafeUrl("statements.json", `items[${i}].externalUrl`, item.externalUrl, { allowEmpty: true });
  });
}

if (data["events.json"]) {
  const evData = data["events.json"];
  const validOrgs = new Set((evData.organisers || []).map((o) => o.id));
  (evData.items || []).forEach((ev, i) => {
    if (!isNonEmptyString(ev.title)) err("events.json", `items[${i}]: event title is required.`);
    if (!isNonEmptyString(ev.venue)) err("events.json", `items[${i}]: venue is required.`);
    if (ev.organiser && validOrgs.size && !validOrgs.has(ev.organiser)) {
      err("events.json", `items[${i}]: unknown organiser "${ev.organiser}".`);
    }
    if (ev.date) {
      checkDate("events.json", `items[${i}].date`, ev.date);
      checkTime("events.json", `items[${i}].startTime`, ev.startTime);
      checkTime("events.json", `items[${i}].endTime`, ev.endTime);
    } else if (!ev.day || !ev.month || !ev.year) {
      err("events.json", `items[${i}]: please pick a date (YYYY-MM-DD).`);
    }
  });
}

if (data["history.json"]) {
  (data["history.json"].chapters || []).forEach((ch, i) => {
    if (!isNonEmptyString(ch.title)) err("history.json", `chapters[${i}]: title is required.`);
    if (!Array.isArray(ch.paragraphs) || ch.paragraphs.length === 0) {
      err("history.json", `chapters[${i}]: must have at least one paragraph.`);
    }
    (ch.survey || []).forEach((row, j) => {
      if (typeof row.pct !== "number" || row.pct < 0 || row.pct > 100) {
        err("history.json", `chapters[${i}].survey[${j}].pct: must be 0–100.`);
      }
    });
  });
}

if (warnings.length) {
  console.warn("Content warnings:");
  warnings.forEach((w) => console.warn("  !", w));
}

if (errors.length) {
  console.error(`\nContent validation FAILED with ${errors.length} error(s):\n`);
  errors.forEach((e) => console.error("  ✗", e));
  console.error("\nBuild aborted so the previous live site stays online.\n");
  process.exit(1);
}

console.log(`Content validation passed (${REQUIRED_FILES.length} files checked, ${warnings.length} warning(s)).`);
