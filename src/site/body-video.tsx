"use client";

import { useReducedMotion } from "./motion-preference";

/**
 * A video in a Case Study's body: muted, looping and inline, like a moving
 * picture. Under reduced motion it stays on its first frame, with controls
 * to play it on request.
 */
export function BodyVideo({ src, description, className }: { src: string; description: string; className: string }) {
  const reduced = useReducedMotion();
  return (
    <video
      key={reduced ? "still" : "playing"}
      src={src}
      muted
      loop
      playsInline
      autoPlay={!reduced}
      controls={reduced}
      preload="metadata"
      aria-label={description || undefined}
      className={className}
    />
  );
}
