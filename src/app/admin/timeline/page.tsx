import type { Metadata } from "next";
import Link from "next/link";
import { AdminHeader } from "@/admin/admin-header";
import { AdminPage } from "@/admin/admin-page";
import { ownerContent } from "@/admin/owner-content";
import { newTimelineEntryPath } from "@/admin/paths";
import { TimelineList } from "@/admin/timeline-list";
import { requireOwner } from "@/auth/owner-session";

export const metadata: Metadata = { title: "Timeline · Admin" };

/** Every Timeline Entry, in the order Visitors see them. Anyone but the Owner is sent to sign-in. */
export default function AdminTimelinePage() {
  return (
    <AdminPage>
      <OwnerTimeline />
    </AdminPage>
  );
}

async function OwnerTimeline() {
  const session = await requireOwner();
  // The same read Visitors get, uncached, so the Owner sees exactly what the home page shows.
  const entries = await ownerContent(session).listTimelineEntries();
  return (
    <>
      <AdminHeader section="timeline" title="Timeline">
        <div className="mt-4 flex flex-wrap items-center justify-between gap-4">
          <p className="max-w-xl text-sm text-muted">
            Visitors see your experience and education on the home page in this order. Drag an entry to move it.
          </p>
          <Link
            href={newTimelineEntryPath}
            className="inline-flex h-10 items-center rounded-full bg-accent px-5 text-sm font-medium text-background transition-colors hover:bg-accent/85"
          >
            New entry
          </Link>
        </div>
      </AdminHeader>

      {entries.length === 0 ? (
        <p className="glass mt-8 rounded-[2rem] p-8 text-sm text-muted">No Timeline Entries yet. Add the first one.</p>
      ) : (
        <TimelineList entries={entries} />
      )}
    </>
  );
}
