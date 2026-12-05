"use client";

import { useState, useTransition } from "react";
import type { ProjectStatus } from "@/db/schema";
import { deleteProject, setProjectPublished } from "./actions";

/** A Project's status, as a pill. */
export function StatusBadge({ status }: { status: ProjectStatus }) {
  return status === "published" ? (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/30 bg-emerald-400/10 px-2.5 py-1 text-xs text-emerald-200">
      <span aria-hidden className="size-1.5 rounded-full bg-emerald-300" />
      Published
    </span>
  ) : (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-hairline px-2.5 py-1 text-xs text-muted">
      <span aria-hidden className="size-1.5 rounded-full bg-muted" />
      Draft
    </span>
  );
}

const pillButton =
  "inline-flex h-10 items-center rounded-full px-4 text-sm font-medium transition-colors disabled:cursor-wait disabled:opacity-60";

/** Publishes a Draft, or turns a Published Project back into a Draft. Saves at once. */
export function PublishButton({ projectId, status }: { projectId: number; status: ProjectStatus }) {
  const [pending, startTransition] = useTransition();
  const published = status === "published";
  return (
    <button
      type="button"
      disabled={pending}
      onClick={() => startTransition(() => setProjectPublished(projectId, !published))}
      className={
        published
          ? `${pillButton} border border-hairline text-muted hover:text-foreground`
          : `${pillButton} bg-emerald-400/90 text-background hover:bg-emerald-300`
      }
    >
      {pending ? (published ? "Unpublishing…" : "Publishing…") : published ? "Unpublish" : "Publish"}
    </button>
  );
}

/** Deletes a Project, but only after the Owner confirms: it cannot be undone. */
export function DeleteButton({ projectId, title }: { projectId: number; title: string }) {
  const [confirming, setConfirming] = useState(false);
  const [pending, startTransition] = useTransition();

  if (!confirming) {
    return (
      <button type="button" onClick={() => setConfirming(true)} className={`${pillButton} text-red-300 hover:bg-red-400/10`}>
        Delete…
      </button>
    );
  }
  return (
    <div role="alertdialog" aria-labelledby={`delete-${projectId}`} className="flex flex-wrap items-center gap-2 rounded-2xl border border-red-400/30 bg-red-400/10 px-4 py-2">
      <p id={`delete-${projectId}`} className="text-sm text-red-200">
        Delete “{title}” and its cover for good?
      </p>
      <button
        type="button"
        disabled={pending}
        // Focus moves here, so a keyboard user confirms or cancels next.
        autoFocus
        onClick={() => startTransition(() => deleteProject(projectId))}
        className={`${pillButton} bg-red-400 text-background hover:bg-red-300`}
      >
        {pending ? "Deleting…" : "Delete"}
      </button>
      <button
        type="button"
        disabled={pending}
        onClick={() => setConfirming(false)}
        className={`${pillButton} text-muted hover:text-foreground`}
      >
        Cancel
      </button>
    </div>
  );
}
