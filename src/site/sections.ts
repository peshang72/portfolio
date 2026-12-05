import { projectsPagePath } from "./paths";

/** A link from a home page section to the page that shows all of it. */
type SectionLink = { href: string; label: string };

/** The home page's sections, in order: each one's anchor, nav label, and any link onward. */
export const homeSections: readonly { id: string; label: string; more?: SectionLink }[] = [
  { id: "home", label: "Home" },
  { id: "about", label: "About" },
  { id: "projects", label: "Projects", more: { href: projectsPagePath, label: "See all projects" } },
  { id: "services", label: "Services" },
  { id: "experience", label: "Experience" },
  { id: "skills", label: "Skills" },
  { id: "contact", label: "Contact" },
];
