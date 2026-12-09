import type { ProfileUpdate } from "@/content/content";
import { formText } from "./form-text";

/**
 * The form's field names. Social links are repeated label and URL pairs,
 * matched up by position.
 */
export const profileFields = {
  name: "name",
  role: "role",
  bio: "bio",
  heroText: "heroText",
  email: "email",
  whatsappNumber: "whatsappNumber",
  socialLinkLabel: "socialLinkLabel",
  socialLinkUrl: "socialLinkUrl",
  accentColour: "accentColour",
} as const;

const texts = (form: FormData, name: string) =>
  form.getAll(name).map((value) => (typeof value === "string" ? value : ""));

/**
 * Reads the submitted Profile form as an update. Rows the Owner left blank
 * are dropped; checking what is left is the content module's job.
 */
export function profileUpdateFromForm(form: FormData): ProfileUpdate {
  const labels = texts(form, profileFields.socialLinkLabel);
  const urls = texts(form, profileFields.socialLinkUrl);
  const socialLinks = labels
    .map((label, index) => ({ label, url: urls[index] ?? "" }))
    .filter((link) => link.label.trim() || link.url.trim());

  return {
    name: formText(form, profileFields.name),
    role: formText(form, profileFields.role),
    bio: formText(form, profileFields.bio),
    heroText: formText(form, profileFields.heroText),
    email: formText(form, profileFields.email),
    whatsappNumber: formText(form, profileFields.whatsappNumber).trim() || null,
    socialLinks,
    accentColour: formText(form, profileFields.accentColour),
  };
}
