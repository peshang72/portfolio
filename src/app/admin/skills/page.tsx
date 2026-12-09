import type { Metadata } from "next";
import Link from "next/link";
import { AdminHeader } from "@/admin/admin-header";
import { AdminPage } from "@/admin/admin-page";
import { ownerContent } from "@/admin/owner-content";
import { newSkillPath } from "@/admin/paths";
import { SkillList } from "@/admin/skill-list";
import { newButton } from "@/admin/styles";
import { requireOwner } from "@/auth/owner-session";

export const metadata: Metadata = { title: "Skills · Admin" };

/** Every Skill, grouped, in the order Visitors see them. Anyone but the Owner is sent to sign-in. */
export default function AdminSkillsPage() {
  return (
    <AdminPage>
      <OwnerSkills />
    </AdminPage>
  );
}

async function OwnerSkills() {
  const session = await requireOwner();
  // The same read Visitors get, uncached, so the Owner sees exactly what the home page shows.
  const groups = await ownerContent(session).listSkillGroups();
  return (
    <>
      <AdminHeader section="skills" title="Skills">
        <div className="mt-4 flex flex-wrap items-center justify-between gap-4">
          <p className="max-w-xl text-sm text-muted">
            Visitors see your Skills on the home page, group by group, in this order. Drag a group or a Skill to move it.
          </p>
          <Link
            href={newSkillPath}
            className={newButton}
          >
            New Skill
          </Link>
        </div>
      </AdminHeader>

      {groups.length === 0 ? (
        <p className="glass mt-8 rounded-[2rem] p-8 text-sm text-muted">No Skills yet. Add the first one.</p>
      ) : (
        <SkillList groups={groups} />
      )}
    </>
  );
}
