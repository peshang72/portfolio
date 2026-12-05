import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { AdminHeader } from "@/admin/admin-header";
import { projectsPath } from "@/admin/paths";
import { ProjectForm } from "@/admin/project-form";
import { requireOwner } from "@/auth/owner-session";

export const metadata: Metadata = { title: "New Project · Admin" };

/** Creates a Project as a Draft, then opens it for editing. */
export default function NewProjectPage() {
  return (
    <div className="mx-auto max-w-2xl px-5 py-10 sm:py-16">
      <Suspense fallback={<p className="text-sm text-muted">Loading…</p>}>
        <NewProject />
      </Suspense>
    </div>
  );
}

async function NewProject() {
  await requireOwner();
  return (
    <>
      <AdminHeader section="projects" title="New Project">
        <Link href={projectsPath} className="mt-3 inline-block text-sm text-muted hover:text-foreground">
          ← All Projects
        </Link>
      </AdminHeader>
      <ProjectForm project={null} />
    </>
  );
}
