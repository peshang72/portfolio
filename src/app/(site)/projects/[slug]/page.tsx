import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { projectPath } from "@/admin/paths";
import { coverOf } from "@/content/project-cover";
import { visitorNextProject, visitorProfile, visitorProject } from "@/content/visitor-content";
import { CaseStudyBody } from "@/site/case-study-body";
import { CoverMedia } from "@/site/cover-media";
import { ownerDraftPreview } from "@/site/draft-preview";
import { BackToList, NextProjectLink } from "@/site/list-return";
import { MorphingCover } from "@/site/morphing-cover";
import { caseStudyMetadata, missingCaseStudyMetadata } from "@/site/seo";
import { StackList } from "@/site/stack-list";

/** The Case Study's title and description, from its Project and the Profile. */
export async function generateMetadata({ params }: PageProps<"/projects/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  // As for the page: only a slug Visitors cannot see checks who is asking.
  const project = (await visitorProject(slug)) ?? (await ownerDraftPreview(slug))?.project;
  const profile = await visitorProfile();
  if (!profile) return {};
  return project ? caseStudyMetadata(project, profile) : missingCaseStudyMetadata(profile);
}

/**
 * A Published Project's Case Study: its fixed facts, then its body. A Draft's
 * slug, or an unknown one, shows the not-found page. The site layout streams,
 * so that page arrives with status 200 and a noindex tag rather than a 404.
 * Each slug's page is kept after its first visit, and refreshed by tag.
 *
 * The Owner sees a Draft's Case Study here too, as Visitors will once it is
 * Published, under a note saying it is a preview. Only a slug Visitors cannot
 * see checks who is asking, so Published Case Studies stay static.
 */
export default function CaseStudyPage({ params }: PageProps<"/projects/[slug]">) {
  return (
    <Suspense>
      <CaseStudy params={params} />
    </Suspense>
  );
}

async function CaseStudy({ params }: Pick<PageProps<"/projects/[slug]">, "params">) {
  const { slug } = await params;
  const [published, publishedNext] = await Promise.all([visitorProject(slug), visitorNextProject(slug)]);
  const preview = published ? null : await ownerDraftPreview(slug);
  const project = published ?? preview?.project;
  if (!project) notFound();
  const next = published ? publishedNext : (preview?.next ?? null);

  const facts = [
    ["Role", project.role],
    ["Year", project.year?.toString()],
  ].filter((fact): fact is [string, string] => Boolean(fact[1]));
  const links = [
    ["Open the site", project.liveUrl],
    ["View the source", project.sourceUrl],
  ].filter((link): link is [string, string] => Boolean(link[1]));

  return (
    <article className="pt-6 lg:pt-0">
      {project.status === "draft" && (
        <p role="status" className="mb-6 rounded-2xl border border-amber-300/30 bg-amber-300/10 px-5 py-3 text-sm text-amber-100">
          Draft preview: only you can see this page. Visitors get “not found” until you publish it.{" "}
          <Link href={projectPath(project.id)} className="underline underline-offset-4 hover:text-foreground">
            Back to editing
          </Link>
        </p>
      )}
      <BackToList slug={project.slug} />

      <header className="mt-6 px-1">
        <h1 className="text-4xl font-semibold tracking-tight sm:text-5xl">{project.title}</h1>
        {project.summary && <p className="mt-4 max-w-2xl text-lg leading-8 text-muted">{project.summary}</p>}
      </header>

      <MorphingCover slug={project.slug} className="mt-8 overflow-hidden rounded-[2rem] border border-hairline">
        <CoverMedia cover={coverOf(project)} sizes="(min-width: 1024px) 48rem, 100vw" priority />
      </MorphingCover>

      <section aria-label="Facts" className="glass mt-6 grid gap-6 rounded-[2rem] p-6 sm:grid-cols-[auto_1fr] sm:gap-x-12 sm:p-8">
        {facts.length > 0 && (
          <dl className="flex gap-10 text-sm">
            {facts.map(([label, value]) => (
              <div key={label}>
                <dt className="font-mono text-[11px] uppercase tracking-[0.18em] text-muted">{label}</dt>
                <dd className="mt-1">{value}</dd>
              </div>
            ))}
          </dl>
        )}
        {project.stack.length > 0 && (
          <div>
            <p aria-hidden className="font-mono text-[11px] uppercase tracking-[0.18em] text-muted">
              Stack
            </p>
            <StackList stack={project.stack} className="mt-2" />
          </div>
        )}
        {links.length > 0 && (
          <div className="flex flex-wrap gap-3 sm:col-span-2">
            {links.map(([label, url]) => (
              <a
                key={label}
                href={url}
                target="_blank"
                rel="noreferrer"
                className="inline-flex h-11 items-center gap-1.5 rounded-full border border-hairline px-5 text-sm transition-colors hover:border-accent/50"
              >
                {label} <span aria-hidden>↗</span>
              </a>
            ))}
          </div>
        )}
      </section>

      {project.body && (
        <div className="glass mt-6 rounded-[2rem] p-6 sm:p-10">
          <CaseStudyBody markdown={project.body} />
        </div>
      )}

      {next && (
        <nav aria-label="Next project" className="mt-6">
          <NextProjectLink
            slug={project.slug}
            next={next.slug}
            className="glass group flex items-center justify-between gap-6 rounded-[2rem] p-6 transition-colors hover:border-accent/40 sm:p-8"
          >
            <span className="min-w-0">
              <span className="block font-mono text-[11px] uppercase tracking-[0.18em] text-muted">Next project</span>
              <span className="mt-1 block truncate text-2xl font-semibold tracking-tight">{next.title}</span>
            </span>
            <span
              aria-hidden
              className="text-2xl text-accent transition-transform group-hover:translate-x-1 motion-reduce:transition-none motion-reduce:group-hover:translate-x-0"
            >
              →
            </span>
          </NextProjectLink>
        </nav>
      )}
    </article>
  );
}
