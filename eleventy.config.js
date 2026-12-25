const fs = require("fs");
const path = require("path");
const {
  normalizeEvent,
  ensureSlugIds,
  telHref,
  inferSocialIcon,
} = require("./src/lib/normalize");

module.exports = function (eleventyConfig) {
  // Static asset passthrough
  eleventyConfig.addPassthroughCopy({ assets: "assets" });
  eleventyConfig.addPassthroughCopy({ "styles.css": "styles.css" });
  eleventyConfig.addPassthroughCopy({ "src/js/app.js": "app.js" });

  // Keep legacy admin files accessible in _site until live Pages CMS test passes
  if (fs.existsSync(path.join(__dirname, "admin.html"))) {
    eleventyConfig.addPassthroughCopy({ "admin.html": "admin.html" });
    eleventyConfig.addPassthroughCopy({ "admin.css": "admin.css" });
    eleventyConfig.addPassthroughCopy({ "admin.js": "admin.js" });
  }

  // Watch content and assets
  eleventyConfig.addWatchTarget("./content/");
  eleventyConfig.addWatchTarget("./styles.css");
  eleventyConfig.addWatchTarget("./src/js/");

  // Helpers / filters for filtering visible items and computing dynamic values
  eleventyConfig.addFilter("visibleItems", (arr) => {
    if (!Array.isArray(arr)) return [];
    return arr.filter((item) => item && item.visible !== false);
  });

  eleventyConfig.addFilter("normalizeEvents", (arr) => {
    if (!Array.isArray(arr)) return [];
    return arr.map((ev, i) => normalizeEvent(ev, i));
  });

  eleventyConfig.addFilter("ensureIds", (arr, prefix) => {
    return ensureSlugIds(arr, prefix || "item");
  });

  eleventyConfig.addFilter("telHref", (phone) => telHref(phone));
  eleventyConfig.addFilter("inferSocialIcon", (ch) => inferSocialIcon(ch));

  eleventyConfig.addFilter("pad2", (num) => String(num).padStart(2, "0"));

  eleventyConfig.addFilter("replaceToken", (str, token, value) => {
    if (typeof str !== "string") return "";
    return str.split(`{${token}}`).join(String(value));
  });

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
