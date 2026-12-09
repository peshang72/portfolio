import type { Metadata } from "next";
import { AdminHeader } from "@/admin/admin-header";
import { AdminPage } from "@/admin/admin-page";
import { timelinePath } from "@/admin/paths";
import { TimelineForm } from "@/admin/timeline-form";
import { requireOwner } from "@/auth/owner-session";

export const metadata: Metadata = { title: "New Timeline Entry · Admin" };

/** Adds a Timeline Entry at the end of the Timeline, then goes back to it. */
export default function NewTimelineEntryPage() {
  return (
    <AdminPage>
      <NewTimelineEntry />
    </AdminPage>
  );
}

async function NewTimelineEntry() {
  await requireOwner();
  return (
    <>
      <AdminHeader section="timeline" title="New Timeline Entry" back={{ href: timelinePath, label: "The Timeline" }} />
      <TimelineForm entry={null} />
    </>
  );
}
