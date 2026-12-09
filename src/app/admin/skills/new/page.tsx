import type { Metadata } from "next";
import { AdminHeader } from "@/admin/admin-header";
import { AdminPage } from "@/admin/admin-page";
import { ownerContent } from "@/admin/owner-content";
import { skillsPath } from "@/admin/paths";
import { SkillForm } from "@/admin/skill-form";
import { requireOwner } from "@/auth/owner-session";

export const metadata: Metadata = { title: "New Skill · Admin" };

/** Adds a Skill at the end of its group, then goes back to the Skills. */
export default function NewSkillPage() {
  return (
    <AdminPage>
      <NewSkill />
    </AdminPage>
  );
}

async function NewSkill() {
  const session = await requireOwner();
  const groups = await ownerContent(session).listSkillGroups();
  return (
    <>
      <AdminHeader section="skills" title="New Skill" back={{ href: skillsPath, label: "All Skills" }} />
      <SkillForm skill={null} groups={groups.map((group) => group.group)} />
    </>
  );
}
