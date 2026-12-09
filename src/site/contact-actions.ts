"use server";

import { ipAddress } from "@vercel/functions";
import { headers } from "next/headers";
import { formText } from "@/admin/form-text";
import type { InquiryResult } from "@/content/content";
import { submitVisitorInquiry } from "@/content/visitor-content";
import { inquiryFields } from "./contact-fields";

/** What became of the Visitor's last Inquiry, as the contact form shows it: a sent one says when. */
export type ContactFormState =
  | { status: "idle" }
  | { status: "sent"; sentAt: number }
  | Exclude<InquiryResult, { status: "sent" }>;

/**
 * Who is sending, for the rate limit: their IP address, which Vercel sets on
 * every request and a Visitor cannot forge. Elsewhere, such as in local
 * development, every Visitor shares one limit.
 */
async function sender(): Promise<string> {
  return ipAddress(await headers()) ?? "unknown";
}

/**
 * Submits the contact form as an Inquiry. No session is needed: anyone may
 * send one, and the content module checks it, drops bots and holds back
 * anyone sending too many.
 */
export async function submitInquiryForm(_previous: ContactFormState, form: FormData): Promise<ContactFormState> {
  try {
    const result = await submitVisitorInquiry(
      {
        name: formText(form, inquiryFields.name),
        email: formText(form, inquiryFields.email),
        message: formText(form, inquiryFields.message),
        honeypot: formText(form, inquiryFields.honeypot),
      },
      await sender(),
    );
    return result.status === "sent" ? { status: "sent", sentAt: Date.now() } : result;
  } catch (error) {
    // Anything else, such as the database being out of reach: worth trying again.
    console.error("Could not take an Inquiry:", error);
    return { status: "failed" };
  }
}
