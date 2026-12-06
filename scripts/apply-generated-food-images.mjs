import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";

const ROOT = process.cwd();
const ARTIFACTS = "C:\\Users\\ITS\\.gemini\\antigravity\\brain\\22ccc17f-2ba1-418d-8e47-0d09fd16fc35";
const PUB_IMAGES = path.join(ROOT, "public", "images");
const PUB_ING = path.join(ROOT, "public", "ingredients");
const PUB_EXTRAS = path.join(ROOT, "public", "extras");
const PUB_GALLERY = path.join(ROOT, "public", "gallery");

function makeCirclePng(srcPath, dstPath, cropFilter, size = 680) {
  if (!fs.existsSync(srcPath)) {
    console.warn(`Missing source: ${srcPath}`);
    return;
  }
  const vf = [
    cropFilter,
    `scale=${size}:${size}:flags=lanczos`,
    "format=rgba",
    "geq=r='r(X,Y)':g='g(X,Y)':b='b(X,Y)':a='if(lte(hypot(X-W/2,Y-H/2),W/2-6),255,if(lte(hypot(X-W/2,Y-H/2),W/2-2),255*(W/2-2-hypot(X-W/2,Y-H/2))/4,0))'",
  ]
    .filter(Boolean)
    .join(",");

  execFileSync("ffmpeg", ["-y", "-i", srcPath, "-vf", vf, dstPath], {
    stdio: "ignore",
  });
  console.log(`Wrote ${path.relative(ROOT, dstPath)}`);
}

function makeWebp(srcPath, dstPath, cropFilter = "", size = 760) {
  if (!fs.existsSync(srcPath)) return;
  const vf = [cropFilter, `scale=${size}:${size}:flags=lanczos`]
    .filter(Boolean)
    .join(",");
  execFileSync(
    "ffmpeg",
    ["-y", "-i", srcPath, "-vf", vf, "-c:v", "libwebp", "-quality", "86", dstPath],
    { stdio: "ignore" }
  );
  console.log(`Wrote ${path.relative(ROOT, dstPath)}`);
}

const gen = (name) => path.join(ARTIFACTS, name);
const mth = (rel) => path.join(ROOT, "mithaii", rel);

// 1. Update Dishes (both transparent top-view PNGs for Menu Showcase and WebPs for Signature/Gallery)
makeCirclePng(gen("paneer_tikka_1796485823331.jpg"), path.join(PUB_IMAGES, "paneer-tikka.png"), "crop=720:720:152:152");
makeWebp(gen("paneer_tikka_1796485823331.jpg"), path.join(PUB_IMAGES, "paneer-tikka.webp"));

makeCirclePng(gen("chicken_65_1796485835342.jpg"), path.join(PUB_IMAGES, "chicken-65.png"), "crop=705:705:160:160");
makeWebp(gen("chicken_65_1796485835342.jpg"), path.join(PUB_IMAGES, "chicken-65.webp"));
makeWebp(gen("chicken_65_1796485835342.jpg"), path.join(PUB_GALLERY, "gallery-4.webp"), "", 800);

makeCirclePng(gen("hara_bhara_1796485848291.jpg"), path.join(PUB_IMAGES, "hara-bhara.png"), "crop=676:676:174:174");
makeWebp(gen("hara_bhara_1796485848291.jpg"), path.join(PUB_IMAGES, "hara-bhara.webp"));

makeCirclePng(gen("dal_makhani_1796485825555.jpg"), path.join(PUB_IMAGES, "dal-makhani.png"), "crop=620:620:202:202");
makeWebp(gen("dal_makhani_1796485825555.jpg"), path.join(PUB_IMAGES, "dal-makhani.webp"));
makeWebp(gen("dal_makhani_1796485825555.jpg"), path.join(PUB_GALLERY, "gallery-5.webp"), "", 800);

makeCirclePng(gen("biryani_1796485846184.jpg"), path.join(PUB_IMAGES, "biryani.png"), "crop=720:720:152:152");
makeCirclePng(gen("biryani_1796485846184.jpg"), path.join(PUB_IMAGES, "top-view-dish.png"), "crop=720:720:152:152");
makeWebp(gen("biryani_1796485846184.jpg"), path.join(PUB_IMAGES, "biryani.webp"));

makeCirclePng(gen("butter_chicken_overhead_1796536137130.jpg"), path.join(PUB_IMAGES, "butter-chicken.png"), "crop=696:696:164:158");
makeWebp(gen("butter_chicken_overhead_1796536137130.jpg"), path.join(PUB_IMAGES, "butter-chicken.webp"));
makeWebp(gen("butter_chicken_overhead_1796536137130.jpg"), path.join(PUB_GALLERY, "gallery-2.webp"), "", 800);

makeCirclePng(gen("gulab_jamun_flatlay_1796536140531.jpg"), path.join(PUB_IMAGES, "gulab-jamun.png"), "crop=724:724:150:150");
makeWebp(gen("gulab_jamun_flatlay_1796536140531.jpg"), path.join(PUB_IMAGES, "gulab-jamun.webp"));

