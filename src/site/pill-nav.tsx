"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "./motion-preference";
import { activeSection } from "./scroll-spy";
import { homeSections } from "./sections";

/** How far down the screen, as a share of its height, a section's top must pass to count as being read. */
const probeAt = 0.35;

/**
 * The home page section the Visitor is reading, followed as they scroll; null
 * on pages without the sections.
 */
function useActiveSection() {
  const pathname = usePathname();
  const [active, setActive] = useState<string | null>(null);

  useEffect(() => {
    let frame = 0;
    const measure = () => {
      frame = 0;
      const sections = homeSections.flatMap(({ id }) => {
        const element = document.getElementById(id);
        return element ? [{ id, top: element.getBoundingClientRect().top }] : [];
      });
      const root = document.documentElement;
      const atBottom = window.scrollY + window.innerHeight >= root.scrollHeight - 2;
      setActive(activeSection(sections, { probe: window.innerHeight * probeAt, atBottom }));
    };
    // At most once a frame, however often the page scrolls.
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(measure);
    };
    measure();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
    // Measured afresh on each page: another page may not have the sections.
  }, [pathname]);

  return active;
}

/**
 * The floating pill nav: over the content column on desktop, and at the
 * bottom of the screen on mobile, in reach of a thumb. On the home page it
 * highlights the section being read, and its links glide to their section
 * (SmoothScroll); elsewhere they lead to the home page's sections.
 */
export function PillNav() {
  const active = useActiveSection();
  const reduced = useReducedMotion();
  const list = useRef<HTMLUListElement>(null);

  // On a narrow screen the pills scroll sideways: keep the highlighted one in the middle, in sight.
  useEffect(() => {
    const pills = list.current;
    const pill = pills?.querySelector<HTMLElement>('[aria-current="location"]');
    if (!pills || !pill || pills.scrollWidth <= pills.clientWidth) return;
    pills.scrollTo({
      left: pill.offsetLeft - (pills.clientWidth - pill.offsetWidth) / 2,
      behavior: reduced ? "instant" : "smooth",
    });
  }, [active, reduced]);

  return (
    <nav
      aria-label="Sections"
      className="fixed inset-x-0 bottom-4 z-40 flex justify-center px-4 lg:bottom-auto lg:top-6 lg:left-[372px]"
    >
      <ul ref={list} className="glass relative flex max-w-full gap-1 overflow-x-auto rounded-full p-1.5 [scrollbar-width:none]">
        {homeSections.map((section) => {
          const current = section.id === active;
          return (
            <li key={section.id}>
              <a
                href={`/#${section.id}`}
                aria-current={current ? "location" : undefined}
                className={`block whitespace-nowrap rounded-full px-3.5 py-2 text-sm transition-colors ${
                  current ? "bg-accent/15 text-foreground" : "text-muted hover:bg-white/5 hover:text-foreground"
                }`}
              >
                {section.label}
              </a>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
