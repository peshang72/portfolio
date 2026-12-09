// The Services part of the content module. createContent (content.ts) puts
// these operations on the one Content interface; nothing else calls them.
import { eq } from "drizzle-orm";
import { service } from "@/db/schema";
import type { Service, ServiceOperations } from "./content";
import { contentTags } from "./content-tags";
import type { OperationsOptions } from "./operations";
import { inOwnersOrder, lastPosition, reorderRows } from "./order";
import { isServiceIconName } from "./service-icons";
import { checkServiceInput } from "./service-validation";

const columns = { id: service.id, title: service.title, description: service.description, icon: service.icon };

const staleOrder = {
  ok: false,
  error: "The Services changed since this list was loaded. Reload and try again.",
} as const;

/** A row as the columns above read it: the icon is any text. */
type Row = Omit<Service, "icon"> & { icon: string | null };

/** An icon the site no longer draws reads as none. */
function serviceFrom({ icon, ...row }: Row): Service {
  return { ...row, icon: icon !== null && isServiceIconName(icon) ? icon : null };
}

/** A write or Owner read named a Service that does not exist, perhaps one just deleted. */
export class ServiceNotFoundError extends Error {
  constructor(id: number) {
    super(`There is no Service ${id}.`);
    this.name = "ServiceNotFoundError";
  }
}

/** Every write refreshes the home page's Services. */
export function serviceOperations({ db, assertOwner, refresh }: OperationsOptions): ServiceOperations {
  return {
    async listServices() {
      const rows = await db.select(columns).from(service).orderBy(...inOwnersOrder(service));
      return rows.map(serviceFrom);
    },

    async createService(input) {
      assertOwner();
      const checked = checkServiceInput(input);
      if (!checked.ok) return checked;
      const [saved] = await db
        .insert(service)
        .values({ ...checked.service, position: lastPosition(service) })
        .returning({ id: service.id });
      refresh(contentTags.services);
      return { ok: true, id: saved.id };
    },

    async getService(id) {
      assertOwner();
      const [row] = await db.select(columns).from(service).where(eq(service.id, id));
      return row ? serviceFrom(row) : null;
    },

    async updateService(id, input) {
      assertOwner();
      const checked = checkServiceInput(input);
      if (!checked.ok) return checked;
      const saved = await db
        .update(service)
        .set({ ...checked.service, updatedAt: new Date() })
        .where(eq(service.id, id))
        .returning({ id: service.id });
      if (saved.length === 0) throw new ServiceNotFoundError(id);
      refresh(contentTags.services);
      return { ok: true };
    },

    async deleteService(id) {
      assertOwner();
      const deleted = await db.delete(service).where(eq(service.id, id)).returning({ id: service.id });
      if (deleted.length === 0) throw new ServiceNotFoundError(id);
      refresh(contentTags.services);
    },

    async reorderServices(ids) {
      assertOwner();
      if (!(await reorderRows(db, service, ids))) return staleOrder;
      refresh(contentTags.services);
      return { ok: true };
    },
  };
}
