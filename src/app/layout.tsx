import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import "@/styles/base.css";
import "@/styles/nav.css";
import "@/styles/hero.css";
import "@/styles/work.css";
import "@/styles/services.css";
import "@/styles/testimonials.css";
import "@/styles/invite.css";
import "@/styles/footer.css";
import "@/styles/drawers.css";
import "@/styles/legal.css";
import "@/styles/notfound.css";
import "@/styles/responsive.css";

/**
 * Fonts are self-hosted (OFL licensed, from Google Fonts via Fontsource) so the build needs no network.
 *  - Bodoni Moda (variable: weight 400–900, optical size 6–96) → display: hero name, headings, services, menu
 *  - Cormorant Garamond Light → serif text, links, quotes, form fields
 *  - Montserrat 400/500 → menu bar, labels (.tag), body copy
 */
const display = localFont({
  src: "./fonts/bodoni-moda-latin-opsz-normal.woff2",
  weight: "400 900",
  variable: "--f-display",
  display: "swap",
});
const serif = localFont({
  src: "./fonts/cormorant-garamond-latin-300-normal.woff2",
  weight: "300",
  variable: "--f-serif",
  display: "swap",
});
const sans = localFont({
  src: [
    { path: "./fonts/montserrat-latin-400-normal.woff2", weight: "400" },
    { path: "./fonts/montserrat-latin-500-normal.woff2", weight: "500" },
  ],
  variable: "--f-sans",
  display: "swap",
});

/**
 * Public origin, so link previews get an absolute og:image URL (crawlers can't follow relative ones).
 * SITE_URL may be given without a protocol (e.g. "example.vercel.app"); https is assumed then.
 */
function siteOrigin() {
  const raw = (process.env.SITE_URL || process.env.VERCEL_PROJECT_PRODUCTION_URL || "localhost:3000").trim();
  return new URL(/^https?:\/\//.test(raw) ? raw : `${raw.startsWith("localhost") ? "http" : "https"}://${raw}`);
}

const title = "Beyond Spaces — Interior & spatial design studio";
const description = "An interior & spatial design studio led by Krupa Shah — rooms, objects and everything between.";

// The preview image itself is app/opengraph-image.jpg (made by scripts/generate-og-image.mjs);
// Next.js adds it as og:image and twitter:image on every page.
export const metadata: Metadata = {
  metadataBase: siteOrigin(),
  title,
  description,
  icons: { icon: "/images/brand/mono-charcoal.svg" },
  openGraph: {
    type: "website",
    siteName: "Beyond Spaces",
    title,
    description,
    url: "/",
    locale: "en_IN",
  },
  twitter: { card: "summary_large_image", title, description },
};

export const viewport: Viewport = { themeColor: "#F5F1EE", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${display.variable} ${serif.variable} ${sans.variable}`}>
      <body>{children}</body>
    </html>
  );
}
