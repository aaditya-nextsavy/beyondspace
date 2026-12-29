// Builds the link-preview image (Open Graph / Twitter card) shown when the site is shared on
// WhatsApp, iMessage, LinkedIn, Slack, X and so on. Writes src/app/opengraph-image.jpg, which
// Next.js picks up automatically and adds as og:image and twitter:image for every page.
//
// The card is laid out in HTML with the site's own fonts and photographed by headless Chrome
// (or Edge), then compressed to JPEG with sharp so it stays well under WhatsApp's ~300 KB limit.
//
// Run with: node scripts/generate-og-image.mjs
// Set CHROME_PATH if Chrome/Edge is not in a standard location.

import { execFileSync } from "node:child_process";
import { existsSync } from "node:fs";
import { mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { pathToFileURL } from "node:url";
import sharp from "sharp";

const W = 1200;
const H = 630;
const root = path.resolve(".");
const url = (p) => pathToFileURL(path.join(root, p)).href;

const browsers = [
  process.env.CHROME_PATH,
  "C:/Program Files/Google/Chrome/Application/chrome.exe",
  "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  "/usr/bin/google-chrome",
  "/usr/bin/chromium",
].filter(Boolean);
const browser = browsers.find((b) => existsSync(b));
if (!browser) throw new Error("Chrome or Edge not found. Set CHROME_PATH.");

// The monogram, drawn in ivory over the photo.
const mono = (await readFile(path.join(root, "public/images/brand/mono-charcoal.svg"), "utf8")).replace(
  /#292621/g,
  "#F5F1EE",
);

const html = `<!doctype html><html><head><meta charset="utf-8"><style>
@font-face { font-family: BSDisplay; src: url(${url("src/app/fonts/bodoni-moda-latin-opsz-normal.woff2")}); font-weight: 400 900; }
@font-face { font-family: BSSerif; src: url(${url("src/app/fonts/cormorant-garamond-latin-300-normal.woff2")}); font-weight: 300; }
@font-face { font-family: BSSans; src: url(${url("src/app/fonts/montserrat-latin-500-normal.woff2")}); font-weight: 500; }
* { margin: 0; box-sizing: border-box; }
html, body { width: ${W}px; height: ${H}px; overflow: hidden; background: #F5F1EE; color: #292621; }
.card { display: grid; grid-template-columns: 600px 1fr; width: 100%; height: 100%; }
.photo { position: relative; background: url(${url("public/images/projects/hero-living.webp")}) 45% center / cover; }
.photo::after { content: ""; position: absolute; inset: 0; background: linear-gradient(180deg, rgba(41,38,33,0) 55%, rgba(41,38,33,.45)); }
.photo svg { position: absolute; left: 44px; bottom: 40px; width: 92px; height: auto; z-index: 1; }
.text { display: flex; flex-direction: column; justify-content: space-between; padding: 56px 64px 52px; }
.tag { font: 500 15px/1 BSSans; letter-spacing: .22em; text-transform: uppercase; color: #77726d; }
h1 { font: 400 92px/0.98 BSDisplay; font-optical-sizing: auto; letter-spacing: -.015em; }
p { font: 300 31px/1.25 BSSerif; color: #292621; max-width: 440px; margin-top: 28px; }
.rule { height: 1px; background: rgba(41,38,33,.2); margin-bottom: 20px; }
.foot { display: flex; justify-content: space-between; font: 500 13px/1 BSSans; letter-spacing: .2em; text-transform: uppercase; color: #77726d; }
</style></head><body><div class="card">
<div class="photo">${mono}</div>
<div class="text">
  <div class="tag">Interior &amp; spatial design practice</div>
  <div><h1>Beyond<br>Spaces</h1><p>Rooms, objects and everything between. Led by Krupa&nbsp;Shah.</p></div>
  <div><div class="rule"></div><div class="foot"><span>Design</span><span>Procurement</span><span>Exports</span></div></div>
</div>
</div></body></html>`;

const tmp = await mkdtemp(path.join(os.tmpdir(), "og-"));
const htmlFile = path.join(tmp, "card.html");
const pngFile = path.join(tmp, "card.png");
await writeFile(htmlFile, html);

execFileSync(browser, [
  "--headless=new",
  "--disable-gpu",
  "--hide-scrollbars",
  "--allow-file-access-from-files",
  "--force-device-scale-factor=1",
  "--virtual-time-budget=3000",
  `--window-size=${W},${H}`,
  `--screenshot=${pngFile}`,
  pathToFileURL(htmlFile).href,
]);

const out = path.join(root, "src/app/opengraph-image.jpg");
const info = await sharp(pngFile).resize(W, H).jpeg({ quality: 86, mozjpeg: true }).toFile(out);
await rm(tmp, { recursive: true, force: true });
console.log(`Wrote ${path.relative(root, out)} (${info.width}x${info.height}, ${Math.round(info.size / 1024)} KB)`);

// Home-screen icon for iPhones/iPads (and the logo in the structured data): the charcoal monogram
// on the site's ivory, 180x180 as Apple asks.
const icon = path.join(root, "public/images/brand/apple-touch-icon.png");
const mark = await sharp(path.join(root, "public/images/brand/mono-charcoal.svg"), { density: 300 })
  .resize({ width: 124, height: 124, fit: "contain", background: "#00000000" })
  .png()
  .toBuffer();
await sharp({ create: { width: 180, height: 180, channels: 4, background: "#F5F1EE" } })
  .composite([{ input: mark, gravity: "centre" }])
  .png()
  .toFile(icon);
console.log(`Wrote ${path.relative(root, icon)}`);
