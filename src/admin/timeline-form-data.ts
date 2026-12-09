import type { TimelineEntryInput } from "@/content/content";
import type { TimelineKind } from "@/db/schema";
import { formText } from "./form-text";

/** The form's field names. */
export const timelineFields = {
  kind: "kind",
  title: "title",
  organisation: "organisation",
  startMonth: "startMonth",
  endMonth: "endMonth",
  description: "description",
} as const satisfies Record<keyof TimelineEntryInput, string>;

/**
 * Reads the submitted Timeline Entry form as input. A blank end month means
 * the entry is current. The kind is passed on as sent; tidying and checking
 * every field is the content module's job.
 */
export function timelineEntryInputFromForm(form: FormData): TimelineEntryInput {
  return {
    kind: formText(form, timelineFields.kind) as TimelineKind,
    title: formText(form, timelineFields.title),
    organisation: formText(form, timelineFields.organisation),
    startMonth: formText(form, timelineFields.startMonth),
    endMonth: formText(form, timelineFields.endMonth).trim() || null,
    description: formText(form, timelineFields.description),
  };
}
