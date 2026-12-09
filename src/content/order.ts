// The Owner's order, shared by every content table the Owner reorders: Projects, Timeline Entries, Skills and Services.
import { asc, sql } from "drizzle-orm";
import type { PgColumn, PgTable } from "drizzle-orm/pg-core";
import type { Db } from "@/db/client";

/** A table the Owner puts in order: rows by integer id, in ascending position. */
type OrderedTable = PgTable & { id: PgColumn; position: PgColumn };

/** The order the Owner put a table's rows in: by position, oldest first on a tie. */
export const inOwnersOrder = (table: OrderedTable) => [asc(table.position), asc(table.id)];

/** The position after every row's, for a new row: it goes last. */
export const lastPosition = (table: OrderedTable) => sql<number>`(select coalesce(max(${table.position}), -1) + 1 from ${table})`;

/** Whether the order names every id exactly once, and nothing else. */
function namesEachOnce(order: number[], ids: number[]) {
  const named = new Set(order);
  return order.length === ids.length && named.size === ids.length && ids.every((id) => named.has(id));
}

/**
 * Puts every row of the table in this order, in one step. Refuses, changing
 * nothing and giving back false, unless the order names every row exactly
 * once: a list from before a row was created or deleted is stale.
 */
export function reorderRows(db: Db, table: OrderedTable, ids: number[]): Promise<boolean> {
  return db.transaction(async (tx) => {
    // Locked, so two reorders close together are saved one after the other.
    const current = await tx.select({ id: table.id }).from(table).for("update");
    if (!namesEachOnce(ids, current.map((row) => row.id as number))) return false;
    if (ids.length > 0) {
      const order = sql`array[${sql.join(ids.map((id) => sql`${id}`), sql`, `)}]::integer[]`;
      // Only the listed ids: a row created since the check keeps its place at the end.
      await tx
        .update(table)
        .set({ position: sql`array_position(${order}, ${table.id}) - 1` })
        .where(sql`${table.id} = any(${order})`);
    }
    return true;
  });
}
