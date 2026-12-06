import fs from "node:fs";
import path from "node:path";
import zlib from "node:zlib";
import { execFileSync } from "node:child_process";

const ROOT = process.cwd();
const PUB_IMAGES = path.join(ROOT, "public", "images");
const PUB_ING = path.join(ROOT, "public", "ingredients");
const PUB_EXTRAS = path.join(ROOT, "public", "extras");
const PUB_ICONS = path.join(ROOT, "public", "icons");
const FEAST_SRC = path.join(ROOT, "mithaii", "sweets", "ezgif-frame-159.jpg");

for (const dir of [PUB_IMAGES, PUB_ING, PUB_EXTRAS, PUB_ICONS]) {
  fs.mkdirSync(dir, { recursive: true });
}

// --- Minimal PNG encoder for crisp transparent icons & PWA badges ---
const crcTable = new Uint32Array(256);
for (let n = 0; n < 256; n++) {
  let c = n;
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  crcTable[n] = c >>> 0;
}
function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) c = crcTable[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}
function chunk(type, data) {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length, 0);
  const t = Buffer.from(type, "ascii");
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(Buffer.concat([t, data])), 0);
  return Buffer.concat([len, t, data, crc]);
}
function encodePng(width, height, rgba) {
  const raw = Buffer.alloc(height * (1 + width * 4));
  for (let y = 0; y < height; y++) {
    const rowStart = y * (1 + width * 4);
    raw[rowStart] = 0;
    rgba.copy(raw, rowStart + 1, y * width * 4, (y + 1) * width * 4);
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8;
  ihdr[9] = 6;
  return Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    chunk("IHDR", ihdr),
    chunk("IDAT", zlib.deflateSync(raw, { level: 6 })),
    chunk("IEND", Buffer.alloc(0)),
  ]);
}
function blendPixel(buf, w, h, x, y, r, g, b, a) {
  if (x < 0 || y < 0 || x >= w || y >= h || a <= 0) return;
  const idx = (y * w + x) * 4;
  const alpha = Math.min(1, a / 255);
  const inv = 1 - alpha;
  const dstA = buf[idx + 3] / 255;
  const outA = alpha + dstA * inv;
  if (outA <= 0) return;
  buf[idx] = Math.round((r * alpha + buf[idx] * dstA * inv) / outA);
  buf[idx + 1] = Math.round((g * alpha + buf[idx + 1] * dstA * inv) / outA);
  buf[idx + 2] = Math.round((b * alpha + buf[idx + 2] * dstA * inv) / outA);
  buf[idx + 3] = Math.round(outA * 255);
}
function fillCircle(buf, w, h, cx, cy, rad, r, g, b, a = 255) {
  const x0 = Math.max(0, Math.floor(cx - rad - 2));
  const x1 = Math.min(w - 1, Math.ceil(cx + rad + 2));
  const y0 = Math.max(0, Math.floor(cy - rad - 2));
  const y1 = Math.min(h - 1, Math.ceil(cy + rad + 2));
  for (let y = y0; y <= y1; y++) {
    for (let x = x0; x <= x1; x++) {
      const d = Math.hypot(x - cx, y - cy);
      if (d < rad + 1) {
        const cov = d <= rad - 0.5 ? 1 : Math.max(0, Math.min(1, rad + 0.5 - d));
        blendPixel(buf, w, h, x, y, r, g, b, a * cov);
      }
    }
  }
}

function makeCircularTopViewPng(srcPath, dstPath, cropFilter) {
  if (!fs.existsSync(srcPath)) return;
  const vfParts = [];
  if (cropFilter) vfParts.push(cropFilter);
  vfParts.push(
    "scale=680:680:flags=lanczos",
    "format=rgba",
    "geq=r='r(X,Y)':g='g(X,Y)':b='b(X,Y)':a='if(lte(hypot(X-W/2,Y-H/2),W/2-6),255,if(lte(hypot(X-W/2,Y-H/2),W/2-2),255*(W/2-2-hypot(X-W/2,Y-H/2))/4,0))'"
  );
  execFileSync("ffmpeg", ["-y", "-i", srcPath, "-vf", vfParts.join(","), dstPath], {
    stdio: "ignore",
  });
  console.log(`Wrote ${path.relative(ROOT, dstPath)}`);
}

// 1. True overhead top-view dish PNGs from mithaii/sweets/ezgif-frame-159.jpg where available
if (fs.existsSync(FEAST_SRC)) {
  makeCircularTopViewPng(FEAST_SRC, path.join(PUB_IMAGES, "paneer-tikka.png"), "crop=290:290:525:145");
  makeCircularTopViewPng(FEAST_SRC, path.join(PUB_IMAGES, "butter-chicken.png"), "crop=285:285:795:24");
  makeCircularTopViewPng(FEAST_SRC, path.join(PUB_IMAGES, "biryani.png"), "crop=334:334:1096:625");
  makeCircularTopViewPng(FEAST_SRC, path.join(PUB_IMAGES, "gulab-jamun.png"), "crop=256:256:825:760");
  makeCircularTopViewPng(FEAST_SRC, path.join(PUB_IMAGES, "rasmalai.png"), "crop=296:296:535:685");
}

