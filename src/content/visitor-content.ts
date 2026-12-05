import { cacheTag } from "next/cache";
import { appDb } from "@/db/app-db";
import { contentTags, createContent } from "./content";

/**
 * The Profile as Visitors see it. It is cached, so public pages render
 * statically, and the Owner saving the Profile refreshes it (ADR 0001).
 */
export async function visitorProfile() {
  "use cache";
  cacheTag(contentTags.profile);
  // Visitors never write, so there is no Owner to recognise and nothing to refresh.
  return createContent({ db: appDb(), session: null, ownerGithubAccountId: "", refresh: () => {} }).getProfile();
}
