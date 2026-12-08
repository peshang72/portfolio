"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useOptimistic, useState, useTransition } from "react";
import type { Project } from "@/content/content";
import { caseStudyPath } from "@/site/paths";
import { reorderProjects, setProjectFeatured } from "./actions";
import { projectPath } from "./paths";
import { StatusBadge } from "./project-controls";

export type ProjectListRow = Pick<Project, "id" | "title" | "slug" | "status" | "featured">;

/** The list with the Project `id` moved to `index`. */
function moved(rows: ProjectListRow[], id: number, index: number) {
  const row = rows.find((r) => r.id === id);
  if (!row || index < 0 || index >= rows.length) return rows;
  const rest = rows.filter((r) => r.id !== id);
  return [...rest.slice(0, index), row, ...rest.slice(index)];
}

const sameOrder = (a: ProjectListRow[], b: ProjectListRow[]) => a.every((row, i) => row.id === b[i].id);

const iconButton =
  "inline-flex size-9 items-center justify-center rounded-full text-muted transition-colors hover:bg-white/10 hover:text-foreground disabled:pointer-events-none disabled:opacity-30";

/**
 * Every Project in the Owner's order. Dragging a row, or its Move buttons,
 * saves the new order at once; the star Features a Published Project.
 */
export function ProjectList({ projects }: { projects: ProjectListRow[] }) {
  const router = useRouter();
  const [saved, setSaved] = useOptimistic(projects);
  const [pending, startTransition] = useTransition();
  // While a row is dragged, the order it would drop into.
  const [dragged, setDragged] = useState<{ id: number; order: ProjectListRow[] } | null>(null);
  const [message, setMessage] = useState<{ text: string; error: boolean } | null>(null);
  const rows = dragged?.order ?? saved;

  function saveOrder(order: ProjectListRow[], moved: ProjectListRow) {
    if (sameOrder(order, saved)) return;
    startTransition(async () => {
      setSaved(order);
      const result = await reorderProjects(order.map((row) => row.id));
      if (result.ok) {
        setMessage({ text: `Moved “${moved.title}” to position ${order.indexOf(moved) + 1}.`, error: false });
      } else {
        setMessage({ text: result.error, error: true });
        router.refresh();
      }
    });
  }

  function saveFeatured(row: ProjectListRow, feature: boolean) {
    startTransition(async () => {
      setSaved((current) => current.map((r) => (r.id === row.id ? { ...r, featured: feature } : r)));
      const result = await setProjectFeatured(row.id, feature);
      setMessage(
        result.ok
          ? { text: feature ? `Featured “${row.title}”.` : `Stopped Featuring “${row.title}”.`, error: false }
          : { text: result.error, error: true },
      );
      if (!result.ok) router.refresh();
    });
  }

  return (
    <>
      <ul
        className="glass mt-8 divide-y divide-white/5 overflow-hidden rounded-[2rem]"
        onDragOver={(event) => dragged && event.preventDefault()}
        onDrop={(event) => {
          event.preventDefault();
          if (!dragged) return;
          const row = dragged.order.find((r) => r.id === dragged.id);
          if (row) saveOrder(dragged.order, row);
        }}
      >
        {rows.map((row, index) => (
          <li
            key={row.id}
            draggable={!pending}
            onDragStart={(event) => {
              event.dataTransfer.effectAllowed = "move";
              // Firefox starts a drag only when it carries some data.
              event.dataTransfer.setData("text/plain", row.title);
              setDragged({ id: row.id, order: saved });
            }}
            onDragEnter={() => dragged && setDragged({ ...dragged, order: moved(dragged.order, dragged.id, index) })}
            onDragEnd={() => setDragged(null)}
            className={`flex items-center gap-3 px-4 py-3 transition-colors sm:px-6 ${
              dragged?.id === row.id ? "bg-white/10" : "hover:bg-white/5"
            } ${pending ? "" : "cursor-grab active:cursor-grabbing"}`}
          >
            <span aria-hidden className="select-none font-mono text-muted">
              ⋮⋮
            </span>
            <Link href={projectPath(row.id)} draggable={false} className="min-w-0 flex-1 py-1 hover:underline">
              <span className="block truncate font-medium">{row.title}</span>
              <span className="block truncate font-mono text-xs text-muted">{caseStudyPath(row.slug)}</span>
            </Link>
            <FeaturedToggle row={row} disabled={pending} onChange={(feature) => saveFeatured(row, feature)} />
            <StatusBadge status={row.status} />
            <div className="flex">
              <button
                type="button"
                disabled={pending || index === 0}
                onClick={() => saveOrder(moved(saved, row.id, index - 1), row)}
                aria-label={`Move “${row.title}” up`}
                className={iconButton}
              >
                ↑
              </button>
              <button
                type="button"
                disabled={pending || index === rows.length - 1}
                onClick={() => saveOrder(moved(saved, row.id, index + 1), row)}
                aria-label={`Move “${row.title}” down`}
                className={iconButton}
              >
                ↓
              </button>
            </div>
          </li>
        ))}
      </ul>
      <p role="status" className={`mt-3 min-h-5 px-2 text-sm ${message?.error ? "text-red-300" : "text-muted"}`}>
        {message?.text}
      </p>
    </>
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
