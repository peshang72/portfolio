"use client";

import { motion, useScroll, useSpring } from "motion/react";
import { useRef } from "react";
import type { TimelineEntry } from "@/content/content";
import { useReducedMotion } from "./motion-preference";
import { revealEase, useReveal } from "./reveal";
import { timelineDates } from "./timeline-dates";
import { KindBadge } from "./timeline-kind";

/**
 * The home page's Timeline: a line down the left with a dot for each entry.
 * As the Visitor scrolls, the line draws down through the entries and each
 * dot pops in as its entry arrives. Under reduced motion the line is drawn
 * in full from the start and the entries only fade in.
 */
export function TimelineTrack({ entries }: { entries: TimelineEntry[] }) {
  const reduced = useReducedMotion();
  const list = useRef<HTMLOListElement>(null);
  // 0 as the list's top reaches 80% down the screen, 1 as its bottom passes the middle.
  const { scrollYProgress } = useScroll({ target: list, offset: ["start 0.8", "end 0.5"] });
  const drawn = useSpring(scrollYProgress, { stiffness: 140, damping: 30, restDelta: 0.001 });

  return (
    <ol ref={list} className="relative mt-8 space-y-10 pl-8">
      {/* The track, and the accent line drawn down it. */}
      <span aria-hidden className="absolute inset-y-1 left-[7px] w-px bg-hairline" />
      <motion.span
        aria-hidden
        className="absolute inset-y-1 left-[7px] w-px origin-top bg-accent"
        style={reduced ? undefined : { scaleY: drawn }}
      />
      {entries.map((entry) => (
        <TimelineItem key={entry.id} entry={entry} reduced={reduced} />
      ))}
    </ol>
  );
}

/** One entry: it rises into place as its dot pops in, or under reduced motion only fades in. */
function TimelineItem({ entry, reduced }: { entry: TimelineEntry; reduced: boolean }) {
  const dates = timelineDates(entry);
  const current = entry.endMonth === null;
  const { ref, ...reveal } = useReveal<HTMLLIElement>({ rise: 16 });
  return (
    <motion.li ref={ref} className="relative" {...reveal}>
      {/* Follows the entry's reveal. */}
      <motion.span
        aria-hidden
        className={`absolute -left-8 top-1.5 size-[15px] rounded-full border-2 border-accent ${
          current ? "bg-accent shadow-[0_0_0_4px_color-mix(in_srgb,var(--accent)_25%,transparent)]" : "bg-background"
        }`}
        variants={
          reduced
            ? undefined
            : {
                hidden: { scale: 0, transition: { duration: 0 } },
                shown: { scale: 1, transition: { duration: 0.4, delay: 0.1, ease: revealEase } },
              }
        }
      />
      <p className="font-mono text-xs uppercase tracking-[0.14em] text-muted">
        <time dateTime={entry.startMonth}>{dates.start}</time>
        {" – "}
        {current ? (
          <span className="text-accent">{dates.end}</span>
        ) : (
          <time dateTime={entry.endMonth ?? undefined}>{dates.end}</time>
        )}
        <KindBadge kind={entry.kind} className="ml-3 normal-case tracking-normal" />
      </p>
      <h3 className="mt-2 text-lg font-semibold tracking-tight">{entry.title}</h3>
      <p className="text-sm text-muted">{entry.organisation}</p>
      {entry.description && (
        <p className="mt-3 max-w-[60ch] whitespace-pre-line text-sm leading-relaxed text-foreground/85">
          {entry.description}
        </p>
      )}
    </motion.li>
  );
}
