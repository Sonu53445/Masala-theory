import fs from "node:fs";
import path from "node:path";
import zlib from "node:zlib";
import { execFileSync } from "node:child_process";

const ROOT = process.cwd();
const SRC_IMAGES = path.join(ROOT, "images");
const PUB_IMAGES = path.join(ROOT, "public", "images");
const PUB_GALLERY = path.join(ROOT, "public", "gallery");
const PUB_SPICES = path.join(ROOT, "public", "spices");
const TMP_DIR = path.join(ROOT, ".tmp-assets");

for (const dir of [PUB_IMAGES, PUB_GALLERY, PUB_SPICES, TMP_DIR]) {
  fs.mkdirSync(dir, { recursive: true });
}

// Move files from /images into /public/images as requested
if (fs.existsSync(SRC_IMAGES)) {
  for (const entry of fs.readdirSync(SRC_IMAGES)) {
    const srcPath = path.join(SRC_IMAGES, entry);
    const dstPath = path.join(PUB_IMAGES, entry);
    if (fs.statSync(srcPath).isFile() && !fs.existsSync(dstPath)) {
      fs.renameSync(srcPath, dstPath);
    }
  }
  if (fs.readdirSync(SRC_IMAGES).length === 0) {
    fs.rmdirSync(SRC_IMAGES);
  }
}

// CRC32 table for valid PNG encoding
const crcTable = new Uint32Array(256);
for (let n = 0; n < 256; n++) {
  let c = n;
  for (let k = 0; k < 8; k++) {
    c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  }
  crcTable[n] = c >>> 0;
}

function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) {
    c = crcTable[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  }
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
  ihdr[8] = 8; // bit depth
  ihdr[9] = 6; // RGBA
  ihdr[10] = 0;
  ihdr[11] = 0;
  ihdr[12] = 0;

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

function fillEllipse(buf, w, h, cx, cy, rx, ry, rot, r, g, b, a = 255) {
  const bound = Math.max(rx, ry) + 2;
  const x0 = Math.max(0, Math.floor(cx - bound));
  const x1 = Math.min(w - 1, Math.ceil(cx + bound));
  const y0 = Math.max(0, Math.floor(cy - bound));
  const y1 = Math.min(h - 1, Math.ceil(cy + bound));
  const cos = Math.cos(-rot);
  const sin = Math.sin(-rot);
  for (let y = y0; y <= y1; y++) {
    for (let x = x0; x <= x1; x++) {
      const dx = x - cx;
      const dy = y - cy;
      const lx = dx * cos - dy * sin;
      const ly = dx * sin + dy * cos;
      const norm = Math.hypot(lx / rx, ly / ry);
      if (norm < 1.05) {
        const cov = norm <= 0.96 ? 1 : Math.max(0, Math.min(1, (1.03 - norm) / 0.07));
        blendPixel(buf, w, h, x, y, r, g, b, a * cov);
      }
    }
  }
}

function drawDishPlaceholder(outWebp, palette) {
  if (fs.existsSync(outWebp)) return;
  const size = 640;
  const buf = Buffer.alloc(size * size * 4);
  const [bg1, bg2, rim, core, accent1, accent2] = palette;

  // Soft radial backdrop + subtle grain
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const d = Math.min(1, Math.hypot(x - size / 2, y - size / 2) / (size * 0.7));
      const idx = (y * size + x) * 4;
      buf[idx] = Math.round(bg1[0] * (1 - d) + bg2[0] * d);
      buf[idx + 1] = Math.round(bg1[1] * (1 - d) + bg2[1] * d);
      buf[idx + 2] = Math.round(bg1[2] * (1 - d) + bg2[2] * d);
      buf[idx + 3] = 255;
    }
  }

  // Drop shadow & ceramic plate
  fillCircle(buf, size, size, size / 2 + 8, size / 2 + 18, 250, 43, 23, 16, 42);
  fillCircle(buf, size, size, size / 2, size / 2, 246, rim[0], rim[1], rim[2], 255);
  fillCircle(buf, size, size, size / 2, size / 2, 212, 250, 246, 239, 255);
  fillCircle(buf, size, size, size / 2, size / 2, 184, core[0], core[1], core[2], 255);

  // Stylized culinary garnish shapes
  for (let i = 0; i < 7; i++) {
    const angle = (i / 7) * Math.PI * 2 + 0.3;
    const dist = i === 0 ? 0 : 72 + (i % 2) * 28;
    const gx = size / 2 + Math.cos(angle) * dist;
    const gy = size / 2 + Math.sin(angle) * dist;
    fillEllipse(buf, size, size, gx, gy, 36, 24, angle, accent1[0], accent1[1], accent1[2], 235);
    fillEllipse(buf, size, size, gx + 10, gy - 8, 18, 12, angle + 0.8, accent2[0], accent2[1], accent2[2], 215);
  }
  // Cream drizzle / spice specks
  for (let i = 0; i < 16; i++) {
    const angle = i * 0.65;
    const r = 30 + i * 7.5;
    fillCircle(
      buf,
      size,
      size,
      size / 2 + Math.cos(angle) * r,
      size / 2 + Math.sin(angle) * r,
      6 + (i % 3) * 2,
      252,
      244,
      230,
      210
    );
  }

  const tmpPng = path.join(TMP_DIR, path.basename(outWebp, ".webp") + ".png");
  fs.writeFileSync(tmpPng, encodePng(size, size, buf));
  execFileSync(
    "ffmpeg",
    ["-y", "-i", tmpPng, "-c:v", "libwebp", "-quality", "86", outWebp],
    { stdio: "ignore" }
  );
}

