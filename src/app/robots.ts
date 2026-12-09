import type { MetadataRoute } from "next";
import { origin } from "@/site/site-origin";

/** Crawlers may read the public site, but not the Owner's admin area or the API, and are pointed at the sitemap. */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/admin", "/api"] },
    sitemap: `${origin}/sitemap.xml`,
  };
}
