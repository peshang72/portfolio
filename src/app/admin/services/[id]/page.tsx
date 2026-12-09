import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { deleteService } from "@/admin/actions";
import { AdminHeader } from "@/admin/admin-header";
import { AdminPage } from "@/admin/admin-page";
import { DeleteButton } from "@/admin/delete-button";
import { ownerContent } from "@/admin/owner-content";
import { servicesPath } from "@/admin/paths";
import { ServiceForm } from "@/admin/service-form";
import { requireOwner } from "@/auth/owner-session";

export const metadata: Metadata = { title: "Edit Service · Admin" };

/** Edits one Service, or deletes it. */
export default function EditServicePage({ params }: PageProps<"/admin/services/[id]">) {
  return (
    <AdminPage>
      <EditService params={params} />
    </AdminPage>
  );
}

async function EditService({ params }: Pick<PageProps<"/admin/services/[id]">, "params">) {
  const session = await requireOwner();
  const id = Number((await params).id);
  if (!Number.isSafeInteger(id) || id < 1) notFound();
  const service = await ownerContent(session).getService(id);
  if (!service) notFound();

  return (
    <>
      <AdminHeader section="services" title={service.title} back={{ href: servicesPath, label: "All Services" }} />

      <ServiceForm service={service} />

      <section aria-label="Danger zone" className="mt-12 border-t border-hairline pt-6">
        <DeleteButton question={`Delete “${service.title}” for good?`} onDelete={deleteService.bind(null, service.id)} />
      </section>
    </>
  );
}
