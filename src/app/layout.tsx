import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { indexable, pageMetadata, siteName, siteOrigin } from "@/lib/seo";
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

// Defaults for every page; each page adds its own title and canonical URL (lib/seo.ts).
// The share image is app/opengraph-image.jpg (scripts/generate-og-image.mjs); Next.js adds it
// as og:image and twitter:image on every page. metadataBase makes those URLs absolute.
export const metadata: Metadata = {
  metadataBase: siteOrigin(),
  ...pageMetadata(),
  applicationName: siteName,
  authors: [{ name: "Krupa Shah" }],
  icons: {
    icon: "/images/brand/mono-charcoal.svg",
    apple: "/images/brand/apple-touch-icon.png",
  },
  // staging and previews stay out of search results; see indexable() in lib/seo.ts
  robots: indexable() ? { index: true, follow: true } : { index: false, follow: false },
};

export const viewport: Viewport = { themeColor: "#F5F1EE", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    // suppressHydrationWarning: the head script may add "seen" to <html> before React hydrates
    <html lang="en" className={`${display.variable} ${serif.variable} ${sans.variable}`} suppressHydrationWarning>
      <head>
        {/* the loader has already played this session (cookie set in components/Hero.tsx): hide it before first paint */}
        <script
          dangerouslySetInnerHTML={{
            __html: `if(document.cookie.split("; ").indexOf("bs_intro=1")>-1)document.documentElement.classList.add("seen")`,
          }}
        />
      </head>
      <body>{children}</body>
    </html>
  );
}
