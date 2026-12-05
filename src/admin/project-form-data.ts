import type { ProjectInput } from "@/content/content";
import type { MediaKind } from "@/db/schema";

/** The form's field names. The cover is two hidden fields, filled in when its upload finishes. */
export const projectFields = {
  title: "title",
  slug: "slug",
  summary: "summary",
  coverUrl: "coverUrl",
  coverKind: "coverKind",
  role: "role",
  year: "year",
  stack: "stack",
  liveUrl: "liveUrl",
  sourceUrl: "sourceUrl",
  body: "body",
} as const;

const text = (form: FormData, name: string) => {
  const value = form.get(name);
  return typeof value === "string" ? value : "";
};

const optional = (form: FormData, name: string) => text(form, name).trim() || null;

/**
 * Reads the submitted Project form as input. The stack is one comma-separated
 * field. A year that is not a number is kept as NaN: checking what is left
 * is the content module's job.
 */
export function projectInputFromForm(form: FormData): ProjectInput {
  const coverUrl = optional(form, projectFields.coverUrl);
  const year = text(form, projectFields.year).trim();
  return {
    title: text(form, projectFields.title),
    slug: text(form, projectFields.slug),
    summary: text(form, projectFields.summary),
    cover: coverUrl ? { url: coverUrl, kind: text(form, projectFields.coverKind) as MediaKind } : null,
    role: text(form, projectFields.role),
    year: year ? Number(year) : null,
    stack: text(form, projectFields.stack)
      .split(",")
      .map((item) => item.trim())
      .filter(Boolean),
    liveUrl: optional(form, projectFields.liveUrl),
    sourceUrl: optional(form, projectFields.sourceUrl),
    body: text(form, projectFields.body),
  };
}
