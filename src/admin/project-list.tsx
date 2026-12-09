"use client";

import Link from "next/link";
import type { Project } from "@/content/content";
import { caseStudyPath } from "@/site/paths";
import { reorderProjects, setProjectFeatured } from "./actions";
import { projectPath } from "./paths";
import { StatusBadge } from "./project-controls";
import { ReorderableList } from "./reorderable-list";

export type ProjectListRow = Pick<Project, "id" | "title" | "slug" | "status" | "featured">;

/**
 * Every Project in the Owner's order. Dragging a row, or its Move buttons,
 * saves the new order at once; the star Features a Published Project.
 */
export function ProjectList({ projects }: { projects: ProjectListRow[] }) {
  return (
    <ReorderableList rows={projects} saveOrder={reorderProjects}>
      {(row, { pending, update }) => (
        <>
          <Link href={projectPath(row.id)} draggable={false} className="min-w-0 flex-1 py-1 hover:underline">
            <span className="block truncate font-medium">{row.title}</span>
            <span className="block truncate font-mono text-xs text-muted">{caseStudyPath(row.slug)}</span>
          </Link>
          <FeaturedToggle
            row={row}
            disabled={pending}
            onChange={(feature) =>
              update(
                (rows) => rows.map((r) => (r.id === row.id ? { ...r, featured: feature } : r)),
                () => setProjectFeatured(row.id, feature),
                feature ? `Featured “${row.title}”.` : `Stopped Featuring “${row.title}”.`,
              )
            }
          />
          <StatusBadge status={row.status} />
        </>
      )}
    </ReorderableList>
  );
}

/** Features a Published Project on the home page. A Draft can't be Featured until it is Published. */
function FeaturedToggle({
  row,
  disabled,
  onChange,
}: {
  row: ProjectListRow;
  disabled: boolean;
  onChange: (feature: boolean) => void;
}) {
  const published = row.status === "published";
  return (
    <button
      type="button"
      aria-pressed={row.featured}
      disabled={disabled || !published}
      onClick={() => onChange(!row.featured)}
      title={published ? undefined : "Publish it first to Feature it"}
      className={`inline-flex h-8 items-center gap-1.5 rounded-full border px-3 text-xs transition-colors disabled:cursor-not-allowed disabled:opacity-40 ${
        row.featured
          ? "border-accent/50 bg-accent/15 text-foreground"
          : "border-hairline text-muted hover:text-foreground"
      }`}
    >
      <span aria-hidden className={row.featured ? "text-accent" : undefined}>
        {row.featured ? "★" : "☆"}
      </span>
      Featured
    </button>
  );
}
