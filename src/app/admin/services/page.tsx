import type { Metadata } from "next";
import Link from "next/link";
import { AdminHeader } from "@/admin/admin-header";
import { AdminPage } from "@/admin/admin-page";
import { ownerContent } from "@/admin/owner-content";
import { newServicePath } from "@/admin/paths";
import { ServiceList } from "@/admin/service-list";
import { newButton } from "@/admin/styles";
import { requireOwner } from "@/auth/owner-session";

export const metadata: Metadata = { title: "Services · Admin" };

/** Every Service, in the order Visitors see them. Anyone but the Owner is sent to sign-in. */
export default function AdminServicesPage() {
  return (
    <AdminPage>
      <OwnerServices />
    </AdminPage>
  );
}

async function OwnerServices() {
  const session = await requireOwner();
  // The same read Visitors get, uncached, so the Owner sees exactly what the home page shows.
  const services = await ownerContent(session).listServices();
  return (
    <>
      <AdminHeader section="services" title="Services">
        <div className="mt-4 flex flex-wrap items-center justify-between gap-4">
          <p className="max-w-xl text-sm text-muted">
            Visitors see what you offer on the home page in this order. Drag a Service to move it.
          </p>
          <Link
            href={newServicePath}
            className={newButton}
          >
            New Service
          </Link>
        </div>
      </AdminHeader>

      {services.length === 0 ? (
        <p className="glass mt-8 rounded-[2rem] p-8 text-sm text-muted">No Services yet. Add the first one.</p>
      ) : (
        <ServiceList services={services} />
      )}
    </>
  );
}
