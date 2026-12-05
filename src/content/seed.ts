// Starting content for an empty database, for the Owner to fill in from
// /admin. Seeding again never overwrites what is already there.
import type { Db } from "@/db/client";
import { profile, project } from "@/db/schema";

/** The Owner's recent work, as Drafts: Visitors see none of it until the Owner publishes it. */
const draftProjects = [
  {
    slug: "hair-salon",
    title: "Hair Salon",
    summary: "A multi-salon booking app for Kurdistan: customers book a service, salons manage staff and schedules.",
    stack: ["Next.js", "React", "TypeScript", "Postgres", "Drizzle", "Tailwind CSS"],
  },
  {
    slug: "octa-site",
    title: "Octa site",
    summary: "Octa's company website, in English, Sorani and Arabic.",
    stack: ["Next.js", "React", "TypeScript", "Postgres", "Drizzle", "Tailwind CSS"],
  },
  {
    slug: "chess-analyzer",
    title: "Chess Analyzer",
    summary: "Imports chess games and explains them in plain language, grounded in engine analysis.",
    stack: ["Next.js", "React", "TypeScript", "Postgres", "Claude"],
  },
];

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

  await db
    .insert(project)
    .values(draftProjects.map((draft, position) => ({ ...draft, position, status: "draft" as const })))
    .onConflictDoNothing({ target: project.slug });
}
