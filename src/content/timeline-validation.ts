import { timelineKind } from "@/db/schema";
import type { TimelineEntryInput } from "./content";

export type TimelineEntryErrors = Partial<Record<keyof TimelineEntryInput, string>>;

/** The input, trimmed, or why it cannot be saved. */
export type CheckedTimelineEntry = { ok: true; entry: TimelineEntryInput } | { ok: false; errors: TimelineEntryErrors };

/** A month as YYYY-MM, like 2024-03. */
const isMonth = (value: string) => /^\d{4}-(0[1-9]|1[0-2])$/.test(value);

const monthError = "Enter a month like 2024-03.";

/**
 * Trims the Owner's input and checks every field, or explains each one that
 * is wrong. A blank end month means the entry is current.
 */
export function checkTimelineEntryInput(input: TimelineEntryInput): CheckedTimelineEntry {
  const entry: TimelineEntryInput = {
    kind: input.kind,
    title: input.title.trim(),
    organisation: input.organisation.trim(),
    startMonth: input.startMonth.trim(),
    endMonth: input.endMonth?.trim() || null,
    description: input.description.trim(),
  };

  const errors: TimelineEntryErrors = {};
  if (!timelineKind.enumValues.includes(entry.kind)) errors.kind = "Choose experience or education.";
  if (!entry.title) errors.title = "Enter a title.";
  if (!entry.organisation) errors.organisation = "Enter where it was.";
  if (!isMonth(entry.startMonth)) errors.startMonth = monthError;
  if (entry.endMonth !== null) {
    if (!isMonth(entry.endMonth)) errors.endMonth = `${monthError} Leave it blank if it is current.`;
    // YYYY-MM sorts as text in date order.
    else if (!errors.startMonth && entry.endMonth < entry.startMonth) errors.endMonth = "End on or after the start month.";
  }

  return Object.keys(errors).length > 0 ? { ok: false, errors } : { ok: true, entry };
}
