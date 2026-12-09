import type { ProfileUpdate } from "./content";
import { isEmailAddress } from "./email-address";

/** A six-digit hex colour such as #8B7CFF: the only accent form accepted. */
export function isHexColour(value: string): boolean {
  return /^#[0-9a-f]{6}$/i.test(value);
}

export type ProfileErrors = Partial<Record<keyof ProfileUpdate, string>>;

export type CheckedProfile = { ok: true; profile: ProfileUpdate } | { ok: false; errors: ProfileErrors };

// An international number: an optional +, then digits, spaces, dashes or brackets.
const phoneNumber = /^\+?[\d\s()-]{6,20}$/;

function isWebUrl(value: string): boolean {
  try {
    const { protocol } = new URL(value);
    return protocol === "https:" || protocol === "http:";
  } catch {
    return false;
  }
}

/** Trims the Owner's input and checks every field, or explains each one that is wrong. */
export function checkProfileUpdate(update: ProfileUpdate): CheckedProfile {
  const profile: ProfileUpdate = {
    name: update.name.trim(),
    role: update.role.trim(),
    bio: update.bio.trim(),
    heroText: update.heroText.trim(),
    email: update.email.trim(),
    whatsappNumber: update.whatsappNumber?.trim() || null,
    socialLinks: update.socialLinks.map((link) => ({ label: link.label.trim(), url: link.url.trim() })),
    accentColour: update.accentColour.trim(),
  };

  const errors: ProfileErrors = {};
  if (!profile.name) errors.name = "Enter your name.";
  if (!profile.role) errors.role = "Enter your role.";
  if (!isEmailAddress(profile.email)) errors.email = "Enter an email address, like you@example.com.";
  if (profile.whatsappNumber && !phoneNumber.test(profile.whatsappNumber)) {
    errors.whatsappNumber = "Enter a phone number with its country code, like +964 750 000 0000.";
  }
  if (profile.socialLinks.some((link) => !link.label || !isWebUrl(link.url))) {
    errors.socialLinks = "Every social link needs a label and a web address starting with https://.";
  }
  if (!isHexColour(profile.accentColour)) errors.accentColour = "Enter a six-digit hex colour, like #8B7CFF.";

  return Object.keys(errors).length > 0 ? { ok: false, errors } : { ok: true, profile };
}
