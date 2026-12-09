"use client";

import Link from "next/link";
import type { Service } from "@/content/content";
import { ServiceIcon } from "@/site/service-icon";
import { reorderServices } from "./actions";
import { servicePath } from "./paths";
import { ReorderableList } from "./reorderable-list";

/** Every Service in the Owner's order. Dragging a row, or its Move buttons, saves the new order at once. */
export function ServiceList({ services }: { services: Service[] }) {
  return (
    <ReorderableList rows={services} saveOrder={reorderServices}>
      {(row) => (
        <>
          <span aria-hidden className="grid size-9 shrink-0 place-items-center rounded-xl bg-accent/10 text-accent">
            {row.icon && <ServiceIcon name={row.icon} className="size-5" />}
          </span>
          <Link href={servicePath(row.id)} draggable={false} className="min-w-0 flex-1 py-1 hover:underline">
            <span className="block truncate font-medium">{row.title}</span>
            {row.description && <span className="block truncate text-xs text-muted">{row.description}</span>}
          </Link>
        </>
      )}
    </ReorderableList>
  );
}
