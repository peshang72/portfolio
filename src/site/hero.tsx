import type { CSSProperties } from "react";
import type { Profile } from "@/content/content";
import { heroSteps } from "./hero-steps";
import { heroSectionId, sectionHeadingId } from "./sections";

/** The style that starts a step of the hero's reveal `delay` milliseconds after load. */
const stepDelayStyle = (delay: number) => ({ "--step-delay": `${delay}ms` }) as CSSProperties;

/**
 * The home page's first section: the Owner's role, name and hero text,
 * revealing in steps on load, the hero text word by word. The reveal is
 * CSS alone (globals.css), so the text shows even before scripts load or
 * without them; under reduced motion it only fades in.
 */
export function Hero({ profile }: { profile: Profile }) {
  return (
    <section
      id={heroSectionId}
      aria-labelledby={sectionHeadingId(heroSectionId)}
      tabIndex={-1}
      className="flex min-h-[70vh] scroll-mt-24 flex-col justify-center py-12 lg:min-h-[60vh] lg:scroll-mt-28"
    >
      <p className="hero-step font-mono text-xs uppercase tracking-[0.18em] text-accent" style={stepDelayStyle(0)}>
        {profile.role}
      </p>
      <h1
        id={sectionHeadingId(heroSectionId)}
        className="hero-step mt-4 text-5xl font-semibold tracking-tight sm:text-6xl"
        style={stepDelayStyle(120)}
      >
        {profile.name}
      </h1>
      {profile.heroText && (
        <p className="mt-6 max-w-[32ch] text-2xl leading-snug text-foreground/75 sm:text-3xl">
          {/* Read whole by screen readers; the words are only for the eye. */}
          <span className="sr-only">{profile.heroText}</span>
          <span aria-hidden>
            {heroSteps(profile.heroText, 280).map(({ word, delay }, index) => (
              <span key={index}>
                {index > 0 && " "}
                <span className="hero-step inline-block" style={stepDelayStyle(delay)}>
                  {word}
                </span>
              </span>
            ))}
          </span>
        </p>
      )}
    </section>
  );
}
