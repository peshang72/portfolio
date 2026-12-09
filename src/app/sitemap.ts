import type { MetadataRoute } from "next";
import { visitorProjects } from "@/content/visitor-content";
import { sitemapEntries } from "@/site/seo";
import { origin } from "@/site/site-origin";

/**
 * The public pages and every Published Case Study. Drafts never appear. It
 * reads the Projects through the same cache as /projects, so publishing or
 * unpublishing a Project refreshes it too.
 */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  return sitemapEntries(origin, await visitorProjects());
}
