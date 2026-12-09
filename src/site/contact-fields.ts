import type { InquiryInput } from "@/content/content";

/**
 * The contact form's field names. People never see the honeypot; its name is
 * one browsers' autofill will not recognise and fill in for them, while bots
 * that fill in every field still do.
 */
export const inquiryFields = {
  name: "name",
  email: "email",
  message: "message",
  honeypot: "leave_blank",
} as const satisfies Record<keyof InquiryInput, string>;
