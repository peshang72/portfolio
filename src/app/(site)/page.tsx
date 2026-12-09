import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";
import type { Profile } from "@/content/content";
import {
  visitorFeaturedProjects,
  visitorProfile,
  visitorServices,
  visitorSkillGroups,
  visitorTimeline,
} from "@/content/visitor-content";
import { Contact } from "@/site/contact";
import { Hero } from "@/site/hero";
import { RestoreListScroll } from "@/site/list-return";
import { ProjectCard } from "@/site/project-card";
import { homePath } from "@/site/paths";
import { Photo } from "@/site/profile-card";
import { RevealSection } from "@/site/reveal-section";
import { heroSectionId, homeSections, sectionHeadingId } from "@/site/sections";
import { homeMetadata } from "@/site/seo";
import { ServiceCards } from "@/site/service-cards";
import { SkillGroups } from "@/site/skill-groups";
import { TimelineTrack } from "@/site/timeline-track";

/** What each home page section shows. */
const sectionContent = (profile: Profile): Partial<Record<string, ReactNode>> => ({
  about: <About profile={profile} />,
  projects: <FeaturedProjects />,
  services: <Services />,
  experience: <Timeline />,
  skills: <Skills />,
  contact: <Contact profile={profile} />,
});

/** The home page's title and description, from the Profile. */
export async function generateMetadata(): Promise<Metadata> {
  const profile = await visitorProfile();
  return profile ? homeMetadata(profile) : {};
}

/**
 * The home page: the hero, then a numbered section for each part of the
 * Portfolio, each revealing as it scrolls into view.
 */
export default async function Home() {
  const profile = await visitorProfile();
  // The layout has already refused to render without a Profile.
  if (!profile) return null;
  const content = sectionContent(profile);
  return (
    <div className="space-y-6 pt-6 lg:pt-0">
      <RestoreListScroll href={homePath} />
      <Hero profile={profile} />
      {homeSections.filter((section) => section.id !== heroSectionId).map((section, index) => (
        <RevealSection
          key={section.id}
          id={section.id}
          className="glass min-h-[60vh] scroll-mt-24 rounded-[2rem] p-8"
        >
          <p className="font-mono text-xs uppercase tracking-[0.18em] text-accent">
            {String(index + 1).padStart(2, "0")}
          </p>
          <h2 id={sectionHeadingId(section.id)} className="mt-3 text-2xl font-semibold tracking-tight">
            {section.heading ?? section.label}
          </h2>
          {content[section.id]}
          {section.more && (
            <Link href={section.more.href} className="mt-4 inline-flex items-center gap-1.5 text-sm text-accent hover:underline">
              {section.more.label} <span aria-hidden>→</span>
            </Link>
          )}
        </RevealSection>
      ))}
    </div>
  );
}

/** The Owner's photo beside their bio, one paragraph for each blank-line-separated block. */
function About({ profile }: { profile: Profile }) {
  const paragraphs = profile.bio.split(/\n\s*\n/).map((paragraph) => paragraph.trim()).filter(Boolean);
  return (
    <div className="mt-6 flex flex-col gap-8 sm:flex-row sm:items-start">
      <Photo profile={profile} size="about" alt={profile.name} />
      <div className="max-w-[60ch] space-y-4 text-base leading-relaxed text-foreground/85">
        {paragraphs.map((paragraph, index) => (
          <p key={index} className="whitespace-pre-line">
            {paragraph}
          </p>
        ))}
      </div>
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
