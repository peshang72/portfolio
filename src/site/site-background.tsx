"use client";

import { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "./motion-preference";

/**
 * Runs `callback` once the browser has a quiet moment after the page is up,
 * or within two seconds at the latest. Returns a function that cancels it.
 */
function whenIdle(callback: () => void): () => void {
  if ("requestIdleCallback" in window) {
    const id = requestIdleCallback(callback, { timeout: 2000 });
    return () => cancelIdleCallback(id);
  }
  const id = setTimeout(callback, 200);
  return () => clearTimeout(id);
}

/**
 * The public site's background, behind every page: a still gradient in the
 * accent colour, with flowing lines drawn over it once the page is up. Under
 * reduced motion the gradient alone. This is the site's only canvas.
 */
export function SiteBackground() {
  const reduced = useReducedMotion();
  return (
    <div aria-hidden className="site-backdrop pointer-events-none fixed inset-x-0 top-0 -z-10">
      {reduced ? null : <FlowingLines />}
    </div>
  );
}

/** The flowing lines: their drawing code loads, and they fade in, only after the page has painted. */
function FlowingLines() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [drawn, setDrawn] = useState(false);

  useEffect(() => {
    let stopped = false;
    let stopDrawing: (() => void) | undefined;
    const cancelIdle = whenIdle(() => {
      void import("./flowing-lines-canvas").then(({ startFlowingLines }) => {
        if (!stopped && canvas.current) stopDrawing = startFlowingLines(canvas.current, () => setDrawn(true));
      });
    });
    return () => {
      stopped = true;
      cancelIdle();
      stopDrawing?.();
    };
  }, []);

  // Hidden until its first frame is drawn, then faded in over the gradient.
  return (
    <canvas
      ref={canvas}
      className={`size-full transition-opacity duration-[1500ms] ${drawn ? "opacity-100" : "opacity-0"}`}
    />
  );
}
