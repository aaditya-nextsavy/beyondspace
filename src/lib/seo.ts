/**
 * Search and sharing: the site's public address, whether search engines may index it, and the
 * per-page metadata (canonical URL, Open Graph, Twitter). Used by app/layout.tsx, each page,
 * app/robots.ts and app/sitemap.ts.
 *
 * Indexing is switched on by the address alone: SITE_URL on *.vercel.app or localhost (staging,
 * previews, development) gets "noindex"; any other domain is indexed. Moving SITE_URL to the
 * client's domain at launch is all it takes. ALLOW_INDEXING=true / false overrides it.
 */
import type { Metadata } from "next";

/** SITE_URL may be given without a protocol (e.g. "example.vercel.app"); https is assumed then. */
export function siteOrigin(): URL {
  const raw = (process.env.SITE_URL || process.env.VERCEL_PROJECT_PRODUCTION_URL || "localhost:3000").trim();
  return new URL(/^https?:\/\//.test(raw) ? raw : `${raw.startsWith("localhost") ? "http" : "https"}://${raw}`);
}

export function indexable(): boolean {
  const force = process.env.ALLOW_INDEXING?.trim().toLowerCase();
  if (force === "true") return true;
  if (force === "false") return false;
  const host = siteOrigin().hostname;
  return !(host === "localhost" || host === "127.0.0.1" || host.endsWith(".vercel.app"));
}

export const siteName = "Beyond Spaces";
export const defaultTitle = "Beyond Spaces — Interior & spatial design practice";
export const defaultDescription =
  "An interior & spatial design practice led by Krupa Shah — rooms, objects and everything between.";

/**
 * Metadata for one page. Next.js merges `openGraph` and `twitter` shallowly (a page's object
 * replaces the layout's), so every page builds the full set here.
 */
export function pageMetadata({
  title = defaultTitle,
  description = defaultDescription,
  path,
}: { title?: string; description?: string; path?: string } = {}): Metadata {
  return {
    title,
    description,
    // no path (the layout's defaults, the 404 page): no canonical URL
    ...(path && { alternates: { canonical: path } }),
    openGraph: { type: "website", siteName, locale: "en_IN", title, description, ...(path && { url: path }) },
    twitter: { card: "summary_large_image", title, description },
  };
}
