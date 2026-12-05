// The content module as tests use it: on the test database, acting as the
// Owner, as some other GitHub account, or as a Visitor with no session.
import { testDb } from "@/db/testing";
import { createContent, type ContentOptions } from "./content";
import type { Session } from "./session";

// The Owner is recognised by this id: writes check the session against it.
export const ownerGithubAccountId = "1001";
export const otherGithubAccountId = "2002";

/** What a test may swap in: by default, refreshing public pages does nothing. */
type TestOptions = Partial<Pick<ContentOptions, "refresh">>;

const contentAs = (session: Session, { refresh = () => {} }: TestOptions = {}) =>
  createContent({ db: testDb, session, ownerGithubAccountId, refresh });

export const asOwner = (options?: TestOptions) => contentAs({ githubAccountId: ownerGithubAccountId }, options);
export const asOtherAccount = (options?: TestOptions) =>
  contentAs({ githubAccountId: otherGithubAccountId }, options);
export const asVisitor = (options?: TestOptions) => contentAs(null, options);
