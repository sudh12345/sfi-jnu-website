const {
  normalizeEvent,
  ensureSlugIds,
  sortStatements,
  telHref,
  inferSocialIcon,
} = require("./src/lib/normalize");

function todayIsoIST() {
  // Format today's date in IST (UTC+05:30) as YYYY-MM-DD
  const ist = new Date(Date.now() + (5 * 60 + 30) * 60 * 1000);
  const p2 = (n) => String(n).padStart(2, "0");
  return `${ist.getUTCFullYear()}-${p2(ist.getUTCMonth() + 1)}-${p2(ist.getUTCDate())}`;
}

module.exports = function (eleventyConfig) {
  eleventyConfig.addPassthroughCopy({ assets: "assets" });
  eleventyConfig.addPassthroughCopy({ "styles.css": "styles.css" });
  eleventyConfig.addPassthroughCopy({ "src/js/app.js": "app.js" });

  eleventyConfig.addWatchTarget("./content/");
  eleventyConfig.addWatchTarget("./styles.css");
  eleventyConfig.addWatchTarget("./src/js/");

  eleventyConfig.addFilter("visibleItems", (arr) => {
    if (!Array.isArray(arr)) return [];
    return arr.filter((item) => item && item.visible !== false);
  });

  eleventyConfig.addFilter("normalizeEvents", (arr) => {
    if (!Array.isArray(arr)) return [];
    return arr.map((ev, i) => normalizeEvent(ev, i));
  });

  eleventyConfig.addFilter("upcomingEvents", (arr) => {
    if (!Array.isArray(arr)) return [];
    const today = todayIsoIST();
    return arr
      .filter((ev) => ev && ev.visible !== false)
      .map((ev, i) => normalizeEvent(ev, i))
      .filter((ev) => !ev.date || ev.date >= today)
      .sort((a, b) => String(a.date || "").localeCompare(String(b.date || "")));
  });

  eleventyConfig.addFilter("ensureIds", (arr, prefix) => ensureSlugIds(arr, prefix || "item"));
  eleventyConfig.addFilter("sortStatements", (arr) => (Array.isArray(arr) ? sortStatements(arr) : []));
  eleventyConfig.addFilter("telHref", (phone) => telHref(phone));
  eleventyConfig.addFilter("inferSocialIcon", (ch) => inferSocialIcon(ch));
  eleventyConfig.addFilter("pad2", (num) => String(num).padStart(2, "0"));
  eleventyConfig.addFilter("take", (arr, n) => (Array.isArray(arr) ? arr.slice(0, n) : []));
  eleventyConfig.addFilter("findById", (arr, id) => {
    if (!Array.isArray(arr)) return null;
    return arr.find((item) => item && item.id === id) || null;
  });

  eleventyConfig.addFilter("categoryLabel", (categories, catId, useFull) => {
    if (!Array.isArray(categories)) return catId;
    const match = categories.find((c) => c && c.id === catId);
    if (!match) return catId;
    return useFull && match.fullLabel ? match.fullLabel : match.label;
  });

  eleventyConfig.addFilter("safeJson", (value) => {
    return JSON.stringify(value).replace(/</g, "\\u003c");
  });

  eleventyConfig.addFilter("formatTemplate", (tpl, vars) => {
    if (typeof tpl !== "string") return "";
    return tpl.replace(/\{(\w+)\}/g, (_, k) => (vars && vars[k] !== undefined ? String(vars[k]) : ""));
  });

  return {
    dir: {
      input: "src",
      includes: "_includes",
      data: "../content",
      output: "_site",
    },
    templateFormats: ["njk", "html"],
    htmlTemplateEngine: "njk",
  };
};
