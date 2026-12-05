// The content module as tests use it: on the test database, acting as the
// Owner, as some other GitHub account, or as a Visitor with no session.
import { testDb } from "@/db/testing";
import { createContent } from "./content";
import type { Session } from "./session";

// The Owner is recognised by this id once writes check the session.
export const ownerGithubAccountId = "1001";
export const otherGithubAccountId = "2002";

const contentAs = (session: Session) => createContent({ db: testDb, session });

export const asOwner = () => contentAs({ githubAccountId: ownerGithubAccountId });
export const asOtherAccount = () => contentAs({ githubAccountId: otherGithubAccountId });
export const asVisitor = () => contentAs(null);
