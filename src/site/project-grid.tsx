"use client";

import { AnimatePresence, motion } from "motion/react";
import type { ReactNode } from "react";
import { useReducedMotion } from "./motion-preference";

/** A Project's card, rendered on the server, keyed by the Project so it keeps its place between filters. */
export type GridCard = { projectId: number; card: ReactNode };

/**
 * The Projects grid. When the filter changes, cards that no longer match
 * shrink and fade out, the rest glide to their new places, and new matches
 * grow in. Under reduced motion the cards only fade.
 */
export function ProjectGrid({ cards }: { cards: GridCard[] }) {
  const reduced = useReducedMotion();
  const hidden = reduced ? { opacity: 0 } : { opacity: 0, scale: 0.94 };
  const shown = reduced ? { opacity: 1 } : { opacity: 1, scale: 1 };
  return (
    // Relative: popLayout positions leaving cards against the list. Under reduced
    // motion they fade where they are instead, as nothing may glide.
    <ul className="relative mt-8 grid gap-6 sm:grid-cols-2">
      <AnimatePresence mode={reduced ? "sync" : "popLayout"} initial={false}>
        {cards.map(({ projectId, card }) => (
          <motion.li
            key={projectId}
            layout={!reduced}
            initial={hidden}
            animate={shown}
            exit={hidden}
            transition={{ duration: reduced ? 0.2 : 0.35, ease: [0.22, 1, 0.36, 1] }}
          >
            {card}
          </motion.li>
        ))}
      </AnimatePresence>
    </ul>
  );
}
