import type { InquiryInput } from "./content";
import { isEmailAddress } from "./email-address";

/** The fields of an Inquiry a Visitor fills in, in the form's order: the honeypot is not one of them. */
export const inquiryFieldOrder = ["name", "email", "message"] as const;

export type InquiryField = (typeof inquiryFieldOrder)[number];

/** What a Visitor typed in each field of an Inquiry. */
export type InquiryValues = Record<InquiryField, string>;

/** Why each invalid field of an Inquiry cannot be sent. */
export type InquiryErrors = Partial<Record<InquiryField, string>>;

/** The Inquiry, trimmed, or why it cannot be sent. */
export type CheckedInquiry = { ok: true; inquiry: InquiryValues } | { ok: false; errors: InquiryErrors };

/** The longest message accepted: about a page and a half. */
export const maxMessageLength = 5000;
const maxNameLength = 100;

/**
 * Why one field cannot be sent, or undefined when it is fine. Pure, so the
 * contact form checks each field as the Visitor leaves it, as the server will.
 */
export function inquiryFieldError(field: InquiryField, value: string): string | undefined {
  const trimmed = value.trim();
  switch (field) {
    case "name":
      if (!trimmed) return "Enter your name.";
      // On one line: the name goes into the email's subject.
      if (/[\r\n]/.test(trimmed)) return "Enter your name on one line.";
      if (trimmed.length > maxNameLength) return `Keep your name under ${maxNameLength} characters.`;
      return undefined;
    case "email":
      return isEmailAddress(trimmed) ? undefined : "Enter your email address, like you@example.com, so I can reply.";
    case "message":
      if (!trimmed) return "Write a message.";
      if (trimmed.length > maxMessageLength) return `Keep your message under ${maxMessageLength} characters.`;
      return undefined;
  }
}

/** Trims every field and checks it, or explains each one that is wrong. */
export function checkInquiry(input: Pick<InquiryInput, InquiryField>): CheckedInquiry {
  const inquiry: InquiryValues = { name: input.name.trim(), email: input.email.trim(), message: input.message.trim() };
  const errors: InquiryErrors = {};
  for (const field of inquiryFieldOrder) {
    const error = inquiryFieldError(field, inquiry[field]);
    if (error) errors[field] = error;
  }
  return Object.keys(errors).length > 0 ? { ok: false, errors } : { ok: true, inquiry };
}
