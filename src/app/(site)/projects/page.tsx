import type { Metadata } from "next";
import { visitorProjects } from "@/content/visitor-content";
import { ProjectCard } from "@/site/project-card";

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
              <ProjectCard project={project} priority={index < 2} />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
