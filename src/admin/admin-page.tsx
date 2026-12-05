import { Suspense, type ReactNode } from "react";

/**
 * Every admin page's frame. Its content checks the Owner's session first, so
 * nothing but "Loading…" shows until that check passes.
 */
export function AdminPage({ children }: { children: ReactNode }) {
  return (
    <div className="mx-auto max-w-2xl px-5 py-10 sm:py-16">
      <Suspense fallback={<p className="text-sm text-muted">Loading…</p>}>{children}</Suspense>
    </div>
  );
}
