import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";

const ROOT = process.cwd();
const PUB_IMAGES = path.join(ROOT, "public", "images");
const PUB_GALLERY = path.join(ROOT, "public", "gallery");
const PUB_ROOT = path.join(ROOT, "public");

fs.mkdirSync(PUB_IMAGES, { recursive: true });
fs.mkdirSync(PUB_GALLERY, { recursive: true });

function toWebp(srcRel, dstPath, filter, quality = 84) {
  const srcPath = path.join(ROOT, srcRel);
  if (!fs.existsSync(srcPath)) {
    console.warn(`Missing source image: ${srcRel}`);
    return;
  }
  const args = ["-y", "-i", srcPath];
  if (filter) {
    args.push("-vf", filter);
  }
  args.push("-c:v", "libwebp", "-quality", String(quality), dstPath);
  execFileSync("ffmpeg", args, { stdio: "ignore" });
  console.log(`Wrote ${path.relative(ROOT, dstPath)}`);
}

// 1. Real dish photos from the 3 mithaii sequences (center-cropped square for round plates)
toWebp(
  "mithaii/sweet 2/ezgif-frame-001.jpg",
  path.join(PUB_IMAGES, "paneer-tikka.webp"),
  "crop=1020:1020:450:30,scale=720:720:flags=lanczos"
);
toWebp(
  "mithaii/sweet 3/ezgif-frame-190.jpg",
  path.join(PUB_IMAGES, "butter-chicken.webp"),
  "crop=1060:1060:430:20,scale=720:720:flags=lanczos"
);
toWebp(
  "mithaii/sweet 2/ezgif-frame-159.jpg",
  path.join(PUB_IMAGES, "biryani.webp"),
  "crop=1060:1060:430:20,scale=720:720:flags=lanczos"
);
toWebp(
  "mithaii/sweets/ezgif-frame-001.jpg",
  path.join(PUB_IMAGES, "gulab-jamun.webp"),
  "crop=1040:1040:440:40,scale=720:720:flags=lanczos"
);
toWebp(
  "mithaii/sweets/ezgif-frame-159.jpg",
  path.join(PUB_IMAGES, "rasmalai.webp"),
  "crop=370:370:490:665,scale=720:720:flags=lanczos"
);

// 2. Signature overhead feast & Story mortar image & OG social preview
toWebp(
  "mithaii/sweets/ezgif-frame-159.jpg",
  path.join(PUB_IMAGES, "signature-feast.webp"),
  "crop=1080:1080:420:0,scale=900:900:flags=lanczos"
);
toWebp(
  "mithaii/sweet 3/ezgif-frame-050.jpg",
  path.join(PUB_IMAGES, "story-spices.webp"),
  "scale=1080:-2:flags=lanczos"
);
toWebp(
  "mithaii/sweets/ezgif-frame-159.jpg",
  path.join(PUB_ROOT, "og-image.webp"),
  "scale=1200:630:force_original_aspect_ratio=increase,crop=1200:630"
);

// 3. Real Gallery photos across all 3 sequences
const GALLERY_SOURCES = [
  ["mithaii/sweet 2/ezgif-frame-001.jpg", "gallery-1.webp"],
  ["mithaii/sweet 3/ezgif-frame-190.jpg", "gallery-2.webp"],
  ["mithaii/sweet 2/ezgif-frame-159.jpg", "gallery-3.webp"],
  ["mithaii/sweet 3/ezgif-frame-100.jpg", "gallery-4.webp"],
  ["mithaii/sweets/ezgif-frame-001.jpg", "gallery-5.webp"],
  ["mithaii/sweets/ezgif-frame-159.jpg", "gallery-6.webp"],
];

for (const [src, dst] of GALLERY_SOURCES) {
  toWebp(
    src,
    path.join(PUB_GALLERY, dst),
    "crop=1080:1080:420:0,scale=800:800:flags=lanczos"
  );
}
