import type { Metadata } from "next";
import Link from "next/link";
import { visitorProjects } from "@/content/visitor-content";
import { CoverMedia } from "@/site/cover-media";

export const metadata: Metadata = {
  title: "Projects",
  description: "Work I have designed and built, each with its Case Study.",
};

/** Every Published Project as a card, in the Owner's order. Drafts never appear. */
export default async function ProjectsPage() {
  const projects = await visitorProjects();
  return (
    <div className="pt-6 lg:pt-0">
      <header className="px-1">
        <p className="font-mono text-xs uppercase tracking-[0.18em] text-accent">Work</p>
        <h1 className="mt-3 text-4xl font-semibold tracking-tight">Projects</h1>
        <p className="mt-3 max-w-xl text-muted">Things I have designed and built. Each one has its Case Study.</p>
      </header>

      {projects.length === 0 ? (
        <p className="glass mt-10 rounded-[2rem] p-8 text-muted">New projects are on their way. Check back soon.</p>
      ) : (
        <ul className="mt-10 grid gap-6 sm:grid-cols-2">
          {projects.map((project, index) => (
            <li key={project.id}>
              <Link
                href={`/projects/${project.slug}`}
                className="glass group flex h-full flex-col overflow-hidden rounded-[2rem] transition-colors hover:border-accent/40"
              >
                <CoverMedia
                  url={project.coverUrl}
                  kind={project.coverKind}
                  sizes="(min-width: 1024px) 24rem, (min-width: 640px) 50vw, 100vw"
                  priority={index < 2}
                  className="transition-transform duration-500 group-hover:scale-[1.02] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
                />
                <div className="flex flex-1 flex-col p-6">
                  <h2 className="text-xl font-semibold tracking-tight">{project.title}</h2>
                  {project.summary && <p className="mt-2 text-sm leading-6 text-muted">{project.summary}</p>}
                  {project.stack.length > 0 && (
                    <ul aria-label="Stack" className="mt-auto flex flex-wrap gap-1.5 pt-5">
                      {project.stack.map((item) => (
                        <li
                          key={item}
                          className="rounded-full border border-hairline px-2.5 py-1 font-mono text-[11px] text-muted"
                        >
                          {item}
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
