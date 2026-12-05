// The content module: the single interface to the site's content. Public
// pages and admin actions both go through it; nothing else reads or writes
// content tables.
import type { Db } from "@/db/client";
import { profile } from "@/db/schema";
import type { Session } from "./session";

/** The Owner's Profile, as every read returns it. */
export type Profile = Omit<typeof profile.$inferSelect, "id" | "updatedAt">;

export type ContentOptions = {
  db: Db;
  /** Who is asking. Visitors have no session. Writes will check it. */
  session: Session;
};

export type Content = {
  /** The Owner's Profile, or null before one has been seeded. */
  getProfile(): Promise<Profile | null>;
};

export function createContent({ db }: ContentOptions): Content {
  return {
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
