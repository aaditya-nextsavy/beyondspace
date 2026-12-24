// Makes smaller copies of the site's photographs so small screens and small frames (the monogram
// lenses, the capsule in the invitation, the hover photo) download only the pixels they show.
// The originals stay as they are and are still used wherever the full size is needed.
//
//   public/images/sized/<folder>/<name>-<width>.webp   the copies
//   src/content/image-sizes.json                        { "/images/<folder>/<name>.webp": [width, height, [copy widths]] }
//
// src/lib/img.ts reads the JSON to build srcset; an image missing from it simply has no srcset.
// Run with: node scripts/generate-responsive-images.mjs   (again whenever a photograph is added or replaced)

import { mkdir, readdir, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

const FOLDERS = ["projects", "placeholders", "testimonials"];
const WIDTHS = [320, 640, 960, 1280, 1920, 2560];

const pub = path.resolve("public");
const outRoot = path.join(pub, "images/sized");
await rm(outRoot, { recursive: true, force: true });

const manifest = {};
for (const folder of FOLDERS) {
  const dir = path.join(pub, "images", folder);
  await mkdir(path.join(outRoot, folder), { recursive: true });
  for (const file of (await readdir(dir)).filter((f) => f.endsWith(".webp")).sort()) {
    const src = path.join(dir, file);
    const { width, height } = await sharp(src).metadata();
    const name = file.replace(/\.webp$/, "");
    // only copies clearly smaller than the original (at least 15% narrower)
    const widths = WIDTHS.filter((w) => w <= width * 0.85);
    for (const w of widths) {
      await sharp(src)
        .resize({ width: w })
        .webp({ quality: 82, effort: 5 })
        .toFile(path.join(outRoot, folder, `${name}-${w}.webp`));
    }
    manifest[`/images/${folder}/${file}`] = [width, height, widths];
  }
}

await writeFile(path.resolve("src/content/image-sizes.json"), JSON.stringify(manifest, null, 2) + "\n");
console.log(`Sized ${Object.keys(manifest).length} images into public/images/sized`);
