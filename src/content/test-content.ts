// The content module as tests use it: on the test database, acting as the
// Owner, as some other GitHub account, or as a Visitor with no session.
import { testDb } from "@/db/testing";
import { createContent, type ContentOptions } from "./content";
import type { Mail, MailSender } from "./mail";
import type { Session } from "./session";

// The Owner is recognised by this id: writes check the session against it.
export const ownerGithubAccountId = "1001";
export const otherGithubAccountId = "2002";

/** A mail sender that sends nothing, and records each email it is given in `sent`. */
export function recordingMailSender(): MailSender & { sent: Mail[] } {
  const sent: Mail[] = [];
  return {
    sent,
    async send(mail) {
      sent.push(mail);
    },
  };
}

/** A mail sender whose every send fails, as when the mail service is down. */
export function failingMailSender(): MailSender {
  return {
    async send() {
      throw new Error("The mail service is down.");
    },
  };
}

/**
 * What a test may swap in: by default, refreshing public pages does nothing
 * and email is recorded, never sent.
 */
type TestOptions = Partial<Pick<ContentOptions, "refresh" | "mailSender">>;

const contentAs = (session: Session, { refresh = () => {}, mailSender = recordingMailSender() }: TestOptions = {}) =>
  createContent({ db: testDb, session, ownerGithubAccountId, refresh, mailSender });

export const asOwner = (options?: TestOptions) => contentAs({ githubAccountId: ownerGithubAccountId }, options);
export const asOtherAccount = (options?: TestOptions) =>
  contentAs({ githubAccountId: otherGithubAccountId }, options);
export const asVisitor = (options?: TestOptions) => contentAs(null, options);
