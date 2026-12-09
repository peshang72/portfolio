import { projectsPagePath } from "./paths";

/** The first section, the hero: the Owner's name, role and hero text, unnumbered and not in a card. */
export const heroSectionId = "home";

/** The id of a section's heading, which names the section for screen readers. */
export const sectionHeadingId = (sectionId: string) => `${sectionId}-heading`;

/** A link from a home page section to the page that shows all of it. */
type SectionLink = { href: string; label: string };

/**
 * The home page's sections, in order: each one's anchor, nav label, heading
 * when it is longer than the label, and any link onward.
 */
export const homeSections: readonly { id: string; label: string; heading?: string; more?: SectionLink }[] = [
  { id: heroSectionId, label: "Home" },
  { id: "about", label: "About" },
  { id: "projects", label: "Projects", more: { href: projectsPagePath, label: "See all projects" } },
  { id: "services", label: "Services" },
  { id: "experience", label: "Experience", heading: "Experience & Education" },
  { id: "skills", label: "Skills" },
  { id: "contact", label: "Contact" },
];
