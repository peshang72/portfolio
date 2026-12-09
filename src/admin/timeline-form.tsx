"use client";

import { useActionState, useState } from "react";
import type { TimelineEntry } from "@/content/content";
import type { TimelineEntryErrors } from "@/content/timeline-validation";
import type { TimelineKind } from "@/db/schema";
import { timelineKindLabels } from "@/site/timeline-kind";
import { saveTimelineEntry, type SaveTimelineEntryState } from "./actions";
import { Field, inputClass } from "./form-field";
import { timelineFields } from "./timeline-form-data";

type TextField = "title" | "organisation" | "startMonth" | "endMonth" | "description";
type Values = Record<TextField, string> & { kind: TimelineKind };

// From the labels, not the schema, which would bring the database code into the browser.
const kinds = Object.keys(timelineKindLabels) as TimelineKind[];

const blank: Values = { kind: "experience", title: "", organisation: "", startMonth: "", endMonth: "", description: "" };

const valuesOf = ({ kind, title, organisation, startMonth, endMonth, description }: TimelineEntry): Values => ({
  kind,
  title,
  organisation,
  startMonth,
  endMonth: endMonth ?? "",
  description,
});

function Status({ state, pending }: { state: SaveTimelineEntryState; pending: boolean }) {
  if (pending) return <span className="text-muted">Saving…</span>;
  if (state.status === "saved") return <span className="text-emerald-300">Saved.</span>;
  if (state.status === "invalid") return <span className="text-red-300">Nothing was saved. Fix the fields marked above.</span>;
  return null;
}

/**
 * Adds a Timeline Entry (with no entry) or edits one. Inputs are controlled,
 * so what the Owner typed stays put when a save is refused.
 */
export function TimelineForm({ entry }: { entry: TimelineEntry | null }) {
  const [values, setValues] = useState<Values>(entry ? valuesOf(entry) : blank);
  const [state, formAction, pending] = useActionState(saveTimelineEntry.bind(null, entry?.id ?? null), {
    status: "idle",
  } as SaveTimelineEntryState);
  const errors: TimelineEntryErrors = state.status === "invalid" ? state.errors : {};
  const bind = (field: TextField) => ({
    name: timelineFields[field],
    value: values[field],
    onChange: (event: { target: { value: string } }) => setValues((current) => ({ ...current, [field]: event.target.value })),
  });

  return (
    <form action={formAction} className="mt-8 space-y-6" noValidate>
      <section className="glass space-y-5 rounded-[2rem] p-6 sm:p-8">
        <fieldset>
          <legend className="text-sm font-medium">Kind</legend>
          <div className="mt-2 flex gap-2">
            {kinds.map((kind) => (
              <label
                key={kind}
                className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-hairline px-4 py-2 text-sm text-muted transition-colors has-checked:border-accent/50 has-checked:bg-accent/15 has-checked:text-foreground has-focus-visible:outline-2 has-focus-visible:outline-accent"
              >
                <input
                  type="radio"
                  name={timelineFields.kind}
                  value={kind}
                  checked={values.kind === kind}
                  onChange={() => setValues((current) => ({ ...current, kind }))}
                  className="sr-only"
                />
                {timelineKindLabels[kind]}
              </label>
            ))}
          </div>
          {errors.kind && <p className="mt-1.5 text-xs text-red-300">{errors.kind}</p>}
        </fieldset>
        <Field label="Title" hint="Your job title, or the qualification, like “BSc Computer Science”." error={errors.title}>
          {(props) => <input {...props} {...bind("title")} className={inputClass} />}
        </Field>
        <Field label="Organisation" hint="The company, client or school." error={errors.organisation}>
          {(props) => <input {...props} {...bind("organisation")} className={inputClass} />}
        </Field>
      </section>

      <section className="glass grid gap-5 rounded-[2rem] p-6 sm:grid-cols-2 sm:p-8">
        <Field label="Start" hint="The month it began." error={errors.startMonth}>
          {(props) => <input {...props} {...bind("startMonth")} type="month" placeholder="2024-03" className={inputClass} />}
        </Field>
        <Field label="End" hint="Leave blank if it is current: it reads “Present”." error={errors.endMonth}>
          {(props) => <input {...props} {...bind("endMonth")} type="month" placeholder="2025-06" className={inputClass} />}
        </Field>
        <div className="sm:col-span-2">
          <Field label="Description" hint="Optional: a sentence or two on what you did." error={errors.description}>
            {(props) => <textarea {...props} {...bind("description")} rows={4} className={inputClass} />}
          </Field>
        </div>
      </section>

      <div className="flex flex-wrap items-center gap-4">
        <button
          type="submit"
          disabled={pending}
          className="inline-flex h-11 items-center rounded-full bg-accent px-6 text-sm font-medium text-background transition-colors hover:bg-accent/85 disabled:opacity-60"
        >
          {entry ? "Save entry" : "Add entry"}
        </button>
        <p aria-live="polite" className="text-sm">
          <Status state={state} pending={pending} />
        </p>
      </div>
    </form>
  );
}
