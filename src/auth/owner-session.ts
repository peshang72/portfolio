import { and, eq } from "drizzle-orm";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import type { Session } from "@/content/session";
import { appDb } from "@/db/app-db";
import { authAccount } from "@/db/schema";
import { appAuth, ownerGithubAccountId } from "./auth";

export const signInPath = "/admin/sign-in";

/** The signed-in GitHub account for this request, or null (a Visitor). */
export async function currentSession(): Promise<Session> {
  // Read the request first: prerendering stops here, before auth is set up.
  const requestHeaders = await headers();
  const signedIn = await appAuth().api.getSession({ headers: requestHeaders });
  if (!signedIn) return null;
  const [account] = await appDb()
    .select({ accountId: authAccount.accountId })
    .from(authAccount)
    .where(and(eq(authAccount.userId, signedIn.user.id), eq(authAccount.providerId, "github")));
  return account ? { githubAccountId: account.accountId } : null;
}

/** Whether a session belongs to the Owner. */
export function isOwner(session: Session): session is NonNullable<Session> {
  const owner = ownerGithubAccountId();
  return Boolean(owner) && session?.githubAccountId === owner;
}

/**
 * The Owner's session. Every admin page and action calls this first: anyone
 * else is sent to sign-in.
 */
export async function requireOwner(): Promise<NonNullable<Session>> {
  const session = await currentSession();
  if (!isOwner(session)) redirect(signInPath);
  return session;
}
