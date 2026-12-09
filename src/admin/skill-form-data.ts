import type { SkillInput } from "@/content/content";
import { formText } from "./form-text";

/** The form's field names. */
export const skillFields = { name: "name", group: "group" } as const satisfies Record<keyof SkillInput, string>;

/** Reads the submitted Skill form as input. Tidying and checking every field is the content module's job. */
export function skillInputFromForm(form: FormData): SkillInput {
  return { name: formText(form, skillFields.name), group: formText(form, skillFields.group) };
}