function drawWidePlaceholder(outWebp, width, height, c1, c2, accents) {
  if (fs.existsSync(outWebp)) return;
  const buf = Buffer.alloc(width * height * 4);
  for (let y = 0; y < height; y++) {
    const ty = y / height;
    for (let x = 0; x < width; x++) {
      const tx = x / width;
      const t = (tx * 0.45 + ty * 0.55);
      const idx = (y * width + x) * 4;
      buf[idx] = Math.round(c1[0] * (1 - t) + c2[0] * t);
      buf[idx + 1] = Math.round(c1[1] * (1 - t) + c2[1] * t);
      buf[idx + 2] = Math.round(c1[2] * (1 - t) + c2[2] * t);
      buf[idx + 3] = 255;
    }
  }
  for (const a of accents) {
    fillCircle(buf, width, height, a.x * width, a.y * height, a.r, a.col[0], a.col[1], a.col[2], a.alpha);
  }
  const tmpPng = path.join(TMP_DIR, path.basename(outWebp, ".webp") + ".png");
  fs.writeFileSync(tmpPng, encodePng(width, height, buf));
  execFileSync(
    "ffmpeg",
    ["-y", "-i", tmpPng, "-c:v", "libwebp", "-quality", "85", outWebp],
    { stdio: "ignore" }
  );
}

