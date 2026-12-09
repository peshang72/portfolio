// The Skills part of the content module. createContent (content.ts) puts
// these operations on the one Content interface; nothing else calls them.
import { and, eq, ne, sql } from "drizzle-orm";
import type { Db } from "@/db/client";
import { skill } from "@/db/schema";
import type { Skill, SkillGroup, SkillOperations } from "./content";
import { contentTags } from "./content-tags";
import type { OperationsOptions } from "./operations";
import { inOwnersOrder, lastPosition, reorderRows } from "./order";
import { checkSkillInput } from "./skill-validation";

const columns = { id: skill.id, name: skill.name, group: skill.group };

const staleOrder = {
  ok: false,
  error: "The Skills changed since this list was loaded. Reload and try again.",
} as const;

/** Groups Skills that are in the Owner's order, each group where its first Skill is. */
function grouped(skills: Skill[]): SkillGroup[] {
  const groups = new Map<string, Skill[]>();
  for (const s of skills) groups.set(s.group, [...(groups.get(s.group) ?? []), s]);
  return [...groups].map(([group, members]) => ({ group, skills: members }));
}

/**
 * The group a Skill joins: an existing group spelled differently only in
 * case is the same group, and keeps its spelling. The Skill itself, when
 * updated, is not counted, so the Owner can respell a group of one.
 */
async function groupSpelling(db: Db, group: string, skillId?: number) {
  const sameGroup = sql`lower(${skill.group}) = lower(${group})`;
  const [existing] = await db
    .select({ group: skill.group })
    .from(skill)
    .where(skillId === undefined ? sameGroup : and(sameGroup, ne(skill.id, skillId)))
    .limit(1);
  return existing?.group ?? group;
}

/** A write or Owner read named a Skill that does not exist, perhaps one just deleted. */
export class SkillNotFoundError extends Error {
  constructor(id: number) {
    super(`There is no Skill ${id}.`);
    this.name = "SkillNotFoundError";
  }
}

/** Every write refreshes the home page's Skills. */
export function skillOperations({ db, assertOwner, refresh }: OperationsOptions): SkillOperations {
  return {
    async listSkillGroups() {
      return grouped(await db.select(columns).from(skill).orderBy(...inOwnersOrder(skill)));
    },

    async createSkill(input) {
      assertOwner();
      const checked = checkSkillInput(input);
      if (!checked.ok) return checked;
      const [saved] = await db
        .insert(skill)
        .values({
          ...checked.skill,
          group: await groupSpelling(db, checked.skill.group),
          position: lastPosition(skill),
        })
        .returning({ id: skill.id });
      refresh(contentTags.skills);
      return { ok: true, id: saved.id };
    },

    async getSkill(id) {
      assertOwner();
      const [row] = await db.select(columns).from(skill).where(eq(skill.id, id));
      return row ?? null;
    },

    async updateSkill(id, input) {
      assertOwner();
      const checked = checkSkillInput(input);
      if (!checked.ok) return checked;
      const saved = await db
        .update(skill)
        .set({ ...checked.skill, group: await groupSpelling(db, checked.skill.group, id), updatedAt: new Date() })
        .where(eq(skill.id, id))
        .returning({ id: skill.id });
      if (saved.length === 0) throw new SkillNotFoundError(id);
      refresh(contentTags.skills);
      return { ok: true };
    },

    async deleteSkill(id) {
      assertOwner();
      const deleted = await db.delete(skill).where(eq(skill.id, id)).returning({ id: skill.id });
      if (deleted.length === 0) throw new SkillNotFoundError(id);
      refresh(contentTags.skills);
    },

    async reorderSkills(ids) {
      assertOwner();
      if (!(await reorderRows(db, skill, ids))) return staleOrder;
      refresh(contentTags.skills);
      return { ok: true };
    },
  };
}
