// The content module: the single interface to the site's content. Public
// pages and admin actions both go through it; nothing else reads or writes
// content tables.
import type { Db } from "@/db/client";
import { profile } from "@/db/schema";
import { checkProfileUpdate, type ProfileErrors } from "./profile-validation";
import type { Session } from "./session";

/** The Owner's Profile, as every read returns it. */
export type Profile = Omit<typeof profile.$inferSelect, "id" | "updatedAt">;

/** The Profile fields the Owner edits as text in /admin. */
export type ProfileUpdate = Pick<
  Profile,
  "name" | "role" | "bio" | "heroText" | "email" | "whatsappNumber" | "socialLinks" | "accentColour"
>;

/** A write either saves, or explains each invalid field and saves nothing. */
export type UpdateResult = { ok: true } | { ok: false; errors: ProfileErrors };

/**
 * Cache tags for what public pages show. Reads that Visitors see are cached
 * under these, and a successful write refreshes its tag.
 */
export const contentTags = { profile: "profile" } as const;
export type ContentTag = (typeof contentTags)[keyof typeof contentTags];

/** A write was asked for by someone other than the Owner. */
export class NotOwnerError extends Error {
  constructor() {
    super("Only the Owner can change content.");
    this.name = "NotOwnerError";
  }
}

export type ContentOptions = {
  db: Db;
  /** Who is asking. Visitors have no session. Writes are refused unless it is the Owner. */
  session: Session;
  /** The Owner's GitHub account id: the only session allowed to write. */
  ownerGithubAccountId: string;
  /** Refreshes the public pages cached under a tag, after a successful write. */
  refresh: (tag: ContentTag) => void;
};

export type Content = {
  /** The Owner's Profile, or null before one has been seeded. */
  getProfile(): Promise<Profile | null>;
  /**
   * Update the Profile: only the Owner may. Saves the trimmed fields and
   * refreshes the public pages, or saves nothing if any field is invalid.
   * @throws NotOwnerError when the session is not the Owner's.
   */
  updateProfile(update: ProfileUpdate): Promise<UpdateResult>;
  /**
   * Point the Profile's photo or CV at a newly uploaded file: only the Owner
   * may. Refreshes the public pages, and hands back the URL it replaced, if
   * any, so the caller can delete that file.
   * @throws NotOwnerError when the session is not the Owner's.
   */
  replaceProfileFile(file: ProfileFile, url: string): Promise<{ replaced: string | null }>;
};

/** The files on the Profile: the Owner's photo and CV. */
export type ProfileFile = "photo" | "cv";

const profileFileColumns = { photo: "photoUrl", cv: "cvUrl" } as const satisfies Record<ProfileFile, keyof Profile>;

export function createContent({ db, session, ownerGithubAccountId, refresh }: ContentOptions): Content {
  function assertOwner() {
    if (!ownerGithubAccountId || session?.githubAccountId !== ownerGithubAccountId) throw new NotOwnerError();
  }

  return {
    async updateProfile(update) {
      assertOwner();
      const checked = checkProfileUpdate(update);
      if (!checked.ok) return checked;
      const saved = await db
        .update(profile)
        .set({ ...checked.profile, updatedAt: new Date() })
        .returning({ id: profile.id });
      if (saved.length === 0) throw new Error("There is no Profile to update yet: run `pnpm db:seed`.");
      refresh(contentTags.profile);
      return { ok: true };
    },

    async replaceProfileFile(file, url) {
      assertOwner();
      const column = profileFileColumns[file];
      // Locked, so two uploads close together each hand back a different old file.
      const replaced = await db.transaction(async (tx) => {
        const [current] = await tx.select({ url: profile[column] }).from(profile).for("update");
        if (!current) return undefined;
        await tx.update(profile).set({ [column]: url, updatedAt: new Date() });
        return current.url;
      });
      if (replaced === undefined) throw new Error("There is no Profile to update yet: run `pnpm db:seed`.");
      refresh(contentTags.profile);
      return { replaced };
    },

    async getProfile() {
      const [row] = await db
        .select({
          name: profile.name,
          role: profile.role,
          bio: profile.bio,
          heroText: profile.heroText,
          photoUrl: profile.photoUrl,
          email: profile.email,
          whatsappNumber: profile.whatsappNumber,
          socialLinks: profile.socialLinks,
          cvUrl: profile.cvUrl,
          accentColour: profile.accentColour,
        })
        .from(profile);
      return row ?? null;
    },
  };
}
