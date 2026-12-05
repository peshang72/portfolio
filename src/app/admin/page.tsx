import type { Metadata } from "next";
import { Suspense } from "react";
import { signOut } from "@/admin/actions";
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

const headerButton =
  "inline-flex h-10 items-center rounded-full border border-hairline px-4 text-sm text-muted transition-colors hover:text-foreground";

/** Renders nothing until the session is checked, so no one else sees even the header. */
async function OwnerProfile() {
  const session = await requireOwner();
  const profile = await ownerContent(session).getProfile();
  return (
    <>
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="font-mono text-xs uppercase tracking-[0.18em] text-accent">Admin</p>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight">Profile</h1>
        </div>
        <div className="flex items-center gap-2">
          <a href="/" target="_blank" className={headerButton}>
            View site
          </a>
          <form action={signOut}>
            <button type="submit" className={headerButton}>
              Sign out
            </button>
          </form>
        </div>
      </header>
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
