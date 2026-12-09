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

/**
 * Where on the page `element` sits, ignoring transforms: a section still
 * waiting to reveal is drawn lower than it will settle (reveal.ts), and
 * measuring where it is drawn would stop the scroll short.
 */
function layoutTop(element: HTMLElement) {
  let top = 0;
  for (let node: Element | null = element; node instanceof HTMLElement; node = node.offsetParent) top += node.offsetTop;
  return top;
}

/**
 * Brings `target` to the top of the screen, stopping short by its scroll
 * margin (clear of the mobile header): gliding there through Lenis, or under
 * reduced motion at once. Focus moves to it, so the next Tab starts there.
 */
export function scrollToSection(target: HTMLElement) {
  const top = layoutTop(target) - (Number.parseFloat(getComputedStyle(target).scrollMarginTop) || 0);
  if (lenis) lenis.scrollTo(top);
  else window.scrollTo({ top, behavior: "instant" });
  target.focus({ preventScroll: true });
}

/**
 * A click on a link to somewhere on this page (the pill nav, the skip link,
 * Contact): scrolled to by scrollToSection, with the address showing where.
 * Any other click is left to the browser.
 */
function onLinkClick(event: MouseEvent) {
  if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) {
    return;
  }
  const link = event.target instanceof Element ? event.target.closest("a") : null;
  if (!link?.hash || link.target) return;
  const url = new URL(link.href);
  if (url.origin !== location.origin || url.pathname !== location.pathname) return;
  const target = document.getElementById(decodeURIComponent(url.hash.slice(1)));
  if (!target) return;
  event.preventDefault();
  scrollToSection(target);
  window.history.replaceState(null, "", url.hash);
}

/**
 * Lenis smooth scrolling, off under reduced motion so the page scrolls
 * natively; and links within the page scrolled to either way.
 */
export function SmoothScroll() {
  const reduced = useReducedMotion();

  useEffect(() => {
    document.addEventListener("click", onLinkClick);
    return () => document.removeEventListener("click", onLinkClick);
  }, []);

  useEffect(() => {
    if (reduced) return;
    const running = new Lenis({ autoRaf: true });
    lenis = running;
    return () => {
      running.destroy();
      lenis = null;
    };
  }, [reduced]);

  return null;
}
