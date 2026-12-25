#!/usr/bin/env node
/**
 * Resize, auto-orient, strip EXIF/GPS metadata, and compress uploaded images
 * inside _site/assets/uploads/ (keeping source files untouched in git).
 */
import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";

const ROOT = process.cwd();
const SITE_UPLOADS = path.join(ROOT, "_site", "assets", "uploads");
const MAX_WIDTH = 1600;
const JPEG_QUALITY = 82;
const PNG_QUALITY = 82;

async function optimizeFile(filePath) {
  const ext = path.extname(filePath).toLowerCase();
  if (![".jpg", ".jpeg", ".png", ".webp"].includes(ext)) return null;

  const beforeSize = fs.statSync(filePath).size;
  const input = fs.readFileSync(filePath);
  const meta = await sharp(input).metadata();

  // .rotate() applies EXIF orientation and sharp drops EXIF/GPS by default
  let pipeline = sharp(input).rotate();
  const needsResize = (meta.width || 0) > MAX_WIDTH;
  if (needsResize) {
    pipeline = pipeline.resize({ width: MAX_WIDTH, withoutEnlargement: true });
  }

  let output;
  if (ext === ".png") {
    output = await pipeline.png({ compressionLevel: 9, palette: true, quality: PNG_QUALITY }).toBuffer();
  } else if (ext === ".webp") {
    output = await pipeline.webp({ quality: JPEG_QUALITY }).toBuffer();
  } else {
    output = await pipeline.jpeg({ quality: JPEG_QUALITY, mozjpeg: true, progressive: true }).toBuffer();
  }

  const outMeta = await sharp(output).metadata();
  fs.writeFileSync(filePath, output);
  return {
    file: path.relative(ROOT, filePath),
    beforeKB: Math.round(beforeSize / 1024),
    afterKB: Math.round(output.length / 1024),
    widthBefore: meta.width,
    widthAfter: outMeta.width,
    resized: needsResize,
  };
}

async function main() {
  if (!fs.existsSync(SITE_UPLOADS)) {
    console.log("Image optimizer: no _site/assets/uploads directory yet (nothing to optimize).");
    return;
  }

  const entries = fs.readdirSync(SITE_UPLOADS, { withFileTypes: true })
    .filter((d) => d.isFile())
    .map((d) => path.join(SITE_UPLOADS, d.name));

  let processed = 0;
  for (const fp of entries) {
    const res = await optimizeFile(fp);
    if (!res) continue;
    processed += 1;
    console.log(
      `  optimized ${res.file}: ${res.beforeKB}KB -> ${res.afterKB}KB` +
      (res.resized ? ` (resized ${res.widthBefore}px -> ${res.widthAfter}px)` : "") +
      " [EXIF/GPS stripped]"
    );
  }
  console.log(`Image optimizer complete: ${processed} uploaded image(s) processed.`);
}

main().catch((err) => {
  console.error("Image optimization failed:", err.message);
  process.exit(1);
});
