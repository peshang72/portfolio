"use client";

import { useActionState, useId, useState } from "react";
import type { Skill } from "@/content/content";
import { saveSkill, type SaveSkillState } from "./actions";
import { Field, inputClass } from "./form-field";
import { FormStatus } from "./form-status";
import { skillFields } from "./skill-form-data";

type Values = { name: string; group: string };

/**
 * Adds a Skill (with no skill) or edits one. The group field suggests the
 * groups there already are, so a Skill joins one by its exact name. Inputs
 * are controlled, so what the Owner typed stays put when a save is refused.
 */
export function SkillForm({ skill, groups }: { skill: Skill | null; groups: string[] }) {
  const [values, setValues] = useState<Values>(skill ?? { name: "", group: groups[0] ?? "" });
  const [state, formAction, pending] = useActionState(saveSkill.bind(null, skill?.id ?? null), {
    status: "idle",
  } as SaveSkillState);
  const errors = state.status === "invalid" ? state.errors : {};
  const groupOptions = useId();
  const bind = (field: keyof Values) => ({
    name: skillFields[field],
    value: values[field],
    onChange: (event: { target: { value: string } }) => setValues((current) => ({ ...current, [field]: event.target.value })),
  });

  return (
    <form action={formAction} className="mt-8 space-y-6" noValidate>
      <section className="glass space-y-5 rounded-[2rem] p-6 sm:p-8">
        <Field label="Skill" hint="A technology or ability, like “React”." error={errors.name}>
          {(props) => <input {...props} {...bind("name")} className={inputClass} />}
        </Field>
        <Field
          label="Group"
          hint="Skills in the same group are shown together. Pick one, or type a new group."
          error={errors.group}
        >
          {(props) => <input {...props} {...bind("group")} list={groupOptions} autoComplete="off" className={inputClass} />}
        </Field>
        <datalist id={groupOptions}>
          {groups.map((group) => (
            <option key={group} value={group} />
          ))}
        </datalist>
      </section>

      <FormStatus state={state} pending={pending} submit={skill ? "Save Skill" : "Add Skill"} />
    </form>
  );
}