function drawSpicePng(outPng, kind) {
  if (fs.existsSync(outPng)) return;
  const size = 280;
  const buf = Buffer.alloc(size * size * 4); // transparent by default

  if (kind === "chilli") {
    for (let i = 0; i < 24; i++) {
      const t = i / 23;
      const x = 60 + t * 155;
      const y = 175 - Math.sin(t * Math.PI * 0.85) * 85 + t * 22;
      const rad = Math.max(4, 24 * (1 - t * 0.78));
      fillCircle(buf, size, size, x, y, rad, 188, 42, 28, 250);
      fillCircle(buf, size, size, x - 3, y - 5, rad * 0.45, 224, 86, 54, 150);
    }
    fillEllipse(buf, size, size, 50, 175, 16, 8, -0.5, 68, 118, 48, 255);
  } else if (kind === "onion") {
    for (let r = 82; r >= 26; r -= 16) {
      fillCircle(buf, size, size, 140, 140, r, 145, 48, 86, 230);
      fillCircle(buf, size, size, 140, 140, r - 6, 246, 232, 238, 210);
      fillCircle(buf, size, size, 140, 140, r - 11, 0, 0, 0, 0);
    }
    // Hollow rings cleanly
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const d = Math.hypot(x - 140, y - 140);
        const idx = (y * size + x) * 4;
        const inRing =
          (d >= 68 && d <= 86) ||
          (d >= 46 && d <= 60) ||
          (d >= 24 && d <= 36);
        if (!inRing) {
          buf[idx + 3] = 0;
        } else {
          buf[idx] = d > 65 ? 142 : 184;
          buf[idx + 1] = d > 65 ? 45 : 74;
          buf[idx + 2] = d > 65 ? 88 : 122;
          buf[idx + 3] = 235;
        }
      }
    }
  } else if (kind === "coriander") {
    const lobes = [
      [140, 96, 36, 46, 0],
      [96, 134, 34, 42, -0.7],
      [184, 134, 34, 42, 0.7],
      [112, 178, 26, 34, -0.4],
      [168, 178, 26, 34, 0.4],
    ];
    for (const [cx, cy, rx, ry, rot] of lobes) {
      fillEllipse(buf, size, size, cx, cy, rx, ry, rot, 58, 122, 62, 245);
      fillEllipse(buf, size, size, cx - 4, cy - 6, rx * 0.55, ry * 0.55, rot, 92, 158, 86, 180);
    }
    fillEllipse(buf, size, size, 140, 215, 5, 36, 0.05, 68, 118, 52, 245);
  } else if (kind === "star-anise") {
    for (let i = 0; i < 8; i++) {
      const ang = (i / 8) * Math.PI * 2;
      const px = 140 + Math.cos(ang) * 52;
      const py = 140 + Math.sin(ang) * 52;
      fillEllipse(buf, size, size, px, py, 36, 15, ang, 108, 54, 32, 250);
      fillEllipse(buf, size, size, px, py, 20, 7, ang, 158, 88, 44, 210);
    }
    fillCircle(buf, size, size, 140, 140, 20, 82, 38, 22, 255);
  } else if (kind === "cardamom") {
    fillEllipse(buf, size, size, 112, 126, 42, 24, -0.45, 118, 142, 78, 252);
    fillEllipse(buf, size, size, 110, 122, 28, 12, -0.45, 156, 176, 104, 180);
    fillEllipse(buf, size, size, 168, 162, 38, 22, 0.55, 106, 132, 68, 252);
    fillEllipse(buf, size, size, 166, 158, 24, 10, 0.55, 144, 166, 94, 180);
  } else {
    // Brass spoon / mortar utensil silhouette
    fillEllipse(buf, size, size, 140, 88, 34, 46, 0.25, 186, 134, 62, 248);
    fillEllipse(buf, size, size, 140, 88, 22, 32, 0.25, 218, 172, 98, 210);
    for (let i = 0; i < 20; i++) {
      const t = i / 19;
      fillCircle(buf, size, size, 130 - t * 28, 125 + t * 112, 7, 176, 124, 56, 250);
    }
  }

  fs.writeFileSync(outPng, encodePng(size, size, buf));
}

