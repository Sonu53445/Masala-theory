import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";

const ROOT = process.cwd();
const VIDEO_PATH = path.join(ROOT, "hero.mp4");
const SWEET3_DIR = path.join(ROOT, "mithaii", "sweet 3");
const FRAMES_DIR = path.join(ROOT, "public", "hero-frames");
const MANIFEST_PATH = path.join(FRAMES_DIR, "manifest.json");

fs.mkdirSync(FRAMES_DIR, { recursive: true });

// Remove all old hero frames before generating new ones
for (const file of fs.readdirSync(FRAMES_DIR)) {
  if (/^frame-\d+\.webp$/i.test(file)) {
    fs.unlinkSync(path.join(FRAMES_DIR, file));
  }
}

if (fs.existsSync(VIDEO_PATH)) {
  console.log("Extracting ~135 compressed WebP frames from hero.mp4...");
  // Probe duration to hit ~135 frames regardless of clip length
  const durationOut = execFileSync(
    "ffprobe",
    [
      "-v",
      "error",
      "-show_entries",
      "format=duration",
      "-of",
      "default=noprint_wrappers=1:nokey=1",
      VIDEO_PATH,
    ],
    { encoding: "utf8" }
  ).trim();
  const duration = Math.max(1, parseFloat(durationOut) || 10);
  const targetFps = Math.max(10, Math.min(24, +(135 / duration).toFixed(2)));

  execFileSync(
    "ffmpeg",
    [
      "-y",
      "-i",
      VIDEO_PATH,
      "-vf",
      `fps=${targetFps},scale=1280:-2:flags=lanczos`,
      "-c:v",
      "libwebp",
      "-quality",
      "74",
      "-compression_level",
      "4",
      path.join(FRAMES_DIR, "frame-%04d.webp"),
    ],
    { stdio: "inherit" }
  );

  const frames = fs
    .readdirSync(FRAMES_DIR)
    .filter((f) => /^frame-\d+\.webp$/i.test(f))
    .sort()
    .map((f) => `/hero-frames/${f}`);

  fs.writeFileSync(
    MANIFEST_PATH,
    JSON.stringify(
      {
        hasVideo: true,
        source: "hero.mp4",
        frameCount: frames.length,
        cuts: { sizzleStart: 0.34, serveStart: 0.67 },
        frames,
      },
      null,
      2
    )
  );
  console.log(`Extracted ${frames.length} WebP frames from hero.mp4.`);
  process.exit(0);
}

if (fs.existsSync(SWEET3_DIR)) {
  const jpgs = fs
    .readdirSync(SWEET3_DIR)
    .filter((f) => /^ezgif-frame-\d+\.jpg$/i.test(f))
    .sort();

  const TARGET_FRAMES = 135;
  const total = jpgs.length;
  // Build evenly spaced 135-frame list from the 190 JPG frames (preserving exact first & last frame)
  const tmpDir = path.join(ROOT, ".tmp-hero-seq");
  fs.rmSync(tmpDir, { recursive: true, force: true });
  fs.mkdirSync(tmpDir, { recursive: true });

  for (let i = 0; i < TARGET_FRAMES; i++) {
    const srcIdx = Math.round((i / (TARGET_FRAMES - 1)) * (total - 1));
    const srcFile = path.join(SWEET3_DIR, jpgs[srcIdx]);
    const dstFile = path.join(tmpDir, `seq-${String(i + 1).padStart(4, "0")}.jpg`);
    fs.copyFileSync(srcFile, dstFile);
  }

  console.log(`Converting ${TARGET_FRAMES} sampled frames from mithaii/sweet 3 to compressed WebP...`);
  execFileSync(
    "ffmpeg",
    [
      "-y",
      "-framerate",
      "24",
      "-i",
      path.join(tmpDir, "seq-%04d.jpg"),
      "-vf",
      "scale=1280:-2:flags=lanczos",
      "-c:v",
      "libwebp",
      "-quality",
      "74",
      "-compression_level",
      "4",
      path.join(FRAMES_DIR, "frame-%04d.webp"),
    ],
    { stdio: "inherit" }
  );

  fs.rmSync(tmpDir, { recursive: true, force: true });

  const frames = fs
    .readdirSync(FRAMES_DIR)
    .filter((f) => /^frame-\d+\.webp$/i.test(f))
    .sort()
    .map((f) => `/hero-frames/${f}`);

  // Verified dissolves in mithaii/sweet 3:
  // Clip 1 (GRIND): frames 001..078 -> cut midpoint ~ frame 79 / 190 (~0.415)
  // Clip 2 (SIZZLE): frames 079..138 -> cut midpoint ~ frame 138 / 190 (~0.730)
  // Clip 3 (SERVE): frames 139..190 -> 0.730..1.000
  fs.writeFileSync(
    MANIFEST_PATH,
    JSON.stringify(
      {
        hasVideo: true,
        source: "mithaii/sweet 3",
        frameCount: frames.length,
        cuts: { sizzleStart: 0.415, serveStart: 0.73 },
        frames,
      },
      null,
      2
    )
  );
  console.log(`Extracted ${frames.length} WebP frames to public/hero-frames/.`);
  process.exit(0);
}

console.log("Neither hero.mp4 nor mithaii/sweet 3 was found.");
