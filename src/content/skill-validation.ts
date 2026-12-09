import type { SkillInput } from "./content";

/** Why each invalid field of a Skill cannot be saved. */
export type SkillErrors = Partial<Record<keyof SkillInput, string>>;

/** The input, trimmed, or why it cannot be saved. */
export type CheckedSkill = { ok: true; skill: SkillInput } | { ok: false; errors: SkillErrors };

/** Trims the Owner's input and checks every field, or explains each one that is wrong. */
export function checkSkillInput(input: SkillInput): CheckedSkill {
  const skill: SkillInput = { name: input.name.trim(), group: input.group.trim() };
  const errors: SkillErrors = {};
  if (!skill.name) errors.name = "Enter the Skill, like “React”.";
  if (!skill.group) errors.group = "Enter its group, like “Frontend”.";
  return Object.keys(errors).length > 0 ? { ok: false, errors } : { ok: true, skill };
}
