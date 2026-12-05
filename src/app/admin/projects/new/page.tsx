import type { Metadata } from "next";
import { AdminHeader } from "@/admin/admin-header";
import { AdminPage } from "@/admin/admin-page";
import { projectsPath } from "@/admin/paths";
import { ProjectForm } from "@/admin/project-form";
import { requireOwner } from "@/auth/owner-session";

export const metadata: Metadata = { title: "New Project · Admin" };

/** Creates a Project as a Draft, then opens it for editing. */
export default function NewProjectPage() {
  return (
    <AdminPage>
      <NewProject />
    </AdminPage>
  );
}

async function NewProject() {
  await requireOwner();
  return (
    <>
      <AdminHeader section="projects" title="New Project" back={{ href: projectsPath, label: "All Projects" }} />
      <ProjectForm project={null} />
    </>
  );
}
