import { currentSession, isOwner } from "@/auth/owner-session";
import { ownerContent } from "./owner-content";

/**
 * The Draft with this slug, when the Owner is the one asking, so they can
 * read its Case Study as Visitors will once it is Published. For anyone else,
 * or a slug no Draft has, null: Visitors cannot tell a Draft from nothing.
 *
 * It reads the request, so call it only once the cached Visitor read has
 * found nothing: a Published Case Study stays static.
 */
export async function ownerDraftPreview(slug: string) {
  const session = await currentSession();
  if (!isOwner(session)) return null;
  const project = await ownerContent(session).getProjectBySlug(slug);
  return project?.status === "draft" ? project : null;
}
