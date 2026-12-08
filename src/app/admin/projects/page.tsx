import type { Metadata } from "next";
import Link from "next/link";
import { AdminHeader } from "@/admin/admin-header";
import { AdminPage } from "@/admin/admin-page";
import { ownerContent } from "@/admin/owner-content";
import { newProjectPath } from "@/admin/paths";
import { ProjectList } from "@/admin/project-list";
import { requireOwner } from "@/auth/owner-session";
import { projectsPagePath } from "@/site/paths";

export const metadata: Metadata = { title: "Projects · Admin" };

/** Every Project, Drafts included, with its status. Anyone but the Owner is sent to sign-in. */
export default function AdminProjectsPage() {
  return (
    <AdminPage>
      <OwnerProjects />
    </AdminPage>
  );
}

async function OwnerProjects() {
  const session = await requireOwner();
  const projects = await ownerContent(session).listProjects();
  return (
    <>
      <AdminHeader section="projects" title="Projects">
        <div className="mt-4 flex flex-wrap items-center justify-between gap-4">
          <p className="max-w-xl text-sm text-muted">
            Visitors see Published Projects on {projectsPagePath} in this order, and Featured ones lead the home
            page. Drag a Project to move it. Drafts stay here.
          </p>
          <Link
            href={newProjectPath}
            className="inline-flex h-10 items-center rounded-full bg-accent px-5 text-sm font-medium text-background transition-colors hover:bg-accent/85"
          >
            New Project
          </Link>
        </div>
      </AdminHeader>

      {projects.length === 0 ? (
        <p className="glass mt-8 rounded-[2rem] p-8 text-sm text-muted">No Projects yet. Create the first one.</p>
      ) : (
        <ProjectList
          projects={projects.map(({ id, title, slug, status, featured }) => ({ id, title, slug, status, featured }))}
        />
      )}
    </>
  );
}
