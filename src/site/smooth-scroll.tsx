"use client";

import Lenis from "lenis";
import "lenis/dist/lenis.css";
import { useEffect } from "react";
import { useReducedMotion } from "./motion-preference";

/** The running Lenis, if smooth scrolling is on. */
let lenis: Lenis | null = null;

/**
 * Puts the page at `scrollY` at once, ending any glide Lenis is part-way
 * through: left running, the glide would carry on to its old target after a
 * navigation has scrolled the page somewhere else.
 */
export function jumpTo(scrollY: number) {
  if (lenis) lenis.scrollTo(scrollY, { immediate: true, force: true });
  else window.scrollTo(0, scrollY);
}

/** Lenis smooth scrolling, off under reduced motion so the page scrolls natively. */
export function SmoothScroll() {
  const reduced = useReducedMotion();

  useEffect(() => {
    if (reduced) return;
    const desktop = window.matchMedia("(min-width: 1024px)").matches;
    const running = new Lenis({
      autoRaf: true,
      // Anchor links glide to their section, clear of the mobile header.
      anchors: { offset: desktop ? -24 : -96 },
    });
    lenis = running;
    return () => {
      running.destroy();
      lenis = null;
    };
  }, [reduced]);

  return null;
}
