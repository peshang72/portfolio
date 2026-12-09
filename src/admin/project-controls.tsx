"use client";

import { useTransition } from "react";
import type { ProjectStatus } from "@/db/schema";
import { setProjectPublished } from "./actions";
import { pillButton } from "./form-field";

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
