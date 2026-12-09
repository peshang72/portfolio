import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { deleteTimelineEntry } from "@/admin/actions";
import { AdminHeader } from "@/admin/admin-header";
import { AdminPage } from "@/admin/admin-page";
import { DeleteButton } from "@/admin/delete-button";
import { ownerContent } from "@/admin/owner-content";
import { timelinePath } from "@/admin/paths";
import { TimelineForm } from "@/admin/timeline-form";
import { requireOwner } from "@/auth/owner-session";

export const metadata: Metadata = { title: "Edit Timeline Entry · Admin" };

/** Edits one Timeline Entry, or deletes it. */
export default function EditTimelineEntryPage({ params }: PageProps<"/admin/timeline/[id]">) {
  return (
    <AdminPage>
      <EditTimelineEntry params={params} />
    </AdminPage>
  );
}

async function EditTimelineEntry({ params }: Pick<PageProps<"/admin/timeline/[id]">, "params">) {
  const session = await requireOwner();
  const id = Number((await params).id);
  if (!Number.isSafeInteger(id) || id < 1) notFound();
  const entry = await ownerContent(session).getTimelineEntry(id);
  if (!entry) notFound();

  return (
    <>
      <AdminHeader section="timeline" title={entry.title} back={{ href: timelinePath, label: "The Timeline" }} />

      <TimelineForm entry={entry} />

      <section aria-label="Danger zone" className="mt-12 border-t border-hairline pt-6">
        <DeleteButton
          question={`Delete “${entry.title}” at ${entry.organisation} for good?`}
          onDelete={deleteTimelineEntry.bind(null, entry.id)}
        />
      </section>
    </>
  );
}
