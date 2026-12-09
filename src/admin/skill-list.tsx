"use client";

import Link from "next/link";
import type { SkillGroup } from "@/content/content";
import { reorderSkills } from "./actions";
import { skillPath } from "./paths";
import { ReorderableList } from "./reorderable-list";

/** A group's Skills, by id, in the Owner's order. */
const skillIdsOf = (group: SkillGroup) => group.skills.map((skill) => skill.id);

/**
 * Every Skill, group by group, as Visitors see them. The Owner orders the
 * groups, and the Skills within each group; dragging a row, or its Move
 * buttons, saves the new order at once. A Skill changes group in its form.
 */
export function SkillList({ groups }: { groups: SkillGroup[] }) {
  // A group's row is known by its first Skill's id: unique, and a number, as rows need.
  const groupRows = groups.map((group) => ({ id: group.skills[0].id, title: group.group, group }));

  /** Saves every Skill's id, with this group's Skills in this order and the rest where they were. */
  const saveGroup = (changed: SkillGroup) => (order: number[]) =>
    reorderSkills(groups.flatMap((group) => (group.group === changed.group ? order : skillIdsOf(group))));

  return (
    <>
      {groups.length > 1 && (
        <section aria-labelledby="skill-groups-heading" className="mt-10">
          <h2 id="skill-groups-heading" className="px-2 font-mono text-xs uppercase tracking-[0.18em] text-muted">
            Groups
          </h2>
          <ReorderableList
            rows={groupRows}
            saveOrder={(order) =>
              reorderSkills(order.flatMap((id) => skillIdsOf(groupRows.find((row) => row.id === id)!.group)))
            }
          >
            {(row) => (
              <span className="min-w-0 flex-1 py-1">
                <span className="block truncate font-medium">{row.title}</span>
                <span className="block text-xs text-muted">
                  {row.group.skills.length} {row.group.skills.length === 1 ? "Skill" : "Skills"}
                </span>
              </span>
            )}
          </ReorderableList>
        </section>
      )}

      {groups.map((group) => (
        <section key={group.group} aria-label={group.group} className="mt-10">
          <h2 className="px-2 font-mono text-xs uppercase tracking-[0.18em] text-muted">{group.group}</h2>
          <ReorderableList rows={group.skills.map((skill) => ({ ...skill, title: skill.name }))} saveOrder={saveGroup(group)}>
            {(row) => (
              <Link href={skillPath(row.id)} draggable={false} className="min-w-0 flex-1 truncate py-1 font-mono text-sm hover:underline">
                {row.name}
              </Link>
            )}
          </ReorderableList>
        </section>
      ))}
    </>
  );
}
