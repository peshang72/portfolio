import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { visitorProject } from "@/content/visitor-content";
import { CaseStudyBody } from "@/site/case-study-body";
import { CoverMedia } from "@/site/cover-media";

export async function generateMetadata({ params }: PageProps<"/projects/[slug]">): Promise<Metadata> {
  const project = await visitorProject((await params).slug);
  return project ? { title: project.title, description: project.summary || undefined } : { title: "Not found" };
}

/**
 * A Published Project's Case Study: its fixed facts, then its body. A Draft's
 * slug, or an unknown one, shows the not-found page.
 */
export default function CaseStudyPage({ params }: PageProps<"/projects/[slug]">) {
  return (
    <Suspense>
      <CaseStudy params={params} />
    </Suspense>
  );
}

async function CaseStudy({ params }: Pick<PageProps<"/projects/[slug]">, "params">) {
  const project = await visitorProject((await params).slug);
  if (!project) notFound();

  const facts = [
    ["Role", project.role],
    ["Year", project.year?.toString()],
  ].filter((fact): fact is [string, string] => Boolean(fact[1]));
  const links = [
    ["Visit the live site", project.liveUrl],
    ["View the source", project.sourceUrl],
  ].filter((link): link is [string, string] => Boolean(link[1]));

  return (
    <article className="pt-6 lg:pt-0">
      <Link href="/projects" className="inline-flex items-center gap-1.5 px-1 text-sm text-muted hover:text-foreground">
        <span aria-hidden>←</span> All projects
      </Link>

      <header className="mt-6 px-1">
        <h1 className="text-4xl font-semibold tracking-tight sm:text-5xl">{project.title}</h1>
        {project.summary && <p className="mt-4 max-w-2xl text-lg leading-8 text-muted">{project.summary}</p>}
      </header>

      <CoverMedia
        url={project.coverUrl}
        kind={project.coverKind}
        sizes="(min-width: 1024px) 48rem, 100vw"
        priority
        className="mt-8 rounded-[2rem] border border-hairline"
      />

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
            <h2 className="font-mono text-[11px] uppercase tracking-[0.18em] text-muted">Stack</h2>
            <ul className="mt-2 flex flex-wrap gap-1.5">
              {project.stack.map((item) => (
                <li key={item} className="rounded-full border border-hairline px-2.5 py-1 font-mono text-[11px] text-muted">
                  {item}
                </li>
              ))}
            </ul>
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
    </article>
  );
}
