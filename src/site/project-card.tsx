import Link from "next/link";
import type { Project } from "@/content/content";
import { coverOf } from "@/content/project-cover";
import { CoverMedia } from "./cover-media";
import { caseStudyPath } from "./paths";
import { StackList } from "./stack-list";

/** A Published Project as a card linking to its Case Study: cover, title, summary, stack. */
export function ProjectCard({
  project,
  priority,
  headingLevel: Heading = "h2",
}: {
  project: Project;
  /** Load the cover first: for cards near the top of the page. */
  priority?: boolean;
  headingLevel?: "h2" | "h3";
}) {
  return (
    <Link
      href={caseStudyPath(project.slug)}
      className="glass group flex h-full flex-col overflow-hidden rounded-[2rem] transition-colors hover:border-accent/40"
    >
      <CoverMedia
        cover={coverOf(project)}
        sizes="(min-width: 1024px) 24rem, (min-width: 640px) 50vw, 100vw"
        priority={priority}
        className="transition-transform duration-500 group-hover:scale-[1.02] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
      />
      <div className="flex flex-1 flex-col p-6">
        <Heading className="text-xl font-semibold tracking-tight">{project.title}</Heading>
        {project.summary && <p className="mt-2 text-sm leading-6 text-muted">{project.summary}</p>}
        {project.stack.length > 0 && <StackList stack={project.stack} className="mt-auto pt-5" />}
      </div>
    </Link>
  );
}