const DISH_PALETTES = {
  "paneer-tikka.webp": [[248, 238, 224], [228, 208, 184], [244, 238, 228], [218, 120, 48], [236, 160, 62], [72, 138, 72]],
  "chicken-65.webp": [[246, 236, 222], [222, 198, 174], [244, 236, 226], [176, 48, 32], [212, 74, 42], [58, 114, 52]],
  "hara-bhara.webp": [[246, 239, 228], [222, 210, 188], [246, 240, 230], [74, 126, 62], [116, 162, 82], [224, 172, 74]],
  "butter-chicken.webp": [[248, 238, 224], [224, 202, 178], [245, 238, 228], [194, 78, 38], [226, 126, 56], [248, 232, 204]],
  "dal-makhani.webp": [[246, 238, 226], [224, 206, 184], [242, 234, 224], [78, 42, 28], [124, 68, 42], [245, 232, 212]],
  "biryani.webp": [[248, 239, 224], [225, 205, 180], [238, 226, 210], [218, 164, 62], [186, 86, 38], [88, 134, 64]],
  "gulab-jamun.webp": [[246, 238, 224], [222, 200, 176], [244, 236, 224], [148, 74, 34], [112, 52, 24], [212, 172, 78]],
  "rasmalai.webp": [[248, 241, 230], [228, 212, 190], [248, 244, 236], [242, 214, 134], [248, 236, 186], [108, 152, 84]],
  "kulfi.webp": [[246, 239, 228], [226, 208, 186], [245, 239, 229], [236, 218, 182], [198, 146, 78], [102, 146, 82]],
};

for (const [file, pal] of Object.entries(DISH_PALETTES)) {
  drawDishPlaceholder(path.join(PUB_IMAGES, file), pal);
}

drawWidePlaceholder(
  path.join(PUB_IMAGES, "story-spices.webp"),
  960,
  720,
  [43, 23, 16],
  [124, 56, 30],
  [
    { x: 0.25, y: 0.4, r: 150, col: [180, 83, 42], alpha: 190 },
    { x: 0.62, y: 0.55, r: 190, col: [217, 146, 58], alpha: 150 },
    { x: 0.78, y: 0.28, r: 110, col: [98, 134, 72], alpha: 160 },
  ]
);

drawWidePlaceholder(
  path.join(PUB_IMAGES, "..", "og-image.webp"),
  1200,
  630,
  [246, 239, 228],
  [234, 218, 196],
  [
    { x: 0.8, y: 0.5, r: 220, col: [180, 83, 42], alpha: 210 },
    { x: 0.8, y: 0.5, r: 150, col: [217, 146, 58], alpha: 180 },
    { x: 0.16, y: 0.22, r: 90, col: [43, 23, 16], alpha: 45 },
  ]
);

const GALLERY_PALS = [
  [[244, 232, 216], [198, 118, 72], [{ x: 0.5, y: 0.5, r: 180, col: [180, 83, 42], alpha: 200 }]],
  [[246, 236, 220], [180, 83, 42], [{ x: 0.48, y: 0.52, r: 170, col: [224, 152, 62], alpha: 210 }]],
  [[43, 23, 16], [148, 74, 38], [{ x: 0.5, y: 0.5, r: 165, col: [218, 168, 72], alpha: 195 }]],
  [[240, 226, 204], [164, 58, 36], [{ x: 0.52, y: 0.48, r: 175, col: [72, 126, 62], alpha: 170 }]],
  [[62, 34, 24], [116, 64, 42], [{ x: 0.5, y: 0.5, r: 160, col: [246, 239, 228], alpha: 165 }]],
  [[248, 240, 226], [218, 164, 86], [{ x: 0.5, y: 0.5, r: 155, col: [112, 156, 86], alpha: 165 }]],
];

GALLERY_PALS.forEach(([c1, c2, acc], i) => {
  drawWidePlaceholder(
    path.join(PUB_GALLERY, `gallery-${i + 1}.webp`),
    800,
    800,
    c1,
    c2,
    acc
  );
});

for (const kind of ["chilli", "onion", "coriander", "star-anise", "cardamom", "utensil"]) {
  drawSpicePng(path.join(PUB_SPICES, `${kind}.png`), kind);
}

fs.rmSync(TMP_DIR, { recursive: true, force: true });
console.log("Generated placeholder WebP dishes, gallery, OG preview, and transparent spice PNGs.");
