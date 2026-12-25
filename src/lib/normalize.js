const MONTHS = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"];

function slugify(str) {
  return String(str || "")
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 64) || "item";
}

function toIcsUtc(dateStr, timeStr) {
  const [y, m, d] = dateStr.split("-").map(Number);
  const [hh, mm] = (timeStr || "16:00").split(":").map(Number);
  // Treat editor-entered times as IST (UTC+05:30) and convert to UTC for .ics
  const utcMs = Date.UTC(y, m - 1, d, hh, mm) - (5 * 60 + 30) * 60 * 1000;
  const dt = new Date(utcMs);
  const p2 = (n) => String(n).padStart(2, "0");
  return (
    `${dt.getUTCFullYear()}${p2(dt.getUTCMonth() + 1)}${p2(dt.getUTCDate())}` +
    `T${p2(dt.getUTCHours())}${p2(dt.getUTCMinutes())}00Z`
  );
}

function addHoursHHMM(timeStr, hoursToAdd) {
  const [hh, mm] = (timeStr || "16:00").split(":").map(Number);
  const totalMins = hh * 60 + mm + hoursToAdd * 60;
  const clamped = Math.min(totalMins, 23 * 60 + 59);
  const p2 = (n) => String(n).padStart(2, "0");
  return `${p2(Math.floor(clamped / 60))}:${p2(clamped % 60)}`;
}

function formatTime12h(timeStr) {
  if (!timeStr || !/^\d{2}:\d{2}$/.test(timeStr)) return "";
  const [hh, mm] = timeStr.split(":").map(Number);
  const suffix = hh >= 12 ? "PM" : "AM";
  const h12 = hh % 12 === 0 ? 12 : hh % 12;
  return `${h12}:${String(mm).padStart(2, "0")} ${suffix}`;
}

function normalizeEvent(ev, index = 0) {
  const out = { ...ev };
  const dateStr = typeof out.date === "string" ? out.date.trim() : "";

  if (/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) {
    const [y, m, d] = dateStr.split("-");
    const mIdx = Number(m) - 1;
    out.day = out.day || d;
    out.month = out.month || (MONTHS[mIdx] || m);
    out.year = out.year || y;

    const startTime = typeof out.startTime === "string" && /^\d{2}:\d{2}$/.test(out.startTime.trim())
      ? out.startTime.trim()
      : "16:00";
    const endTime = typeof out.endTime === "string" && /^\d{2}:\d{2}$/.test(out.endTime.trim())
      ? out.endTime.trim()
      : addHoursHHMM(startTime, 2);

    out.isoDate = out.isoDate || toIcsUtc(dateStr, startTime);
    out.isoEnd = out.isoEnd || toIcsUtc(dateStr, endTime);
    out.timeLabel = out.startTime ? formatTime12h(startTime) : "";
    out.id = out.id || slugify(`${dateStr}-${out.title || "event-" + (index + 1)}`);
  } else {
    out.id = out.id || slugify(out.title || `event-${index + 1}`);
    out.day = out.day || "";
    out.month = out.month || "";
    out.year = out.year || "";
    out.isoDate = out.isoDate || "";
    out.isoEnd = out.isoEnd || "";
  }

  out.baseCount = Number(out.baseCount) || 0;
  return out;
}

function ensureSlugIds(items, prefix = "item") {
  if (!Array.isArray(items)) return [];
  const used = new Set();
  return items.map((item, idx) => {
    const base = item.id
      ? slugify(item.id)
      : slugify(item.title || item.label || item.eraLabel || item.name || `${prefix}-${idx + 1}`);
    let unique = base;
    let counter = 2;
    while (used.has(unique)) {
      unique = `${base}-${counter++}`;
    }
    used.add(unique);
    return { ...item, id: unique };
  });
}

module.exports = {
  slugify,
  toIcsUtc,
  formatTime12h,
  normalizeEvent,
  ensureSlugIds,
};