// Circular transparent PNG cutouts from existing WebPs for the remaining 4 dishes
for (const slug of ["chicken-65", "hara-bhara", "dal-makhani", "kulfi"]) {
  const srcWebp = path.join(PUB_IMAGES, `${slug}.webp`);
  const dstPng = path.join(PUB_IMAGES, `${slug}.png`);
  makeCircularTopViewPng(srcWebp, dstPng, "crop=490:490:75:75");
}

// 2. Neat stylized PNG thumbnails for Ingredients & Extras
function drawTokenPng(outPath, bgCol, accentCol, dotCol) {
  if (fs.existsSync(outPath)) return;
  const size = 140;
  const buf = Buffer.alloc(size * size * 4);
  fillCircle(buf, size, size, size / 2, size / 2, 62, bgCol[0], bgCol[1], bgCol[2], 245);
  fillCircle(buf, size, size, size / 2, size / 2, 52, 250, 245, 237, 255);
  fillCircle(buf, size, size, size / 2, size / 2, 36, accentCol[0], accentCol[1], accentCol[2], 245);
  fillCircle(buf, size, size, size / 2 - 12, size / 2 - 10, 12, dotCol[0], dotCol[1], dotCol[2], 235);
  fillCircle(buf, size, size, size / 2 + 14, size / 2 + 10, 9, dotCol[0], dotCol[1], dotCol[2], 220);
  fs.writeFileSync(outPath, encodePng(size, size, buf));
}

const INGREDIENT_TOKENS = {
  "paneer.png": [[234, 220, 206], [232, 168, 86], [250, 240, 220]],
  "mint.png": [[224, 234, 218], [68, 134, 74], [122, 178, 108]],
  "capsicum.png": [[234, 220, 206], [192, 66, 44], [92, 146, 68]],
  "spices.png": [[234, 220, 206], [136, 64, 34], [214, 152, 62]],
  "chicken.png": [[234, 220, 206], [186, 68, 38], [228, 134, 72]],
  "curry-leaves.png": [[224, 234, 218], [56, 118, 58], [168, 202, 118]],
  "chilli.png": [[234, 220, 206], [194, 44, 34], [232, 118, 72]],
  "spinach.png": [[224, 234, 218], [64, 124, 62], [138, 178, 96]],
  "peas.png": [[224, 234, 218], [98, 156, 72], [176, 208, 128]],
  "tomato.png": [[234, 220, 206], [198, 76, 42], [238, 146, 84]],
  "cream.png": [[234, 220, 206], [242, 224, 192], [214, 156, 74]],
  "lentils.png": [[234, 220, 206], [88, 48, 32], [218, 172, 116]],
  "basmati.png": [[234, 220, 206], [236, 218, 172], [212, 146, 56]],
  "saffron.png": [[234, 220, 206], [218, 134, 42], [244, 198, 92]],
  "cardamom.png": [[224, 234, 218], [122, 146, 82], [224, 186, 108]],
  "pistachio.png": [[224, 234, 218], [134, 168, 86], [238, 214, 148]],
  "milk.png": [[234, 220, 206], [246, 236, 214], [224, 176, 94]],
};

for (const [name, cols] of Object.entries(INGREDIENT_TOKENS)) {
  drawTokenPng(path.join(PUB_ING, name), ...cols);
}

const EXTRA_TOKENS = {
  "butter-naan.png": [[234, 220, 206], [218, 166, 98], [248, 234, 202]],
  "raita.png": [[234, 220, 206], [242, 236, 224], [116, 158, 92]],
  "mint-chutney.png": [[224, 234, 218], [74, 138, 74], [148, 196, 118]],
  "extra-gravy.png": [[234, 220, 206], [192, 78, 38], [238, 156, 82]],
  "laccha-onion.png": [[234, 220, 206], [156, 54, 96], [232, 186, 206]],
  "rabri.png": [[234, 220, 206], [242, 218, 158], [122, 162, 88]],
  "ice-cream.png": [[234, 220, 206], [248, 238, 218], [218, 152, 74]],
};

for (const [name, cols] of Object.entries(EXTRA_TOKENS)) {
  drawTokenPng(path.join(PUB_EXTRAS, name), ...cols);
}

// 3. PWA App Icons (192x192 & 512x512)
function drawPwaIcon(size, outPath) {
  const buf = Buffer.alloc(size * size * 4);
  // Espresso background
  for (let i = 0; i < size * size; i++) {
    buf[i * 4] = 43;
    buf[i * 4 + 1] = 23;
    buf[i * 4 + 2] = 16;
    buf[i * 4 + 3] = 255;
  }
  const c = size / 2;
  fillCircle(buf, size, size, c, c, size * 0.38, 180, 83, 42, 255);
  fillCircle(buf, size, size, c, c, size * 0.30, 246, 239, 228, 255);
  fillCircle(buf, size, size, c, c, size * 0.21, 180, 83, 42, 255);
  fillCircle(buf, size, size, c, c, size * 0.09, 230, 177, 92, 255);
  fs.writeFileSync(outPath, encodePng(size, size, buf));
}

drawPwaIcon(192, path.join(PUB_ICONS, "icon-192.png"));
drawPwaIcon(512, path.join(PUB_ICONS, "icon-512.png"));
console.log("Generated transparent top-view dish PNGs, ingredient/extra tokens, and PWA icons.");
