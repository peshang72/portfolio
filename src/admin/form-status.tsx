"use client";

import type { SaveFormState } from "./actions";

/** A form's submit button, and what became of the last save, announced to screen readers. */
export function FormStatus({ state, pending, submit }: { state: SaveFormState<unknown>; pending: boolean; submit: string }) {
  return (
    <div className="flex flex-wrap items-center gap-4">
      <button
        type="submit"
        disabled={pending}
        className="inline-flex h-11 items-center rounded-full bg-accent px-6 text-sm font-medium text-background transition-colors hover:bg-accent/85 disabled:opacity-60"
      >
        {submit}
      </button>
      <p aria-live="polite" className="text-sm">
        {pending ? (
          <span className="text-muted">Saving…</span>
        ) : state.status === "saved" ? (
          <span className="text-emerald-300">Saved.</span>
        ) : state.status === "invalid" ? (
          <span className="text-red-300">Nothing was saved. Fix the fields marked above.</span>
        ) : null}
      </p>
    </div>
  );
}
