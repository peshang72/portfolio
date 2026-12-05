import { isStoredUploadUrl } from "@/media/upload-rules";
import { mediaKind } from "@/db/schema";
import type { ProjectInput } from "./content";

/**
 * Turns any text into a URL-safe slug: lowercase ASCII letters and digits,
 * words joined by single dashes. Accents are dropped ("Café" → "cafe"); text
 * with no letters or digits at all gives "".
 */
export function slugify(text: string): string {
  return text
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export type ProjectErrors = Partial<Record<keyof ProjectInput, string>>;

/** The Project as it is saved: trimmed, with its slug worked out. */
export type CheckedProjectInput = Omit<ProjectInput, "slug"> & { slug: string };

export type CheckedProject = { ok: true; project: CheckedProjectInput } | { ok: false; errors: ProjectErrors };

function isWebUrl(value: string): boolean {
  try {
    const { protocol } = new URL(value);
    return protocol === "https:" || protocol === "http:";
  } catch {
    return false;
  }
}

/** The earliest year a Project can be from. */
const firstYear = 1990;

/**
 * Trims the Owner's input and checks every field, or explains each one that
 * is wrong. A blank slug is made from the title; a typed one is made URL-safe.
 * Whether the slug is free is the database's to say.
 */
export function checkProjectInput(input: ProjectInput, { now = new Date() } = {}): CheckedProject {
  const title = input.title.trim();
  const stack = [...new Set(input.stack.map((item) => item.trim()).filter(Boolean))];
  const project: CheckedProjectInput = {
    title,
    slug: slugify(input.slug.trim() || title),
    summary: input.summary.trim(),
    cover: input.cover,
    role: input.role.trim(),
    year: input.year,
    stack,
    liveUrl: input.liveUrl?.trim() || null,
    sourceUrl: input.sourceUrl?.trim() || null,
    body: input.body.trim(),
  };

  const errors: ProjectErrors = {};
  if (!project.title) errors.title = "Enter a title.";
  if (!project.slug) {
    errors.slug = input.slug.trim()
      ? "Use letters or digits in the slug, like hair-salon."
      : "Enter a title with letters or digits, or type a slug, like hair-salon.";
  }
  const latestYear = now.getFullYear() + 1;
  if (project.year !== null && (!Number.isInteger(project.year) || project.year < firstYear || project.year > latestYear)) {
    errors.year = `Enter a year from ${firstYear} to ${latestYear}, or leave it blank.`;
  }
  if (project.cover && (!isStoredUploadUrl("cover", project.cover.url) || !mediaKind.enumValues.includes(project.cover.kind))) {
    errors.cover = "That cover did not finish uploading. Upload it again.";
  }
  if (project.liveUrl && !isWebUrl(project.liveUrl)) errors.liveUrl = "Enter a web address starting with https://.";
  if (project.sourceUrl && !isWebUrl(project.sourceUrl)) errors.sourceUrl = "Enter a web address starting with https://.";

  return Object.keys(errors).length > 0 ? { ok: false, errors } : { ok: true, project };
}
