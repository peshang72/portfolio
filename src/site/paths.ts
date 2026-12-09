/** The home page, which leads with the Featured Projects. */
export const homePath = "/";

/** Where Visitors find every Published Project. */
export const projectsPagePath = "/projects";

/** A Published Project's Case Study. */
export const caseStudyPath = (slug: string) => `${projectsPagePath}/${slug}`;

/** The query parameter that holds the technology /projects is filtered by. */
const technologyParam = "technology";

/** /projects filtered by a technology, as a URL a Visitor can share; every Project when null. */
export function projectsFilteredPath(technology: string | null) {
  if (!technology) return projectsPagePath;
  return `${projectsPagePath}?${new URLSearchParams({ [technologyParam]: technology })}`;
}

/** The technology a /projects URL is filtered by, or null. A repeated parameter counts once, the first. */
export function technologyFrom(searchParams: Record<string, string | string[] | undefined>) {
  const value = searchParams[technologyParam];
  const technology = Array.isArray(value) ? value[0] : value;
  return technology?.trim() || null;
}
