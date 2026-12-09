import type { TimelineKind } from "@/db/schema";

/** What each kind of Timeline Entry is called, in admin and on the home page. */
export const timelineKindLabels: Record<TimelineKind, string> = {
  experience: "Experience",
  education: "Education",
};

/** A Timeline Entry's kind, as a small pill: in admin's list and on the home page. */
export function KindBadge({ kind, className = "" }: { kind: TimelineKind; className?: string }) {
  return (
    <span className={`inline-flex items-center rounded-full border border-hairline px-2 py-0.5 text-[11px] text-muted ${className}`}>
      {timelineKindLabels[kind]}
    </span>
  );
}
