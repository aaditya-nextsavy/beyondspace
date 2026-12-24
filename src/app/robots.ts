import type { MetadataRoute } from "next";
import { indexable, siteOrigin } from "@/lib/seo";

/**
 * robots.txt. Crawling is always allowed: on staging the pages themselves say "noindex"
 * (layout.tsx), and a crawler blocked here would never get to read that.
 */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/", disallow: "/api/" },
    ...(indexable() && { sitemap: new URL("/sitemap.xml", siteOrigin()).href }),
  };
}
