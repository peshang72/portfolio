import type { Metadata } from "next";
import { AdminHeader } from "@/admin/admin-header";
import { AdminPage } from "@/admin/admin-page";
import { servicesPath } from "@/admin/paths";
import { ServiceForm } from "@/admin/service-form";
import { requireOwner } from "@/auth/owner-session";

export const metadata: Metadata = { title: "New Service · Admin" };

/** Adds a Service after every other one, then goes back to the Services. */
export default function NewServicePage() {
  return (
    <AdminPage>
      <NewService />
    </AdminPage>
  );
}

async function NewService() {
  await requireOwner();
  return (
    <>
      <AdminHeader section="services" title="New Service" back={{ href: servicesPath, label: "All Services" }} />
      <ServiceForm service={null} />
    </>
  );
}
