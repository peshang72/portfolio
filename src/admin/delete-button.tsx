"use client";

import { useId, useState, useTransition } from "react";
import { pillButton } from "./form-field";

/**
 * Deletes something, but only after the Owner confirms: it cannot be undone.
 * `onDelete` is a server action with its target bound, which goes back to the list when done.
 */
export function DeleteButton({ question, onDelete }: { question: string; onDelete: () => Promise<void> }) {
  const [confirming, setConfirming] = useState(false);
  const [pending, startTransition] = useTransition();
  const questionId = useId();

  if (!confirming) {
    return (
      <button type="button" onClick={() => setConfirming(true)} className={`${pillButton} text-red-300 hover:bg-red-400/10`}>
        Delete…
      </button>
    );
  }
  return (
    <div role="alertdialog" aria-labelledby={questionId} className="flex flex-wrap items-center gap-2 rounded-2xl border border-red-400/30 bg-red-400/10 px-4 py-2">
      <p id={questionId} className="text-sm text-red-200">
        {question}
      </p>
      <button
        type="button"
        disabled={pending}
        // Focus moves here, so a keyboard user confirms or cancels next.
        autoFocus
        onClick={() => startTransition(onDelete)}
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
