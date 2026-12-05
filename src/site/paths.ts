/** Where Visitors find every Published Project. */
export const projectsPagePath = "/projects";

/** A Published Project's Case Study. */
export const caseStudyPath = (slug: string) => `${projectsPagePath}/${slug}`;
