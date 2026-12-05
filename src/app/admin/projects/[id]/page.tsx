import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { AdminHeader } from "@/admin/admin-header";
import { ownerContent } from "@/admin/owner-content";
import { projectsPath } from "@/admin/paths";
import { DeleteButton, PublishButton, StatusBadge } from "@/admin/project-controls";
import { ProjectForm } from "@/admin/project-form";
import { requireOwner } from "@/auth/owner-session";

export const metadata: Metadata = { title: "Edit Project · Admin" };

/** Edits one Project, publishes or unpublishes it, or deletes it. */
export default function EditProjectPage({ params }: PageProps<"/admin/projects/[id]">) {
  return (
    <div className="mx-auto max-w-2xl px-5 py-10 sm:py-16">
      <Suspense fallback={<p className="text-sm text-muted">Loading…</p>}>
        <EditProject params={params} />
      </Suspense>
    </div>
  );
}

async function EditProject({ params }: Pick<PageProps<"/admin/projects/[id]">, "params">) {
  const session = await requireOwner();
  const id = Number((await params).id);
  if (!Number.isSafeInteger(id) || id < 1) notFound();
  const project = await ownerContent(session).getProject(id);
  if (!project) notFound();
  const published = project.status === "published";

  return (
    <>
      <AdminHeader section="projects" title={project.title}>
        <Link href={projectsPath} className="mt-3 inline-block text-sm text-muted hover:text-foreground">
          ← All Projects
        </Link>
        <div className="glass mt-6 flex flex-wrap items-center gap-3 rounded-[2rem] p-4 pl-6">
          <StatusBadge status={project.status} />
          <p className="min-w-0 flex-1 text-sm text-muted">
            {published ? (
              <>
                Visitors see it at{" "}
                <a href={`/projects/${project.slug}`} target="_blank" className="font-mono text-accent hover:underline">
                  /projects/{project.slug}
                </a>
                .
              </>
            ) : (
              "Visitors can't see it. Publish it to put it on /projects."
            )}
          </p>
          <PublishButton projectId={project.id} status={project.status} />
        </div>
      </AdminHeader>

      <ProjectForm project={project} />

      <section aria-label="Danger zone" className="mt-12 border-t border-hairline pt-6">
        <DeleteButton projectId={project.id} title={project.title} />
      </section>
    </>
  );
}
