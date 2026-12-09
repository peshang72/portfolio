import { Analytics } from "@vercel/analytics/next";
import type { CSSProperties } from "react";
import { Suspense } from "react";
import { visitorProfile } from "@/content/visitor-content";
import { safeAccentColour } from "@/site/accent";
import { PillNav } from "@/site/pill-nav";
import { MobileHeader, ProfileCard } from "@/site/profile-card";
import { SiteBackground } from "@/site/site-background";

/**
 * The public layout: the Profile card fixed on the left on desktop (a compact
 * header on mobile), the floating pill nav, and the scrolling content column.
 */
export default function SiteLayout({ children }: LayoutProps<"/">) {
  return (
    <>
      <Suspense>
        <SiteShell>{children}</SiteShell>
      </Suspense>
      {/* Page views on the public site only, never /admin. Vercel Analytics sets no cookies, so no consent banner is needed. */}
      <Analytics />
    </>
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
    // Isolated, so the background sits behind the site's content and nothing else.
    <div className="isolate" style={{ "--accent": safeAccentColour(profile.accentColour) } as CSSProperties}>
      {/* Past the Profile card and the nav, for keyboard Visitors. */}
      <a
        href="#main"
        className="sr-only z-50 rounded-full bg-accent px-4 py-2 text-sm font-medium text-background focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
      >
        Skip to content
      </a>
      <SiteBackground />
      <ProfileCard profile={profile} />
      <MobileHeader profile={profile} />
      <PillNav />
      <main id="main" tabIndex={-1} className="scroll-mt-24 px-5 pb-32 sm:px-8 lg:scroll-mt-0 lg:pl-[396px] lg:pr-10 lg:pt-28">
        <div className="mx-auto max-w-3xl">{children}</div>
      </main>
    </div>
  );
}
