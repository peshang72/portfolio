import type { Project } from "@/content/content";
import { coverOf } from "@/content/project-cover";
import { CoverMedia } from "./cover-media";
import { CardLink } from "./list-return";
import { MorphingCover } from "./morphing-cover";
import { caseStudyPath } from "./paths";
import { StackList } from "./stack-list";

/**
 * A Published Project as a card linking to its Case Study: cover, title,
 * summary, stack. Hovered, it lifts a little and its cover zooms in; opened,
 * its cover grows into the Case Study's hero.
 */
export function ProjectCard({
  project,
  listHref,
  priority,
  headingLevel: Heading = "h2",
}: {
  project: Project;
  /** The list the card is on: where the Case Study's back link returns to. */
  listHref: string;
  /** Load the cover first: for cards near the top of the page. */
  priority?: boolean;
  headingLevel?: "h2" | "h3";
}) {
  return (
    <CardLink
      href={caseStudyPath(project.slug)}
      slug={project.slug}
      listHref={listHref}
      className="glass group flex h-full flex-col overflow-hidden rounded-[2rem] transition-[border-color,box-shadow,translate] duration-300 hover:-translate-y-1 hover:border-accent/40 hover:shadow-2xl hover:shadow-accent/10 motion-reduce:transition-colors motion-reduce:hover:translate-y-0"
    >
      <MorphingCover slug={project.slug} className="overflow-hidden">
        <CoverMedia
          cover={coverOf(project)}
          sizes="(min-width: 1024px) 24rem, (min-width: 640px) 50vw, 100vw"
          priority={priority}
          className="transition-transform duration-500 group-hover:scale-[1.03] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
        />
      </MorphingCover>
      <div className="flex flex-1 flex-col p-6">
        <Heading className="text-xl font-semibold tracking-tight">{project.title}</Heading>
        {project.summary && <p className="mt-2 text-sm leading-6 text-muted">{project.summary}</p>}
        {project.stack.length > 0 && <StackList stack={project.stack} className="mt-auto pt-5" />}
      </div>
    </CardLink>
  );
}
