/** One email the site sends: a plain-text message to one address. */
export type Mail = {
  to: string;
  /** Where the recipient's replies go. */
  replyTo: string;
  subject: string;
  text: string;
};

/**
 * Sends the site's email: Resend in production (src/mail/resend-mail-sender.ts),
 * and a fake that records what it receives in tests.
 */
export type MailSender = {
  /** Resolves once the email is accepted for delivery; rejects when it is not. */
  send(mail: Mail): Promise<void>;
};

/** For content that never sends email, such as admin's: any send fails. */
export const noMailSender: MailSender = {
  async send() {
    throw new Error("This content module was created without a mail sender, so it cannot send email.");
  },
};
