import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { deleteSkill } from "@/admin/actions";
import { AdminHeader } from "@/admin/admin-header";
import { AdminPage } from "@/admin/admin-page";
import { DeleteButton } from "@/admin/delete-button";
import { ownerContent } from "@/admin/owner-content";
import { skillsPath } from "@/admin/paths";
import { SkillForm } from "@/admin/skill-form";
import { requireOwner } from "@/auth/owner-session";

export const metadata: Metadata = { title: "Edit Skill · Admin" };

/** Edits one Skill, moves it to another group, or deletes it. */
export default function EditSkillPage({ params }: PageProps<"/admin/skills/[id]">) {
  return (
    <AdminPage>
      <EditSkill params={params} />
    </AdminPage>
  );
}

async function EditSkill({ params }: Pick<PageProps<"/admin/skills/[id]">, "params">) {
  const session = await requireOwner();
  const id = Number((await params).id);
  if (!Number.isSafeInteger(id) || id < 1) notFound();
  const content = ownerContent(session);
  const [skill, groups] = await Promise.all([content.getSkill(id), content.listSkillGroups()]);
  if (!skill) notFound();

  return (
    <>
      <AdminHeader section="skills" title={skill.name} back={{ href: skillsPath, label: "All Skills" }} />

      <SkillForm skill={skill} groups={groups.map((group) => group.group)} />

      <section aria-label="Danger zone" className="mt-12 border-t border-hairline pt-6">
        <DeleteButton question={`Delete “${skill.name}” for good?`} onDelete={deleteSkill.bind(null, skill.id)} />
      </section>
    </>
  );
}
