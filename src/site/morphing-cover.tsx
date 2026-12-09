"use client";

import { animate } from "motion";
import { useLayoutEffect, useRef, ViewTransition, type ReactNode } from "react";
import { coverHandoffs, flipFrom, type CoverRect } from "./cover-morph";
import { useReducedMotion } from "./motion-preference";

// The fallback's timing: keep it in step with .cover-morph in globals.css.
const morphSeconds = 0.45;
const morphEase = [0.22, 1, 0.36, 1] as const;

/** The view transition name a Project's cover goes by on every page it appears on. A slug is a valid CSS name. */
const coverName = (slug: string) => `project-cover-${slug}`;

/**
 * A Project's cover that grows into the same Project's cover on the next
 * page: a card's cover into the Case Study hero, and back again.
 *
 * Where the browser has the View Transitions API, React's ViewTransition pairs
 * the two covers by name during a Link navigation (CSS: .cover-morph in
 * globals.css). Elsewhere the arriving cover is drawn first where the departed
 * one was, then animated into place with Motion (a FLIP). Under reduced motion
 * neither runs: the view transition takes no time and the fallback is skipped.
 */
export function MorphingCover({
  slug,
  className,
  children,
}: {
  slug: string;
  className?: string;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();

  useLayoutEffect(() => {
    const from = coverHandoffs.arrive(slug);
    const cover = ref.current;
    if (!from || !cover || reduced || "startViewTransition" in document) return;
    // Hidden at once, measured a frame later: Next scrolls the new page after this
    // effect, and the cover must be measured where that scroll leaves it.
    cover.style.visibility = "hidden";
    let land: (() => void) | null = null;
    const frame = requestAnimationFrame(() => {
      land = flyIn(cover, from);
    });
    return () => {
      if (land) return land();
      // Undone before it flew (React runs effects twice in development):
      // hand the place back, so the rerun flies instead.
      cancelAnimationFrame(frame);
      cover.style.visibility = "";
      coverHandoffs.depart(slug, from);
    };
    // A rerun claims no handoff (arrive gave it away), so only arriving on the page animates.
  }, [slug, reduced]);

  return (
    <ViewTransition name={coverName(slug)} share="cover-morph" default="none">
      <div ref={ref} data-morph-cover={slug} className={className}>
        {children}
      </div>
    </ViewTransition>
  );
}

/**
 * Leaving the page for the same Project's cover on the next one: note where
 * this cover is, for the fallback. Call from the navigating link's onNavigate.
 */
export function departCover(slug: string, within: ParentNode = document) {
  const cover = within.querySelector(`[data-morph-cover="${CSS.escape(slug)}"]`);
  if (cover) coverHandoffs.depart(slug, cover.getBoundingClientRect());
}

/**
 * The fallback morph. A copy of the cover, fixed above the page so no card
 * clips it, flies from where the departed cover was onto the real one, which
 * stays hidden until the copy lands on it. Returns a function that lands it
 * at once.
 */
function flyIn(cover: HTMLElement, from: CoverRect) {
  const to = cover.getBoundingClientRect();
  const ghost = cover.cloneNode(true) as HTMLElement;
  ghost.removeAttribute("data-morph-cover");
  Object.assign(ghost.style, {
    position: "fixed",
    left: `${to.left}px`,
    top: `${to.top}px`,
    width: `${to.width}px`,
    height: `${to.height}px`,
    margin: "0",
    zIndex: "60",
    pointerEvents: "none",
    transformOrigin: "0 0",
    // The cover it copies is hidden until it lands.
    visibility: "visible",
  });
  const { x, y, scaleX, scaleY } = flipFrom(from, to);
  document.body.append(ghost);
  const animation = animate(
    ghost,
    { x: [x, 0], y: [y, 0], scaleX: [scaleX, 1], scaleY: [scaleY, 1] },
    { duration: morphSeconds, ease: morphEase },
  );
  const land = () => {
    ghost.remove();
    cover.style.visibility = "";
  };
  animation.finished.then(land, land);
  return () => {
    animation.stop();
    land();
  };
}
