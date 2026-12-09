"use client";

import { motion, useScroll, useSpring } from "motion/react";
import { Fragment, useRef } from "react";
import type { TimelineEntry } from "@/content/content";
import { useReducedMotion } from "./motion-preference";
import { timelineDates } from "./timeline-dates";
import { KindBadge } from "./timeline-kind";

const ease = [0.22, 1, 0.36, 1] as const;

/** Things appear once, when they are a little way up from the bottom of the screen. */
const viewport = { once: true, margin: "0px 0px -15% 0px" };

/**
 * The home page's Timeline: a line down the left with a dot for each entry.
 * As the Visitor scrolls, the line draws down through the entries and each
 * dot pops in as its entry arrives. Under reduced motion the line and the
 * entries only fade in.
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
      {/* Motion reads `initial` only when an element mounts, and the preference
          is assumed reduced until the browser says otherwise: so the line and
          the entries mount again once it is known, to animate as it says. */}
      <Fragment key={reduced ? "reduced" : "full"}>
        <motion.span
          aria-hidden
          className="absolute inset-y-1 left-[7px] w-px origin-top bg-accent"
          style={reduced ? undefined : { scaleY: drawn }}
          initial={reduced ? { opacity: 0 } : false}
          whileInView={reduced ? { opacity: 1 } : undefined}
          viewport={viewport}
          transition={{ duration: 0.3 }}
        />
        {entries.map((entry) => (
          <TimelineItem key={entry.id} entry={entry} reduced={reduced} />
        ))}
      </Fragment>
    </ol>
  );
}

/** One entry: it rises into place as its dot pops in, or under reduced motion only fades in. */
function TimelineItem({ entry, reduced }: { entry: TimelineEntry; reduced: boolean }) {
  const dates = timelineDates(entry);
  const current = entry.endMonth === null;
  return (
    <motion.li
      className="relative"
      initial={reduced ? { opacity: 0 } : { opacity: 0, y: 16 }}
      whileInView={reduced ? { opacity: 1 } : { opacity: 1, y: 0 }}
      viewport={viewport}
      transition={{ duration: reduced ? 0.3 : 0.5, ease }}
    >
      <motion.span
        aria-hidden
        className={`absolute -left-8 top-1.5 size-[15px] rounded-full border-2 border-accent ${
          current ? "bg-accent shadow-[0_0_0_4px_color-mix(in_srgb,var(--accent)_25%,transparent)]" : "bg-background"
        }`}
        initial={reduced ? false : { scale: 0 }}
        whileInView={reduced ? undefined : { scale: 1 }}
        viewport={viewport}
        transition={{ duration: 0.4, delay: 0.1, ease }}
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
