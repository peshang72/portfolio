import { cache } from "react";
import { ownerGithubAccountId } from "@/auth/auth";
import { currentSession, isOwner } from "@/auth/owner-session";
import { createContent } from "@/content/content";
import { appDb } from "@/db/app-db";

/**
 * The Draft with this slug, and the Project its Case Study will lead to once
 * Published, when the Owner is the one asking: they read it as Visitors will.
 * For anyone else, or a slug no Draft has, null: Visitors cannot tell a Draft
 * from nothing.
 *
 * It reads the request, so call it only once the cached Visitor read has
 * found nothing: a Published Case Study stays static. Read once per request,
 * though the page and its title both ask.
 */
export const ownerDraftPreview = cache(async (slug: string) => {
  const session = await currentSession();
  if (!isOwner(session)) return null;
  // Only reads, so there is nothing to refresh.
  const content = createContent({ db: appDb(), session, ownerGithubAccountId: ownerGithubAccountId(), refresh: () => {} });
  const project = await content.getProjectBySlug(slug);
  if (project?.status !== "draft") return null;
  return { project, next: await content.getNextPublishedProjectForPreview(slug) };
});
