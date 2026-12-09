"use client";

import Link from "next/link";
import type { TimelineEntry } from "@/content/content";
import { timelineDates } from "@/site/timeline-dates";
import { KindBadge } from "@/site/timeline-kind";
import { reorderTimelineEntries } from "./actions";
import { timelineEntryPath } from "./paths";
import { ReorderableList } from "./reorderable-list";

/**
 * Every Timeline Entry in the Owner's order. Dragging a row, or its Move
 * buttons, saves the new order at once.
 */
export function TimelineList({ entries }: { entries: TimelineEntry[] }) {
  return (
    <ReorderableList rows={entries} saveOrder={reorderTimelineEntries}>
      {(row) => (
        <>
          <Link href={timelineEntryPath(row.id)} draggable={false} className="min-w-0 flex-1 py-1 hover:underline">
            <span className="block truncate font-medium">{row.title}</span>
            <span className="block truncate text-xs text-muted">
              {row.organisation} · <span className="font-mono">{timelineDates(row).text}</span>
            </span>
          </Link>
          <KindBadge kind={row.kind} />
        </>
      )}
    </ReorderableList>
  );
}
