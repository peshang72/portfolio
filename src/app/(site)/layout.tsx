import type { CSSProperties } from "react";
import { Suspense } from "react";
import { visitorProfile } from "@/content/visitor-content";
import { safeAccentColour } from "@/site/accent";
import { PillNav } from "@/site/pill-nav";
import { MobileHeader, ProfileCard } from "@/site/profile-card";

/**
 * The public layout: the Profile card fixed on the left on desktop (a compact
 * header on mobile), the floating pill nav, and the scrolling content column.
 */
export default function SiteLayout({ children }: LayoutProps<"/">) {
  return (
    <Suspense>
      <SiteShell>{children}</SiteShell>
    </Suspense>
  );
}

/**
 * Renders nothing until the Profile is read, so the whole site appears in the
 * Profile's accent colour, never the default first.
 */
async function SiteShell({ children }: { children: React.ReactNode }) {
  const profile = await visitorProfile();
  if (!profile) throw new Error("There is no Profile yet: run `pnpm db:seed`.");
  return (
    <div style={{ "--accent": safeAccentColour(profile.accentColour) } as CSSProperties}>
      <ProfileCard profile={profile} />
      <MobileHeader profile={profile} />
      <PillNav />
      <main className="px-5 pb-32 sm:px-8 lg:pl-[396px] lg:pr-10 lg:pt-28">
        <div className="mx-auto max-w-3xl">{children}</div>
      </main>
    </div>
  );
}
