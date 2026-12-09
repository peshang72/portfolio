"use client";

import Link from "next/link";
import { useLayoutEffect, useRef, useSyncExternalStore, type ReactNode } from "react";
import { departCover } from "./morphing-cover";
import { caseStudyPath, homePath, projectsPagePath } from "./paths";
import { returnPoints } from "./return-point";
import { jumpTo } from "./smooth-scroll";

/**
 * A card's link to its Case Study. Following it notes where on the list the
 * Visitor was, for the Case Study's back link, and where the card's cover was,
 * for the morph. The Case Study is prefetched in full, cached content
 * included, so it renders in the same commit as the navigation: only then do
 * the two covers pair up for the view transition.
 */
export function CardLink({
  href,
  slug,
  listHref,
  className,
  children,
}: {
  href: string;
  slug: string;
  /** The list the card is on, as RestoreListScroll on that list names it. */
  listHref: string;
  className: string;
  children: ReactNode;
}) {
  const card = useRef<HTMLAnchorElement>(null);
  return (
    <Link
      ref={card}
      href={href}
      prefetch="prefetch"
      className={className}
      onNavigate={() => {
        jumpTo(window.scrollY);
        returnPoints.leave({ slug, listHref, scrollY: window.scrollY });
        departCover(slug, card.current ?? undefined);
      }}
    >
      {children}
    </Link>
  );
}

const subscribeToNothing = () => () => {};

/**
 * The Case Study's way back: to the list the Visitor opened it from, scrolled
 * to where they left it, with the cover shrinking back into its card. Opened
 * any other way (a shared link, a reload), it leads to /projects.
 */
export function BackToList({ slug }: { slug: string }) {
  // Nothing on the server or while hydrating: the return point lives in this tab only.
  const cameFrom = useSyncExternalStore(subscribeToNothing, () => returnPoints.listFor(slug), () => null);
  const href = cameFrom ?? projectsPagePath;
  return (
    <Link
      href={href}
      prefetch="prefetch"
      // The list puts the Visitor back where they were (RestoreListScroll), not at the top.
      scroll={cameFrom === null}
      onNavigate={() => {
        jumpTo(window.scrollY);
        returnPoints.goBack(slug);
        departCover(slug);
      }}
      className="inline-flex items-center gap-1.5 px-1 text-sm text-muted hover:text-foreground"
    >
      <span aria-hidden>←</span> {href === homePath ? "Back home" : "All projects"}
    </Link>
  );
}

/**
 * The Case Study's link to the next one. The way back moves on with the
 * Visitor, so the next Case Study's back link still returns to the list.
 */
export function NextProjectLink({ slug, next, className, children }: { slug: string; next: string; className: string; children: ReactNode }) {
  return (
    <Link href={caseStudyPath(next)} className={className} onNavigate={() => returnPoints.moveOn(slug, next)}>
      {children}
    </Link>
  );
}

/**
 * Scrolls the list at `href` to where the Visitor left it, when they come
 * back through a Case Study's back link. Render it before the list's cards:
 * sibling layout effects run in order, so the cards then measure themselves
 * at their restored place for the morph. It runs before the view transition
 * takes its picture of the new page, so the morph lands on the right card.
 */
export function RestoreListScroll({ href }: { href: string }) {
  useLayoutEffect(() => {
    const scrollY = returnPoints.scrollFor(href);
    if (scrollY !== null) jumpTo(scrollY);
  }, [href]);
  return null;
}
