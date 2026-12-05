import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { AdminHeader } from "@/admin/admin-header";
import { ownerContent } from "@/admin/owner-content";
import { projectPath, projectsPath } from "@/admin/paths";
import { StatusBadge } from "@/admin/project-controls";
import { requireOwner } from "@/auth/owner-session";

export const metadata: Metadata = { title: "Projects · Admin" };

/** Every Project, Drafts included, with its status. Anyone but the Owner is sent to sign-in. */
export default function AdminProjectsPage() {
  return (
    <div className="mx-auto max-w-2xl px-5 py-10 sm:py-16">
      <Suspense fallback={<p className="text-sm text-muted">Loading…</p>}>
        <OwnerProjects />
      </Suspense>
    </div>
  );
}

async function OwnerProjects() {
  const session = await requireOwner();
  const projects = await ownerContent(session).listProjects();
  return (
    <>
      <AdminHeader section="projects" title="Projects">
        <div className="mt-4 flex flex-wrap items-center justify-between gap-4">
          <p className="text-sm text-muted">Visitors see Published Projects on /projects, in this order. Drafts stay here.</p>
          <Link
            href={`${projectsPath}/new`}
            className="inline-flex h-10 items-center rounded-full bg-accent px-5 text-sm font-medium text-background transition-colors hover:bg-accent/85"
          >
            New Project
          </Link>
        </div>
      </AdminHeader>

      {projects.length === 0 ? (
        <p className="glass mt-8 rounded-[2rem] p-8 text-sm text-muted">No Projects yet. Create the first one.</p>
      ) : (
        <ul className="glass mt-8 divide-y divide-white/5 overflow-hidden rounded-[2rem]">
          {projects.map((project) => (
            <li key={project.id}>
              <Link
                href={projectPath(project.id)}
                className="flex items-center gap-4 px-6 py-4 transition-colors hover:bg-white/5"
              >
                <div className="min-w-0 flex-1">
                  <p className="truncate font-medium">{project.title}</p>
                  <p className="truncate font-mono text-xs text-muted">/projects/{project.slug}</p>
                </div>
                <StatusBadge status={project.status} />
              </Link>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
