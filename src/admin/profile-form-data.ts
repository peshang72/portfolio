import type { ProfileUpdate } from "@/content/content";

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

const text = (form: FormData, name: string) => {
  const value = form.get(name);
  return typeof value === "string" ? value : "";
};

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
    name: text(form, profileFields.name),
    role: text(form, profileFields.role),
    bio: text(form, profileFields.bio),
    heroText: text(form, profileFields.heroText),
    email: text(form, profileFields.email),
    whatsappNumber: text(form, profileFields.whatsappNumber).trim() || null,
    socialLinks,
    accentColour: text(form, profileFields.accentColour),
  };
}
