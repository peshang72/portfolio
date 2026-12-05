// Starting content for an empty database, for the Owner to fill in from
// /admin. Seeding again never overwrites what is already there.
import type { Db } from "@/db/client";
import { profile } from "@/db/schema";

export async function seedContent(db: Db) {
  await db
    .insert(profile)
    .values({
      name: "Peshang",
      role: "Full-stack developer",
      bio: "",
      heroText: "I design and build fast, polished web products.",
      email: "hello@example.com",
      socialLinks: [{ label: "GitHub", url: "https://github.com/peshang72" }],
    })
    .onConflictDoNothing();
}
