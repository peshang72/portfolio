"use client";

import { useId, type ReactNode } from "react";

// Sizing is left to each use, so Tailwind width classes never fight.
export const inputBase =
  "rounded-xl border border-hairline bg-surface px-3.5 py-2.5 text-sm text-foreground placeholder:text-muted/60 focus:border-accent/60 focus:outline-none aria-[invalid=true]:border-red-400/60";
export const inputClass = `${inputBase} mt-2 block w-full`;

/** A pill-shaped button: colours are left to each use. */
export const pillButton =
  "inline-flex h-10 items-center rounded-full px-4 text-sm font-medium transition-colors disabled:cursor-wait disabled:opacity-60";

/** A round button holding one symbol, like a list row's Move buttons. */
export const iconButton =
  "inline-flex size-9 items-center justify-center rounded-full text-muted transition-colors hover:bg-white/10 hover:text-foreground disabled:pointer-events-none disabled:opacity-30";

/** A labelled field with an optional hint and error, both tied to its input for screen readers. */
export function Field({
  label,
  hint,
  error,
  children,
}: {
  label: string;
  hint?: string;
  error?: string;
  children: (props: { id: string; "aria-describedby"?: string; "aria-invalid"?: boolean }) => ReactNode;
}) {
  const id = useId();
  const described = [hint && `${id}-hint`, error && `${id}-error`].filter(Boolean).join(" ") || undefined;
  return (
    <div>
      <label htmlFor={id} className="text-sm font-medium">
        {label}
      </label>
      {hint && (
        <p id={`${id}-hint`} className="mt-1 text-xs text-muted">
          {hint}
        </p>
      )}
      {children({ id, "aria-describedby": described, "aria-invalid": error ? true : undefined })}
      {error && (
        <p id={`${id}-error`} className="mt-1.5 text-xs text-red-300">
          {error}
        </p>
      )}
    </div>
  );
}
