import type { TimelineEntryInput } from "@/content/content";
import type { TimelineKind } from "@/db/schema";

/** The form's field names. */
export const timelineFields = {
  kind: "kind",
  title: "title",
  organisation: "organisation",
  startMonth: "startMonth",
  endMonth: "endMonth",
  description: "description",
} as const satisfies Record<keyof TimelineEntryInput, string>;

const text = (form: FormData, name: string) => {
  const value = form.get(name);
  return typeof value === "string" ? value : "";
};

/**
 * Reads the submitted Timeline Entry form as input. A blank end month means
 * the entry is current. The kind is passed on as sent; tidying and checking
 * every field is the content module's job.
 */
export function timelineEntryInputFromForm(form: FormData): TimelineEntryInput {
  return {
    kind: text(form, timelineFields.kind) as TimelineKind,
    title: text(form, timelineFields.title),
    organisation: text(form, timelineFields.organisation),
    startMonth: text(form, timelineFields.startMonth),
    endMonth: text(form, timelineFields.endMonth).trim() || null,
    description: text(form, timelineFields.description),
  };
}
