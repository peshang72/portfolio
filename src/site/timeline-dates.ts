import type { TimelineEntry } from "@/content/content";

const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

/** A YYYY-MM month as Visitors read it, like "Mar 2024". The same on server and browser, whatever the locale. */
function readable(month: string) {
  const [year, number] = month.split("-");
  return `${monthNames[Number(number) - 1]} ${year}`;
}

/** When a Timeline Entry ran, as Visitors read it. An entry with no end month is current: it reads "Present". */
export function timelineDates({ startMonth, endMonth }: Pick<TimelineEntry, "startMonth" | "endMonth">) {
  const start = readable(startMonth);
  const end = endMonth ? readable(endMonth) : "Present";
  return { start, end, text: `${start} – ${end}` };
}
