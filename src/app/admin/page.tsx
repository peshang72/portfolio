import type { Metadata } from "next";
import { Suspense } from "react";
import { AdminHeader } from "@/admin/admin-header";
import { ownerContent } from "@/admin/owner-content";
import { ProfileFiles } from "@/admin/profile-files";
import { ProfileForm } from "@/admin/profile-form";
import { requireOwner } from "@/auth/owner-session";

export const metadata: Metadata = { title: "Profile · Admin" };

/** The admin home: the Profile form. Anyone but the Owner is sent to sign-in. */
export default function AdminPage() {
  return (
    <div className="mx-auto max-w-2xl px-5 py-10 sm:py-16">
      <Suspense fallback={<p className="text-sm text-muted">Loading…</p>}>
        <OwnerProfile />
      </Suspense>
    </div>
  );
}

/** Renders nothing until the session is checked, so no one else sees even the header. */
async function OwnerProfile() {
  const session = await requireOwner();
  const profile = await ownerContent(session).getProfile();
  return (
    <>
      <AdminHeader section="profile" title="Profile" />
      {profile ? (
        <>
          <ProfileFiles profile={profile} />
          <ProfileForm profile={profile} />
        </>
      ) : (
        <p className="mt-10 text-sm text-muted">There is no Profile yet: run `pnpm db:seed`.</p>
      )}
    </>
  );
}
