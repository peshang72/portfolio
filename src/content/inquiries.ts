// The Inquiries part of the content module. createContent (content.ts) puts
// these operations on the one Content interface; nothing else calls them.
import { createHash } from "node:crypto";
import { and, count, eq, gt, lt, sql } from "drizzle-orm";
import type { Db } from "@/db/client";
import { inquiryAttempt, profile } from "@/db/schema";
import type { InquiryOperations } from "./content";
import { checkInquiry, type InquiryValues } from "./inquiry-validation";
import type { Mail } from "./mail";
import type { OperationsOptions } from "./operations";

/** How many Inquiries one Visitor may send in an hour: plenty for a person, little for a script. */
export const inquiriesPerHour = 5;

const windowStart = sql`now() - interval '1 hour'`;

/** The email the Owner gets: replying to it answers the Visitor. */
function inquiryMail(ownerEmail: string, { name, email, message }: InquiryValues): Mail {
  return {
    to: ownerEmail,
    replyTo: email,
    subject: `Inquiry from ${name}`,
    text: `${message}\n\n— ${name} <${email}>, through the contact form on your Portfolio.`,
  };
}

/** The sender as stored: a hash, so the rate limit keeps no IP addresses. */
const senderHash = (from: string) => createHash("sha256").update(`inquiry:${from}`).digest("hex");

/**
 * Counts an Inquiry against its sender's hour, handing back the count to give
 * back if it is not sent after all, or refuses it (null) when that hour is
 * used up. Locked per sender, so Inquiries sent at once are counted one after
 * another and cannot all slip under the limit.
 */
async function claimInquiry(db: Db, from: string): Promise<number | null> {
  const sender = senderHash(from);
  return db.transaction(async (tx) => {
    await tx.execute(sql`select pg_advisory_xact_lock(hashtext(${sender}))`);
    await tx.delete(inquiryAttempt).where(lt(inquiryAttempt.sentAt, windowStart));
    const [{ sent }] = await tx
      .select({ sent: count() })
      .from(inquiryAttempt)
      .where(and(eq(inquiryAttempt.senderHash, sender), gt(inquiryAttempt.sentAt, windowStart)));
    if (sent >= inquiriesPerHour) return null;
    const [claimed] = await tx.insert(inquiryAttempt).values({ senderHash: sender }).returning({ id: inquiryAttempt.id });
    return claimed.id;
  });
}

/** Visitors submit Inquiries with no session, so nothing here checks for the Owner. */
export function inquiryOperations({ db, mailSender }: OperationsOptions): InquiryOperations {
  return {
    async submitInquiry(input, from) {
      // A bot: dropped without a word, so it moves on as if it succeeded.
      if (input.honeypot.trim()) return { status: "sent" };
      const checked = checkInquiry(input);
      if (!checked.ok) return { status: "invalid", errors: checked.errors };
      const [owner] = await db.select({ email: profile.email }).from(profile);
      if (!owner) throw new Error("There is no Profile to send Inquiries to yet: run `pnpm db:seed`.");
      const claimed = await claimInquiry(db, from);
      if (claimed === null) return { status: "rate-limited" };
      try {
        await mailSender.send(inquiryMail(owner.email, checked.inquiry));
      } catch (error) {
        console.error("Could not send an Inquiry:", error);
        // Not sent, so trying again does not use up the Visitor's hour.
        await db.delete(inquiryAttempt).where(eq(inquiryAttempt.id, claimed));
        return { status: "failed" };
      }
      return { status: "sent" };
    },
  };
}
