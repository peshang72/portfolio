"use client";

import { useActionState, useState } from "react";
import type { Project, ProjectCover } from "@/content/content";
import { coverOf } from "@/content/project-cover";
import type { ProjectErrors } from "@/content/project-validation";
import { slugify } from "@/content/slug";
import { caseStudyPath } from "@/site/paths";
import { saveProject, type SaveProjectState } from "./actions";
import { CaseStudyEditor } from "./case-study-editor";
import { Field, inputClass } from "./form-field";
import { ProjectCoverField } from "./project-cover-field";
import { projectFields } from "./project-form-data";

type TextField = "title" | "slug" | "summary" | "role" | "year" | "stack" | "liveUrl" | "sourceUrl" | "body";
type Values = Record<TextField, string>;

const blank: Values = {
  title: "",
  slug: "",
  summary: "",
  role: "",
  year: "",
  stack: "",
  liveUrl: "",
  sourceUrl: "",
  body: "",
};

function valuesOf(project: Project): Values {
  return {
    title: project.title,
    slug: project.slug,
    summary: project.summary,
    role: project.role,
    year: project.year?.toString() ?? "",
    stack: project.stack.join(", "),
    liveUrl: project.liveUrl ?? "",
    sourceUrl: project.sourceUrl ?? "",
    body: project.body,
  };
}

function Status({ state, pending, isNew }: { state: SaveProjectState; pending: boolean; isNew: boolean }) {
  if (pending) return <span className="text-muted">Saving…</span>;
  if (state.status === "saved") return <span className="text-emerald-300">Saved.</span>;
  if (state.status === "invalid") return <span className="text-red-300">Nothing was saved. Fix the fields marked above.</span>;
  if (isNew) return <span className="text-muted">It is saved as a Draft: Visitors see nothing until you publish it.</span>;
  return null;
}

/**
 * Creates a Project (with no project) or edits one. Inputs are controlled, so
 * what the Owner typed stays put when a save is refused.
 */
export function ProjectForm({ project }: { project: Project | null }) {
  const [values, setValues] = useState<Values>(project ? valuesOf(project) : blank);
  const [cover, setCover] = useState<ProjectCover | null>(project && coverOf(project));
  const [coverUploading, setCoverUploading] = useState(false);
  const [bodyUploading, setBodyUploading] = useState(false);
  const uploading = coverUploading || bodyUploading;
  const [state, formAction, pending] = useActionState(async (previous: SaveProjectState, form: FormData) => {
    const next = await saveProject(project?.id ?? null, previous, form);
    // Shows the slug as it was saved: made URL-safe, or made from the title.
    if (next.status === "saved") setValues((current) => ({ ...current, slug: next.slug }));
    return next;
  }, { status: "idle" } as SaveProjectState);
  const errors: ProjectErrors = state.status === "invalid" ? state.errors : {};
  const bind = (field: TextField) => ({
    name: projectFields[field],
    value: values[field],
    onChange: (event: { target: { value: string } }) => setValues((current) => ({ ...current, [field]: event.target.value })),
  });
  const slugPreview = slugify(values.slug.trim() || values.title) || "…";

  return (
    <form action={formAction} className="mt-8 space-y-6" noValidate>
      <section className="glass space-y-5 rounded-[2rem] p-6 sm:p-8">
        <Field label="Title" error={errors.title}>
          {(props) => <input {...props} {...bind("title")} className={inputClass} />}
        </Field>
        <Field
          label="Slug"
          hint={`The Case Study's address: ${caseStudyPath(slugPreview)}. Leave blank to make it from the title.`}
          error={errors.slug}
        >
          {(props) => (
            <input {...props} {...bind("slug")} placeholder={slugify(values.title)} spellCheck={false} className={`${inputClass} font-mono`} />
          )}
        </Field>
        <Field label="Summary" hint="One or two sentences, shown on the card and under the title." error={errors.summary}>
          {(props) => <textarea {...props} {...bind("summary")} rows={2} className={inputClass} />}
        </Field>
        <ProjectCoverField value={cover} onChange={setCover} onBusyChange={setCoverUploading} error={errors.cover} />
      </section>

      <section className="glass grid gap-5 rounded-[2rem] p-6 sm:grid-cols-2 sm:p-8">
        <Field label="Role" hint="What you did, like “Solo developer”." error={errors.role}>
          {(props) => <input {...props} {...bind("role")} className={inputClass} />}
        </Field>
        <Field label="Year" hint="Leave blank if it is ongoing." error={errors.year}>
          {(props) => <input {...props} {...bind("year")} inputMode="numeric" placeholder="2026" className={inputClass} />}
        </Field>
        <div className="sm:col-span-2">
          <Field label="Stack" hint="Separated by commas, like “Next.js, Postgres, Tailwind CSS”." error={errors.stack}>
            {(props) => <input {...props} {...bind("stack")} className={inputClass} />}
          </Field>
        </div>
        <Field label="Live site" error={errors.liveUrl}>
          {(props) => <input {...props} {...bind("liveUrl")} type="url" placeholder="https://" className={inputClass} />}
        </Field>
        <Field label="Source code" error={errors.sourceUrl}>
          {(props) => <input {...props} {...bind("sourceUrl")} type="url" placeholder="https://github.com/" className={inputClass} />}
        </Field>
      </section>

      <CaseStudyEditor
        name={projectFields.body}
        value={values.body}
        onChange={(update) => setValues((current) => ({ ...current, body: update(current.body) }))}
        onBusyChange={setBodyUploading}
        error={errors.body}
      />

      <div className="flex flex-wrap items-center gap-4">
        <button
          type="submit"
          disabled={pending || uploading}
          className="inline-flex h-11 items-center rounded-full bg-accent px-6 text-sm font-medium text-background transition-colors hover:bg-accent/85 disabled:opacity-60"
        >
          {project ? "Save Project" : "Create Draft"}
        </button>
        <p aria-live="polite" className="text-sm">
          {uploading ? (
            <span className="text-muted">Waiting for {coverUploading ? "the cover" : "the Case Study's files"} to upload…</span>
          ) : <Status state={state} pending={pending} isNew={!project} />}
        </p>
      </div>
    </form>
  );
}
