// Turns the Beyond Spaces monogram and social icons into PNGs for the HTML emails in
// /email-templates. Gmail and Outlook don't reliably show SVG images, so emails need PNGs.
// Output goes to public/images/email so the files are hosted at {siteUrl}/images/email/*.png.
//
// Run with: node scripts/generate-email-assets.mjs

import { mkdir, readFile } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

const outDir = path.resolve("public/images/email");
await mkdir(outDir, { recursive: true });

// Palette from src/styles/base.css
const INK = "#292621";
const BG = "#F5F1EE";

// The same monogram the site nav uses. 3x the display width (72px) so it stays sharp on retina screens.
const logoSvg = await readFile(path.resolve("public/images/brand/mono-charcoal.svg"));
await sharp(logoSvg, { density: 300 })
  .resize({ width: 216 })
  .png()
  .toFile(path.join(outDir, "logo.png"));

// 24x24 icon paths, centred inside a rounded ink square.
const socialIcons = {
  instagram:
    '<path d="M12 2c2.72 0 3.06.01 4.12.06 1.07.05 1.8.22 2.43.46.66.26 1.22.6 1.77 1.16.5.5.9 1.1 1.16 1.77.25.64.42 1.37.47 2.43.05 1.06.06 1.4.06 4.12s-.01 3.06-.06 4.12c-.05 1.07-.22 1.8-.47 2.43a4.9 4.9 0 0 1-1.16 1.77c-.5.5-1.1.9-1.77 1.16-.64.25-1.36.42-2.43.47-1.06.05-1.4.06-4.12.06s-3.06-.01-4.12-.06c-1.07-.05-1.8-.22-2.43-.47a4.9 4.9 0 0 1-1.77-1.16 4.9 4.9 0 0 1-1.16-1.77c-.25-.64-.42-1.36-.47-2.43C2.01 15.06 2 14.72 2 12s.01-3.06.06-4.12c.05-1.07.22-1.8.47-2.43.26-.67.6-1.22 1.16-1.77.5-.5 1.1-.9 1.77-1.16.64-.25 1.36-.42 2.43-.47C8.94 2.01 9.28 2 12 2Zm0 5a5 5 0 1 0 0 10 5 5 0 0 0 0-10Zm0 2a3 3 0 1 1 0 6 3 3 0 0 1 0-6Zm5.25-3.5a1.25 1.25 0 1 0 0 2.5 1.25 1.25 0 0 0 0-2.5Z"/>',
  linkedin:
    '<path d="M6.94 5a2 2 0 1 1-4-.002 2 2 0 0 1 4 .002ZM7 8.48H3V21h4V8.48Zm6.32 0H9.34V21h3.94v-6.57c0-3.66 4.77-4 4.77 0V21H22v-7.93c0-6.17-7.06-5.94-8.72-2.91l.04-1.68Z"/>',
  // Simple Icons (CC0)
  pinterest:
    '<path d="M12.017 0C5.396 0 .029 5.367.029 11.987c0 5.079 3.158 9.417 7.618 11.162-.105-.949-.199-2.403.041-3.439.219-.937 1.406-5.957 1.406-5.957s-.359-.72-.359-1.781c0-1.663.967-2.911 2.168-2.911 1.024 0 1.518.769 1.518 1.688 0 1.029-.653 2.567-.992 3.992-.285 1.193.6 2.165 1.775 2.165 2.128 0 3.768-2.245 3.768-5.487 0-2.861-2.063-4.869-5.008-4.869-3.41 0-5.409 2.562-5.409 5.199 0 1.033.394 2.143.889 2.741.099.12.112.225.085.345-.09.375-.293 1.199-.334 1.363-.053.225-.172.271-.401.165-1.495-.69-2.433-2.878-2.433-4.646 0-3.776 2.748-7.252 7.92-7.252 4.158 0 7.392 2.967 7.392 6.923 0 4.135-2.607 7.462-6.233 7.462-1.214 0-2.354-.629-2.758-1.379l-.749 2.848c-.269 1.045-1.004 2.352-1.498 3.146 1.123.345 2.306.535 3.55.535 6.607 0 11.985-5.365 11.985-11.987C23.97 5.39 18.592.026 11.985.026L12.017 0z"/>',
};

const size = 96;
const iconSize = 44;
const offset = (size - iconSize) / 2;
const scale = iconSize / 24;

for (const [name, pathMarkup] of Object.entries(socialIcons)) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">
    <rect width="${size}" height="${size}" rx="16" fill="${INK}"/>
    <g transform="translate(${offset},${offset}) scale(${scale})" fill="${BG}">${pathMarkup}</g>
  </svg>`;
  await sharp(Buffer.from(svg)).png().toFile(path.join(outDir, `social-${name}.png`));
}

console.log("Generated email assets in", outDir);
