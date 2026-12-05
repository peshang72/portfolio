import type { Project, ProjectCover } from "./content";

/**
 * A Project's cover, or null when it has none: its URL and kind are stored
 * as two columns but always travel together. Safe to use in the browser.
 */
export function coverOf(project: Pick<Project, "coverUrl" | "coverKind">): ProjectCover | null {
  return project.coverUrl && project.coverKind ? { url: project.coverUrl, kind: project.coverKind } : null;
}