makeCirclePng(gen("saffron_rasmalai_bowl_1796536143463.jpg"), path.join(PUB_IMAGES, "rasmalai.png"), "crop=714:714:155:155");
makeWebp(gen("saffron_rasmalai_bowl_1796536143463.jpg"), path.join(PUB_IMAGES, "rasmalai.webp"));

// Kulfi / Malai Kulfi medallions in chilled saffron-cardamom rabri
makeCirclePng(gen("malai_kulfi_rabri_flatlay_1796536624963.jpg"), path.join(PUB_IMAGES, "kulfi.png"), "crop=722:722:151:151");
makeWebp(gen("malai_kulfi_rabri_flatlay_1796536624963.jpg"), path.join(PUB_IMAGES, "kulfi.webp"));

// 2. Generated Ingredients (180x180 crisp circular thumbnails)
makeCirclePng(gen("paneer_1796485823109.jpg"), path.join(PUB_ING, "paneer.png"), "crop=760:760:132:132", 200);
makeCirclePng(gen("mint_1796485841149.jpg"), path.join(PUB_ING, "mint.png"), "crop=740:740:142:142", 200);
makeCirclePng(gen("ingredient_tomato_1796485823946.jpg"), path.join(PUB_ING, "tomato.png"), "crop=780:780:122:132", 200);
makeCirclePng(gen("ingredient_cream_1796485836660.jpg"), path.join(PUB_ING, "cream.png"), "crop=560:560:232:232", 200);
makeCirclePng(gen("ingredient_lentils_1796485851259.jpg"), path.join(PUB_ING, "lentils.png"), "crop=520:520:252:252", 200);

// 3. Real photo detail crops from generated dishes & mithaii sequences for remaining ingredients
makeCirclePng(gen("paneer_tikka_1796485823331.jpg"), path.join(PUB_ING, "capsicum.png"), "crop=320:320:260:240", 200);
makeCirclePng(mth("sweet 3/ezgif-frame-050.jpg"), path.join(PUB_ING, "spices.png"), "crop=620:620:650:440", 200);
makeCirclePng(gen("chicken_65_1796485835342.jpg"), path.join(PUB_ING, "chicken.png"), "crop=340:340:340:340", 200);
makeCirclePng(mth("sweet 3/ezgif-frame-100.jpg"), path.join(PUB_ING, "curry-leaves.png"), "crop=540:540:640:480", 200);
makeCirclePng(mth("sweet 3/ezgif-frame-001.jpg"), path.join(PUB_ING, "chilli.png"), "crop=460:460:860:120", 200);
makeCirclePng(gen("hara_bhara_1796485848291.jpg"), path.join(PUB_ING, "spinach.png"), "crop=280:280:370:360", 200);
makeCirclePng(mth("sweets/ezgif-frame-159.jpg"), path.join(PUB_ING, "peas.png"), "crop=245:245:1245:395", 200);
makeCirclePng(gen("biryani_1796485846184.jpg"), path.join(PUB_ING, "basmati.png"), "crop=380:380:320:320", 200);
makeCirclePng(mth("sweet 2/ezgif-frame-159.jpg"), path.join(PUB_ING, "cardamom.png"), "crop=420:420:840:520", 200);
makeCirclePng(gen("saffron_rasmalai_bowl_1796536143463.jpg"), path.join(PUB_ING, "saffron.png"), "crop=320:320:355:245", 200);
makeCirclePng(gen("gulab_jamun_flatlay_1796536140531.jpg"), path.join(PUB_ING, "pistachio.png"), "crop=250:250:380:380", 200);
makeCirclePng(gen("saffron_rasmalai_bowl_1796536143463.jpg"), path.join(PUB_ING, "milk.png"), "crop=360:360:330:450", 200);

// 4. Generated Extras & Real Detail Extras
makeCirclePng(gen("butter_naan_1796485824788.jpg"), path.join(PUB_EXTRAS, "butter-naan.png"), "crop=765:765:128:128", 220);
makeCirclePng(gen("raita_1796485841339.jpg"), path.join(PUB_EXTRAS, "raita.png"), "crop=565:565:228:228", 220);
makeCirclePng(gen("hara_bhara_1796485848291.jpg"), path.join(PUB_EXTRAS, "mint-chutney.png"), "crop=300:300:360:350", 220);
makeCirclePng(gen("butter_chicken_overhead_1796536137130.jpg"), path.join(PUB_EXTRAS, "extra-gravy.png"), "crop=380:380:320:320", 220);
makeCirclePng(mth("sweet 2/ezgif-frame-001.jpg"), path.join(PUB_EXTRAS, "laccha-onion.png"), "crop=380:380:770:120", 220);
makeCirclePng(gen("saffron_rasmalai_bowl_1796536143463.jpg"), path.join(PUB_EXTRAS, "rabri.png"), "crop=340:340:340:260", 220);
makeCirclePng(gen("malai_kulfi_rabri_flatlay_1796536624963.jpg"), path.join(PUB_EXTRAS, "ice-cream.png"), "crop=380:380:320:320", 220);

console.log("Applied all festive high-res dish, ingredient, and extra images.");
