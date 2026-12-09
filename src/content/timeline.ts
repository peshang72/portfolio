// The Timeline half of the content module. createContent (content.ts) puts
// these operations on the one Content interface; nothing else calls them.
import { eq } from "drizzle-orm";
import type { Db } from "@/db/client";
import { timelineEntry } from "@/db/schema";
import type { TimelineEntry, TimelineEntryInput, TimelineOperations } from "./content";
import { contentTags, type ContentTag } from "./content-tags";
import { lastPosition, inOwnersOrder, reorderRows } from "./order";
import { checkTimelineEntryInput } from "./timeline-validation";

/** The Timeline stores the first day of a month, and reads and writes months as YYYY-MM. */
const firstOfMonth = (month: string) => `${month}-01`;
const monthOf = (date: string) => date.slice(0, 7);

/** The order the Owner put Timeline Entries in. */
const ownersOrder = inOwnersOrder(timelineEntry);

const columns = {
  id: timelineEntry.id,
  kind: timelineEntry.kind,
  title: timelineEntry.title,
  organisation: timelineEntry.organisation,
  startDate: timelineEntry.startDate,
  endDate: timelineEntry.endDate,
  description: timelineEntry.description,
};

const staleOrder = {
  ok: false,
  error: "The Timeline changed since this list was loaded. Reload and try again.",
} as const;

/** A write or Owner read named a Timeline Entry that does not exist, perhaps one just deleted. */
export class TimelineEntryNotFoundError extends Error {
  constructor(id: number) {
    super(`There is no Timeline Entry ${id}.`);
    this.name = "TimelineEntryNotFoundError";
  }
}

/** Checks the Owner's input and turns it into the timeline_entry table's columns, or explains each invalid field. */
function columnsFrom(input: TimelineEntryInput) {
  const checked = checkTimelineEntryInput(input);
  if (!checked.ok) return checked;
  const { startMonth, endMonth, ...fields } = checked.entry;
  return {
    ok: true as const,
    columns: { ...fields, startDate: firstOfMonth(startMonth), endDate: endMonth && firstOfMonth(endMonth) },
  };
}

/** A row as the columns above read it: dates rather than months. */
type Row = Omit<TimelineEntry, "startMonth" | "endMonth"> & { startDate: string; endDate: string | null };

function entryFrom({ startDate, endDate, ...row }: Row): TimelineEntry {
  return { ...row, startMonth: monthOf(startDate), endMonth: endDate && monthOf(endDate) };
}

type TimelineOperationsOptions = {
  db: Db;
  /** Throws NotOwnerError unless the session is the Owner's. */
  assertOwner: () => void;
  refresh: (tag: ContentTag) => void;
};

/** Every write refreshes the home page's Timeline. */
export function timelineOperations({ db, assertOwner, refresh }: TimelineOperationsOptions): TimelineOperations {
  return {
    async listTimelineEntries() {
      const rows = await db.select(columns).from(timelineEntry).orderBy(...ownersOrder);
      return rows.map(entryFrom);
    },

    async createTimelineEntry(input) {
      assertOwner();
      const checked = columnsFrom(input);
      if (!checked.ok) return checked;
      const [saved] = await db
        .insert(timelineEntry)
        .values({
          ...checked.columns,
          position: lastPosition(timelineEntry),
        })
        .returning({ id: timelineEntry.id });
      refresh(contentTags.timeline);
      return { ok: true, id: saved.id };
    },

    async getTimelineEntry(id) {
      assertOwner();
      const [row] = await db.select(columns).from(timelineEntry).where(eq(timelineEntry.id, id));
      return row ? entryFrom(row) : null;
    },

    async updateTimelineEntry(id, input) {
      assertOwner();
      const checked = columnsFrom(input);
      if (!checked.ok) return checked;
      const saved = await db
        .update(timelineEntry)
        .set({ ...checked.columns, updatedAt: new Date() })
        .where(eq(timelineEntry.id, id))
        .returning({ id: timelineEntry.id });
      if (saved.length === 0) throw new TimelineEntryNotFoundError(id);
      refresh(contentTags.timeline);
      return { ok: true };
    },

    async deleteTimelineEntry(id) {
      assertOwner();
      const deleted = await db.delete(timelineEntry).where(eq(timelineEntry.id, id)).returning({ id: timelineEntry.id });
      if (deleted.length === 0) throw new TimelineEntryNotFoundError(id);
      refresh(contentTags.timeline);
    },

    async reorderTimelineEntries(ids) {
      assertOwner();
      const saved = await reorderRows(db, timelineEntry, ids);
      if (!saved) return staleOrder;
      refresh(contentTags.timeline);
      return { ok: true };
    },
  };
}
