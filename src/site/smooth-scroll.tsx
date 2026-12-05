"use client";

import Lenis from "lenis";
import "lenis/dist/lenis.css";
import { useEffect } from "react";
import { useReducedMotion } from "./motion-preference";

/** Lenis smooth scrolling, off under reduced motion so the page scrolls natively. */
export function SmoothScroll() {
  const reduced = useReducedMotion();

  useEffect(() => {
    if (reduced) return;
    const desktop = window.matchMedia("(min-width: 1024px)").matches;
    const lenis = new Lenis({
      autoRaf: true,
      // Anchor links glide to their section, clear of the mobile header.
      anchors: { offset: desktop ? -24 : -96 },
    });
    return () => lenis.destroy();
  }, [reduced]);

  return null;
}
