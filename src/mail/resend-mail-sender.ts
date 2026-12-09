import type { MailSender } from "@/content/mail";

/** Whether Resend is set up, so Inquiries can be sent: until it is, the site hides the contact form. */
export function canSendEmail(): boolean {
  return Boolean(process.env.RESEND_API_KEY && process.env.INQUIRY_FROM_EMAIL);
}

/**
 * The site's mail sender in production: Resend's email API
 * (https://resend.com/docs/api-reference/emails/send-email). It reads its
 * settings when it sends, so building one costs nothing for content reads
 * that never send.
 *
 * RESEND_API_KEY is the API key, and INQUIRY_FROM_EMAIL the address on a
 * domain verified in Resend that Inquiries come from, like
 * "Portfolio <inquiries@example.com>".
 */
export function resendMailSender(): MailSender {
  return {
    async send({ to, replyTo, subject, text }) {
      const apiKey = process.env.RESEND_API_KEY;
      const from = process.env.INQUIRY_FROM_EMAIL;
      if (!apiKey || !from) throw new Error("RESEND_API_KEY and INQUIRY_FROM_EMAIL must be set to send email.");
      const response = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
        body: JSON.stringify({ from, to: [to], reply_to: replyTo, subject, text }),
        signal: AbortSignal.timeout(10_000),
      });
      if (!response.ok) throw new Error(`Resend refused the email (${response.status}): ${await response.text()}`);
    },
  };
}
