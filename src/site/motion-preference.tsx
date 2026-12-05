"use client";

// The one reduced-motion setting every animation reads. It follows the
// operating system's "reduce motion" option. Motion's components follow it
// through MotionConfig; anything else reads useReducedMotion.
import { MotionConfig } from "motion/react";
import { createContext, useContext, useSyncExternalStore, type ReactNode } from "react";

const query = "(prefers-reduced-motion: reduce)";

function subscribe(onChange: () => void) {
  const media = window.matchMedia(query);
  media.addEventListener("change", onChange);
  return () => media.removeEventListener("change", onChange);
}

const ReducedMotion = createContext(true);

export function MotionPreferenceProvider({ children }: { children: ReactNode }) {
  const reduced = useSyncExternalStore(
    subscribe,
    () => window.matchMedia(query).matches,
    // Until the browser says otherwise, assume reduced: no motion starts
    // before the preference is known.
    () => true,
  );
  return (
    <ReducedMotion value={reduced}>
      <MotionConfig reducedMotion={reduced ? "always" : "never"}>{children}</MotionConfig>
    </ReducedMotion>
  );
}

/** True when animations should be reduced to simple fades or none. */
export function useReducedMotion(): boolean {
  return useContext(ReducedMotion);
}
