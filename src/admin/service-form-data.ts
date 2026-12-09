import type { ServiceInput } from "@/content/content";
import { formText } from "./form-text";

/** The form's field names. */
export const serviceFields = {
  title: "title",
  description: "description",
  icon: "icon",
} as const satisfies Record<keyof ServiceInput, string>;

/**
 * Reads the submitted Service form as input. No icon chosen means none; the
 * icon is passed on as sent, and tidying and checking every field is the
 * content module's job.
 */
export function serviceInputFromForm(form: FormData): ServiceInput {
  return {
    title: formText(form, serviceFields.title),
    description: formText(form, serviceFields.description),
    icon: formText(form, serviceFields.icon) || null,
  };
}
