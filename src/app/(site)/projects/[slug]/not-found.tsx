import Link from "next/link";
import { projectsPagePath } from "@/site/paths";

/** Shown for a Draft's slug and for any slug no Project has: Visitors cannot tell the two apart. */
export default function CaseStudyNotFound() {
  return (
    <div className="glass mt-6 rounded-[2rem] p-8 sm:p-12 lg:mt-0">
      <p className="font-mono text-xs uppercase tracking-[0.18em] text-accent">404</p>
      <h1 className="mt-3 text-3xl font-semibold tracking-tight">This project isn&apos;t here</h1>
      <p className="mt-3 max-w-md text-muted">
        It may have moved, or it isn&apos;t ready to show yet. The rest of the work is on the Projects page.
      </p>
      <Link
        href={projectsPagePath}
        className="mt-8 inline-flex h-11 items-center rounded-full bg-accent px-6 text-sm font-medium text-background transition-colors hover:bg-accent/85"
      >
        See all projects
      </Link>
    </div>
  );
}
