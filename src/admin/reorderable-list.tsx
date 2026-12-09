"use client";

import { useRouter } from "next/navigation";
import { useOptimistic, useState, useTransition, type ReactNode } from "react";
import type { OwnerChoiceResult } from "@/content/content";
import { iconButton } from "./form-field";

type Row = { id: number; title: string };

/** The list with the row `id` moved to `index`. */
function moved<R extends Row>(rows: R[], id: number, index: number) {
  const row = rows.find((r) => r.id === id);
  if (!row || index < 0 || index >= rows.length) return rows;
  const rest = rows.filter((r) => r.id !== id);
  return [...rest.slice(0, index), row, ...rest.slice(index)];
}

const sameOrder = (a: Row[], b: Row[]) => a.every((row, i) => row.id === b[i].id);

/** What a row's own controls may do while the list is saving. */
export type RowControls<R> = {
  /** True while a save is in flight: controls wait for it. */
  pending: boolean;
  /**
   * Shows `change` at once and saves it with `write`, then says `done` or,
   * if the write is refused, why, and reloads the list as it was saved.
   */
  update: (change: (rows: R[]) => R[], write: () => Promise<OwnerChoiceResult>, done: string) => void;
};

/**
 * A list the Owner puts in order: dragging a row, or its Move buttons, saves
 * the new order at once through `saveOrder`, with every row's id, first to
 * last. Each row shows `children`, beside its drag handle and Move buttons.
 */
export function ReorderableList<R extends Row>({
  rows: loaded,
  saveOrder,
  children,
}: {
  rows: R[];
  saveOrder: (ids: number[]) => Promise<OwnerChoiceResult>;
  children: (row: R, controls: RowControls<R>) => ReactNode;
}) {
  const router = useRouter();
  const [saved, setSaved] = useOptimistic(loaded);
  const [pending, startTransition] = useTransition();
  // While a row is dragged, the order it would drop into.
  const [dragged, setDragged] = useState<{ id: number; order: R[] } | null>(null);
  const [message, setMessage] = useState<{ text: string; error: boolean } | null>(null);
  const rows = dragged?.order ?? saved;

  const update: RowControls<R>["update"] = (change, write, done) => {
    startTransition(async () => {
      setSaved(change);
      const result = await write();
      setMessage(result.ok ? { text: done, error: false } : { text: result.error, error: true });
      if (!result.ok) router.refresh();
    });
  };

  function reorder(order: R[], row: R) {
    if (sameOrder(order, saved)) return;
    update(
      () => order,
      () => saveOrder(order.map((r) => r.id)),
      `Moved “${row.title}” to position ${order.indexOf(row) + 1}.`,
    );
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
          if (row) reorder(dragged.order, row);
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
            {children(row, { pending, update })}
            <div className="flex">
              <button
                type="button"
                disabled={pending || index === 0}
                onClick={() => reorder(moved(saved, row.id, index - 1), row)}
                aria-label={`Move “${row.title}” up`}
                className={iconButton}
              >
                ↑
              </button>
              <button
                type="button"
                disabled={pending || index === rows.length - 1}
                onClick={() => reorder(moved(saved, row.id, index + 1), row)}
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
