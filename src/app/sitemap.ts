import type { MetadataRoute } from "next";
import { siteOrigin } from "@/lib/seo";

/** sitemap.xml: every page of the site. Add new pages here. */
export default function sitemap(): MetadataRoute.Sitemap {
  const at = (p: string) => new URL(p, siteOrigin()).href;
  const lastModified = new Date();
  return [
    { url: at("/"), lastModified, changeFrequency: "monthly", priority: 1 },
    { url: at("/privacy"), lastModified, changeFrequency: "yearly", priority: 0.2 },
    { url: at("/terms"), lastModified, changeFrequency: "yearly", priority: 0.2 },
  ];
}
