// The Projects half of the content module. createContent (content.ts) puts
// these operations on the one Content interface; nothing else calls them.
import { and, asc, eq, sql } from "drizzle-orm";
import type { Db } from "@/db/client";
import { project, type ProjectStatus } from "@/db/schema";
import type { ProjectInput, ProjectOperations } from "./content";
import { contentTags, type ContentTag } from "./content-tags";
import { checkProjectInput } from "./project-validation";

/** A write or Owner read named a Project that does not exist, perhaps one just deleted. */
export class ProjectNotFoundError extends Error {
  constructor(id: number) {
    super(`There is no Project ${id}.`);
    this.name = "ProjectNotFoundError";
  }
}

const isPublished = eq(project.status, "published");

const slugTaken = {
  ok: false,
  errors: { slug: "Another Project already has this slug. Change the slug or the title." },
} as const;

/** Postgres's code for a unique constraint violation. */
const uniqueViolation = "23505";

/**
 * Runs a write, giving back undefined when it broke the slug's unique
 * constraint. Two saves racing for one slug cannot both get it.
 */
async function refusingTakenSlug<T>(write: () => Promise<T>): Promise<T | undefined> {
  try {
    return await write();
  } catch (error) {
    // Drizzle wraps the driver's error, so the Postgres one is its cause.
    const cause = (error as { cause?: unknown })?.cause ?? error;
    const { code, constraint } = (cause ?? {}) as { code?: string; constraint?: string };
    if (code === uniqueViolation && constraint === "project_slug_unique") return undefined;
    throw error;
  }
}

/** Checks the Owner's input and turns it into the project table's columns, or explains each invalid field. */
function columnsFrom(input: ProjectInput) {
  const checked = checkProjectInput(input);
  if (!checked.ok) return checked;
  const { cover, ...fields } = checked.project;
  return { ok: true as const, columns: { ...fields, coverUrl: cover?.url ?? null, coverKind: cover?.kind ?? null } };
}

type ProjectOperationsOptions = {
  db: Db;
  /** Throws NotOwnerError unless the session is the Owner's. */
  assertOwner: () => void;
  refresh: (tag: ContentTag) => void;
};

/**
 * Every write refreshes the public Projects pages: the list and every Case
 * Study share one tag, so a renamed slug or an unpublished Project disappears
 * from both at once.
 */
export function projectOperations({ db, assertOwner, refresh }: ProjectOperationsOptions): ProjectOperations {
  return {
    async listPublishedProjects() {
      return db.select().from(project).where(isPublished).orderBy(asc(project.position), asc(project.id));
    },

    async getPublishedProject(slug) {
      const [row] = await db
        .select()
        .from(project)
        .where(and(isPublished, eq(project.slug, slug)));
      return row ?? null;
    },

    async createProject(input: ProjectInput) {
      assertOwner();
      const checked = columnsFrom(input);
      if (!checked.ok) return checked;
      const saved = await refusingTakenSlug(() =>
        db
          .insert(project)
          .values({
            ...checked.columns,
            position: sql`(select coalesce(max(${project.position}), -1) + 1 from ${project})`,
          })
          .returning({ id: project.id, slug: project.slug }),
      );
      if (!saved) return slugTaken;
      refresh(contentTags.projects);
      return { ok: true, ...saved[0] };
    },

    async listProjects() {
      assertOwner();
      return db.select().from(project).orderBy(asc(project.position), asc(project.id));
    },

    async getProject(id) {
      assertOwner();
      const [row] = await db.select().from(project).where(eq(project.id, id));
      return row ?? null;
    },

    async updateProject(id, input) {
      assertOwner();
      const checked = columnsFrom(input);
      if (!checked.ok) return checked;
      const { columns } = checked;
      // Locked, so two saves close together each hand back a different old cover.
      const saved = await refusingTakenSlug(() =>
        db.transaction(async (tx) => {
          const [current] = await tx
            .select({ coverUrl: project.coverUrl })
            .from(project)
            .where(eq(project.id, id))
            .for("update");
          if (!current) return null;
          const [row] = await tx
            .update(project)
            .set({ ...columns, updatedAt: new Date() })
            .where(eq(project.id, id))
            .returning({ id: project.id, slug: project.slug });
          return { ...row, replacedCover: current.coverUrl !== columns.coverUrl ? current.coverUrl : null };
        }),
      );
      if (saved === undefined) return slugTaken;
      if (saved === null) throw new ProjectNotFoundError(id);
      refresh(contentTags.projects);
      return { ok: true, ...saved };
    },

    async deleteProject(id) {
      assertOwner();
      const [deleted] = await db.delete(project).where(eq(project.id, id)).returning({ coverUrl: project.coverUrl });
      if (!deleted) throw new ProjectNotFoundError(id);
      refresh(contentTags.projects);
      return { deletedCover: deleted.coverUrl };
    },

    publishProject: (id) => setStatus(id, "published"),
    unpublishProject: (id) => setStatus(id, "draft"),
  };

  async function setStatus(id: number, status: ProjectStatus) {
    assertOwner();
    const saved = await db
      .update(project)
      .set({ status, updatedAt: new Date() })
      .where(eq(project.id, id))
      .returning({ id: project.id });
    if (saved.length === 0) throw new ProjectNotFoundError(id);
    refresh(contentTags.projects);
  }
}
