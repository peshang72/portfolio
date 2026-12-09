"use client";

import { motion } from "motion/react";
import type { ReactNode } from "react";
import { useReveal } from "./reveal";
import { sectionHeadingId } from "./sections";

/**
 * A home page section that reveals as it scrolls into view (reveal.ts). It
 * takes focus when a link moves the Visitor to it (scrollToSection), so the
 * next Tab starts there.
 */
export function RevealSection({ id, className, children }: { id: string; className: string; children: ReactNode }) {
  const { ref, ...reveal } = useReveal<HTMLElement>();
  return (
    <motion.section
      ref={ref}
      id={id}
      aria-labelledby={sectionHeadingId(id)}
      tabIndex={-1}
      className={className}
      {...reveal}
    >
      {children}
    </motion.section>
  );
}
