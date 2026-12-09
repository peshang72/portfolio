import type { ProjectInput } from "@/content/content";
import type { MediaKind } from "@/db/schema";
import { formText } from "./form-text";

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

const optional = (form: FormData, name: string) => formText(form, name).trim() || null;

/**
 * Reads the submitted Project form as input. The stack is one comma-separated
 * field, split as typed. A year that is not a number is kept as NaN. Tidying
 * and checking what is left is the content module's job.
 */
export function projectInputFromForm(form: FormData): ProjectInput {
  const coverUrl = optional(form, projectFields.coverUrl);
  const year = formText(form, projectFields.year).trim();
  const stack = formText(form, projectFields.stack);
  return {
    title: formText(form, projectFields.title),
    slug: formText(form, projectFields.slug),
    summary: formText(form, projectFields.summary),
    cover: coverUrl ? { url: coverUrl, kind: formText(form, projectFields.coverKind) as MediaKind } : null,
    role: formText(form, projectFields.role),
    year: year ? Number(year) : null,
    stack: stack ? stack.split(",") : [],
    liveUrl: optional(form, projectFields.liveUrl),
    sourceUrl: optional(form, projectFields.sourceUrl),
    body: formText(form, projectFields.body),
  };
}
