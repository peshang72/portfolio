import { updateTag } from "next/cache";
import { ownerGithubAccountId } from "@/auth/auth";
import { createContent } from "@/content/content";
import type { Session } from "@/content/session";
import { appDb } from "@/db/app-db";

/**
 * The content module as admin pages and actions use it. Writes check the
 * session themselves, and a successful one refreshes the public pages showing
 * what changed. updateTag works only in server actions, which is the only
 * place writes happen.
 */
export function ownerContent(session: Session) {
  return createContent({ db: appDb(), session, ownerGithubAccountId: ownerGithubAccountId(), refresh: updateTag });
}
