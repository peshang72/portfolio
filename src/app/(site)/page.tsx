import Link from "next/link";
import { homeSections } from "@/site/sections";

/** The home page: an anchored placeholder for each section, filled in by later work. */
export default function Home() {
  return (
    <div className="space-y-6 pt-6 lg:pt-0">
      {homeSections.map((section, index) => (
        <section
          key={section.id}
          id={section.id}
          aria-labelledby={`${section.id}-heading`}
          className="glass min-h-[60vh] scroll-mt-24 rounded-[2rem] p-8 lg:scroll-mt-6"
        >
          <p className="font-mono text-xs uppercase tracking-[0.18em] text-accent">
            {String(index + 1).padStart(2, "0")}
          </p>
          <h2 id={`${section.id}-heading`} className="mt-3 text-2xl font-semibold tracking-tight">
            {section.label}
          </h2>
          {section.id === "projects" && (
            <Link href="/projects" className="mt-4 inline-flex items-center gap-1.5 text-sm text-accent hover:underline">
              See all projects <span aria-hidden>→</span>
            </Link>
          )}
        </section>
      ))}
    </div>
  );
}
