import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { visitorProfile, visitorProjects, visitorTechnologies } from "@/content/visitor-content";
import { RestoreListScroll } from "@/site/list-return";
import { projectsFilteredPath, technologyFrom } from "@/site/paths";
import { ProjectCard } from "@/site/project-card";
import { ProjectGrid } from "@/site/project-grid";
import { projectsMetadata } from "@/site/seo";
import { TechnologyFilter } from "@/site/technology-filter";

/** /projects' title and description, from the Profile. The same for every filtered view, whose canonical URL is /projects. */
export async function generateMetadata(): Promise<Metadata> {
  const profile = await visitorProfile();
  return profile ? projectsMetadata(profile) : {};
}

/**
 * Every Published Project as a card, in the Owner's order, with chips to
 * filter them by technology. The filter lives in the URL (?technology=), so a
 * filtered view can be shared and survives a reload. Drafts never appear,
 * among the cards or the chips. The header is static; the list streams in.
 */
export default function ProjectsPage({ searchParams }: PageProps<"/projects">) {
  return (
    <div className="pt-6 lg:pt-0">
      <header className="px-1">
        <p className="font-mono text-xs uppercase tracking-[0.18em] text-accent">Work</p>
        <h1 className="mt-3 text-4xl font-semibold tracking-tight">Projects</h1>
        <p className="mt-3 max-w-xl text-muted">Things I have designed and built. Each one has its Case Study.</p>
      </header>
      <Suspense>
        <FilteredProjects searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

async function FilteredProjects({ searchParams }: Pick<PageProps<"/projects">, "searchParams">) {
  const technology = technologyFrom(await searchParams);
  const technologies = await visitorTechnologies();
  // Only a technology a chip offers is looked up, so made-up URLs add nothing to the cache.
  const projects = !technology || technologies.includes(technology) ? await visitorProjects(technology) : [];

  if (!technology && projects.length === 0) {
    return <p className="glass mt-10 rounded-[2rem] p-8 text-muted">New projects are on their way. Check back soon.</p>;
  }
  return (
    <>
      <RestoreListScroll href={projectsFilteredPath(technology)} />
      <TechnologyFilter technologies={technologies} chosen={technology} />
      {projects.length === 0 && (
        <p className="glass mt-8 rounded-[2rem] p-8 text-muted">
          No project uses {technology} yet.{" "}
          <Link href={projectsFilteredPath(null)} replace scroll={false} className="text-accent hover:underline">
            Show every project
          </Link>
        </p>
      )}
      {/* Kept even when empty, so cards animate out of and back into it. */}
      <ProjectGrid
        cards={projects.map((project, index) => ({
          projectId: project.id,
          card: <ProjectCard project={project} listHref={projectsFilteredPath(technology)} priority={index < 2} />,
        }))}
      />
    </>
  );
}
