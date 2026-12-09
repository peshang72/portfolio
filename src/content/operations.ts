import type { Db } from "@/db/client";
import type { ContentTag } from "./content-tags";

/** What each part of the content module is built from: createContent (content.ts) hands every part the same. */
export type OperationsOptions = {
  db: Db;
  /** Throws NotOwnerError unless the session is the Owner's. */
  assertOwner: () => void;
  /** Refreshes the public pages cached under a tag, after a successful write. */
  refresh: (tag: ContentTag) => void;
};
