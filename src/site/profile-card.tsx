import Image from "next/image";
import type { Profile } from "@/content/content";
import { downloadUrl, isStoredFileUrl } from "@/media/upload-rules";

/** The photo's width and height in pixels, at each size it is shown. */
const photoSizes = { about: 160, large: 112, small: 44 } as const;

/** The box the photo, or the initials in its place, fills at each size. */
const photoBoxes: Record<keyof typeof photoSizes, string> = {
  about: "size-40 text-5xl rounded-[2rem]",
  large: "size-28 text-3xl rounded-3xl",
  small: "size-11 text-sm rounded-xl",
};

/**
 * The Owner's photo, or their initials until a photo is uploaded. Without
 * `alt` it adds nothing for a screen reader: for where the name sits right
 * beside it.
 */
export function Photo({ profile, size, alt = "" }: { profile: Profile; size: keyof typeof photoSizes; alt?: string }) {
  const box = photoBoxes[size];
  // Only uploaded photos: next/image refuses hosts next.config.ts does not allow.
  if (profile.photoUrl && isStoredFileUrl(profile.photoUrl)) {
    return (
      <Image
        src={profile.photoUrl}
        alt={alt}
        width={photoSizes[size]}
        height={photoSizes[size]}
        className={`${box} shrink-0 border border-hairline object-cover`}
      />
    );
  }
  const initials = profile.name
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word[0]?.toUpperCase())
    .join("");
  return (
    <div
      aria-hidden
      className={`${box} grid shrink-0 place-items-center border border-hairline font-semibold tracking-tight`}
      style={{
        background:
          "radial-gradient(circle at 30% 20%, color-mix(in srgb, var(--accent) 55%, transparent), transparent 70%), var(--surface)",
      }}
    >
      {initials}
    </div>
  );
}

const buttonBase =
  "inline-flex h-11 flex-1 items-center justify-center rounded-full px-5 text-sm font-medium transition-colors";

function CvButton({ cvUrl, className = "" }: { cvUrl: string | null; className?: string }) {
  if (!cvUrl) {
    return (
      <span aria-disabled className={`${buttonBase} glass cursor-not-allowed text-muted ${className}`}>
        CV soon
      </span>
    );
  }
  return (
    // The download attribute is ignored across origins, so the link asks Vercel Blob for a download.
    <a href={downloadUrl(cvUrl)} download className={`${buttonBase} glass hover:border-accent/50 ${className}`}>
      Download CV
    </a>
  );
}

/** The Profile card, fixed on the left on desktop. */
export function ProfileCard({ profile }: { profile: Profile }) {
  return (
    <aside
      aria-label="Profile"
      className="glass fixed inset-y-6 left-6 hidden w-[340px] flex-col rounded-[2rem] p-8 lg:flex"
    >
      <Photo profile={profile} size="large" />
      <p className="mt-7 text-3xl font-semibold tracking-tight">{profile.name}</p>
      <p className="mt-1 font-mono text-xs uppercase tracking-[0.18em] text-accent">{profile.role}</p>

      <dl className="mt-8 space-y-4 text-sm">
        <div>
          <dt className="font-mono text-[11px] uppercase tracking-[0.18em] text-muted">Email</dt>
          <dd className="mt-1">
            <a href={`mailto:${profile.email}`} className="break-all hover:text-accent">
              {profile.email}
            </a>
          </dd>
        </div>
      </dl>

      {profile.socialLinks.length > 0 && (
        <ul className="mt-6 flex flex-wrap gap-2">
          {profile.socialLinks.map((link) => (
            <li key={link.url}>
              <a
                href={link.url}
                target="_blank"
                rel="noreferrer"
                className="inline-flex rounded-full border border-hairline px-3 py-1.5 font-mono text-xs text-muted transition-colors hover:border-accent/50 hover:text-foreground"
              >
                {link.label}
              </a>
            </li>
          ))}
        </ul>
      )}

      <div className="mt-auto flex gap-3 pt-8">
        <CvButton cvUrl={profile.cvUrl} />
        <a href="#contact" className={`${buttonBase} bg-accent text-background hover:bg-accent/85`}>
          Contact
        </a>
      </div>
    </aside>
  );
}

/** The Profile card collapsed into a compact header, on mobile. */
export function MobileHeader({ profile }: { profile: Profile }) {
  return (
    <header className="glass sticky top-0 z-30 flex items-center gap-3 border-x-0 border-t-0 px-5 py-3 lg:hidden">
      <Photo profile={profile} size="small" />
      <div className="min-w-0 flex-1">
        <p className="truncate font-semibold tracking-tight">{profile.name}</p>
        <p className="truncate font-mono text-[11px] uppercase tracking-[0.16em] text-accent">{profile.role}</p>
      </div>
      <a
        href={`mailto:${profile.email}`}
        aria-label={`Email ${profile.name}`}
        className="grid size-10 place-items-center rounded-full border border-hairline text-muted hover:text-foreground"
      >
        <svg viewBox="0 0 24 24" aria-hidden className="size-4 fill-none stroke-current stroke-2">
          <rect x="3" y="5" width="18" height="14" rx="2" />
          <path d="m3 7 9 6 9-6" />
        </svg>
      </a>
      <a href="#contact" className="inline-flex h-10 items-center rounded-full bg-accent px-4 text-sm font-medium text-background">
        Contact
      </a>
    </header>
  );
}
