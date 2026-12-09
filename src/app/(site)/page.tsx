import Link from "next/link";
import type { ReactNode } from "react";
import { visitorFeaturedProjects, visitorServices, visitorSkillGroups, visitorTimeline } from "@/content/visitor-content";
import { RestoreListScroll } from "@/site/list-return";
import { ProjectCard } from "@/site/project-card";
import { homePath } from "@/site/paths";
import { homeSections } from "@/site/sections";
import { ServiceCards } from "@/site/service-cards";
import { SkillGroups } from "@/site/skill-groups";
import { TimelineTrack } from "@/site/timeline-track";

/** What each home page section shows; sections not here are placeholders for later work. */
const sectionContent: Partial<Record<string, ReactNode>> = {
  projects: <FeaturedProjects />,
  services: <Services />,
  experience: <Timeline />,
  skills: <Skills />,
};

/** The home page: an anchored section for each part of the Portfolio. */
export default function Home() {
  return (
    <div className="space-y-6 pt-6 lg:pt-0">
      <RestoreListScroll href={homePath} />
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
            {section.heading ?? section.label}
          </h2>
          {sectionContent[section.id]}
          {section.more && (
            <Link href={section.more.href} className="mt-4 inline-flex items-center gap-1.5 text-sm text-accent hover:underline">
              {section.more.label} <span aria-hidden>→</span>
            </Link>
          )}
        </section>
      ))}
    </div>
  );
}

/** The Projects the Owner chose to lead with, in their order. Shows nothing until one is Featured. */
async function FeaturedProjects() {
  const projects = await visitorFeaturedProjects();
  if (projects.length === 0) return null;
  return (
    <ul className="mt-6 grid gap-6 sm:grid-cols-2">
      {projects.map((project) => (
        <li key={project.id}>
          <ProjectCard project={project} listHref={homePath} headingLevel="h3" />
        </li>
      ))}
    </ul>
  );
}

/** The Owner's experience and education, in their order. Shows nothing until there is an entry. */
async function Timeline() {
  const entries = await visitorTimeline();
  if (entries.length === 0) return null;
  return <TimelineTrack entries={entries} />;
}

/** What the Owner offers, in their order. Shows nothing until there is a Service. */
async function Services() {
  const services = await visitorServices();
  if (services.length === 0) return null;
  return <ServiceCards services={services} />;
}

/** The Owner's Skills, group by group, in their order. Shows nothing until there is a Skill. */
async function Skills() {
  const groups = await visitorSkillGroups();
  if (groups.length === 0) return null;
  return <SkillGroups groups={groups} />;
}
