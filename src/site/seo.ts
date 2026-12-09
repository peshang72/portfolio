// How the public site describes itself to search engines and to apps that
// show a preview of a shared link: page titles and descriptions, canonical
// URLs and the sitemap. Pure, so the pages and routes stay thin. The origin
// these URLs are built on is in site-origin.ts.

import type { Metadata, MetadataRoute } from "next";
import type { Profile, Project } from "@/content/content";
import { caseStudyPath, homePath, projectsPagePath } from "./paths";

type SeoProfile = Pick<Profile, "name" | "role" | "heroText" | "bio">;
type SeoProject = Pick<Project, "slug" | "title" | "summary" | "status">;

/** About as much of a description as a search result shows. */
const maxDescriptionLength = 160;

/** The text, shortened at a word with an ellipsis when it is longer than a search result shows. */
function fitDescription(text: string): string {
  const flat = text.replace(/\s+/g, " ").trim();
  if (flat.length <= maxDescriptionLength) return flat;
  const cut = flat.slice(0, maxDescriptionLength); // leaves room for the ellipsis once a word is dropped
  return `${cut.slice(0, cut.lastIndexOf(" ")).trimEnd()}…`;
}

/**
 * A public page's title, description, canonical URL and link preview. The
 * title is absolute, so the link preview can repeat it as it is. Relative
 * URLs resolve against the root layout's metadataBase.
 */
function pageMetadata(
  profile: SeoProfile,
  page: { title: string; description: string; path: string; type: "website" | "article" },
): Metadata {
  const description = fitDescription(page.description);
  return {
    title: { absolute: page.title },
    description,
    alternates: { canonical: page.path },
    // No images: each page's preview image comes from its opengraph-image file.
    openGraph: { title: page.title, description, url: page.path, siteName: profile.name, type: page.type },
  };
}

/** The home page: the Owner, by name and role, described by the hero text. */
export function homeMetadata(profile: SeoProfile): Metadata {
  const firstParagraph = profile.bio.split(/\n\s*\n/)[0]?.trim();
  return pageMetadata(profile, {
    title: `${profile.name} · ${profile.role}`,
    description: profile.heroText.trim() || firstParagraph || `${profile.name}, ${profile.role}.`,
    path: homePath,
    type: "website",
  });
}

/** /projects, every Published Project. */
export function projectsMetadata(profile: SeoProfile): Metadata {
  return pageMetadata(profile, {
    title: `Projects · ${profile.name}`,
    description: `Projects ${profile.name} has designed and built, each with its Case Study.`,
    path: projectsPagePath,
    type: "website",
  });
}

/** A Case Study, described by its Project's summary. The Owner's Draft preview is never indexed. */
export function caseStudyMetadata(project: SeoProject, profile: SeoProfile): Metadata {
  const draft = project.status === "draft";
  const metadata = pageMetadata(profile, {
    title: `${project.title}${draft ? " (Draft preview)" : ""} · ${profile.name}`,
    description: project.summary.trim() || `${project.title}: a Case Study by ${profile.name}.`,
    path: caseStudyPath(project.slug),
    type: "article",
  });
  return draft ? { ...metadata, robots: { index: false } } : metadata;
}

/**
 * The sitemap: the home page, /projects, and the Case Study of each Project
 * given, which must be the Published ones: Drafts never appear here.
 */
export function sitemapEntries(
  origin: string,
  published: Pick<Project, "slug" | "updatedAt">[],
): MetadataRoute.Sitemap {
  const latest = published.reduce<Date | undefined>(
    (max, project) => (!max || project.updatedAt > max ? project.updatedAt : max),
    undefined,
  );
  return [
    { url: `${origin}${homePath}` },
    { url: `${origin}${projectsPagePath}`, lastModified: latest },
    ...published.map((project) => ({ url: `${origin}${caseStudyPath(project.slug)}`, lastModified: project.updatedAt })),
  ];
}

/**
 * The Case Study page for a slug Visitors cannot see: a Draft's, or one no
 * Project has. It names neither, so it gives no Draft away.
 */
export function missingCaseStudyMetadata(profile: Pick<Profile, "name">): Metadata {
  return {
    title: { absolute: `Project not found · ${profile.name}` },
    description: `This project isn't here. The rest of ${profile.name}'s work is on the Projects page.`,
    robots: { index: false },
  };
}
