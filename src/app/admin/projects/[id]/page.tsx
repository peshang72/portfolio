import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { AdminHeader } from "@/admin/admin-header";
import { AdminPage } from "@/admin/admin-page";
import { ownerContent } from "@/admin/owner-content";
import { projectsPath } from "@/admin/paths";
import { deleteProject } from "@/admin/actions";
import { DeleteButton } from "@/admin/delete-button";
import { PublishButton, StatusBadge } from "@/admin/project-controls";
import { ProjectForm } from "@/admin/project-form";
import { requireOwner } from "@/auth/owner-session";
import { caseStudyPath, projectsPagePath } from "@/site/paths";

export const metadata: Metadata = { title: "Edit Project · Admin" };

/** Edits one Project, publishes or unpublishes it, or deletes it. */
export default function EditProjectPage({ params }: PageProps<"/admin/projects/[id]">) {
  return (
    <AdminPage>
      <EditProject params={params} />
    </AdminPage>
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
      <AdminHeader section="projects" title={project.title} back={{ href: projectsPath, label: "All Projects" }}>
        <div className="glass mt-6 flex flex-wrap items-center gap-3 rounded-[2rem] p-4 pl-6">
          <StatusBadge status={project.status} />
          <p className="min-w-0 flex-1 text-sm text-muted">
            {published ? (
              <>
                Visitors see it at{" "}
                <a href={caseStudyPath(project.slug)} target="_blank" className="font-mono text-accent hover:underline">
                  {caseStudyPath(project.slug)}
                </a>
                .
              </>
            ) : (
              <>
                Visitors can&apos;t see it. Publish it to put it on {projectsPagePath}.{" "}
                <a href={caseStudyPath(project.slug)} target="_blank" className="text-accent hover:underline">
                  Preview the Case Study
                </a>
              </>
            )}
          </p>
          <PublishButton projectId={project.id} status={project.status} />
        </div>
      </AdminHeader>

      <ProjectForm project={project} />

      <section aria-label="Danger zone" className="mt-12 border-t border-hairline pt-6">
        <DeleteButton
          question={`Delete “${project.title}” and its cover for good?`}
          onDelete={deleteProject.bind(null, project.id)}
        />
      </section>
    </>
  );
}
