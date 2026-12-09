import Link from "next/link";
import { signOut } from "./actions";
import { projectsPath, servicesPath, skillsPath, timelinePath } from "./paths";

const headerButton =
  "inline-flex h-10 items-center rounded-full border border-hairline px-4 text-sm text-muted transition-colors hover:text-foreground";

const sections = [
  { id: "profile", label: "Profile", href: "/admin" },
  { id: "projects", label: "Projects", href: projectsPath },
  { id: "timeline", label: "Timeline", href: timelinePath },
  { id: "skills", label: "Skills", href: skillsPath },
  { id: "services", label: "Services", href: servicesPath },
] as const;

/** Admin's header on every page: where the Owner is, the admin sections, the site, and sign-out. */
export function AdminHeader({
  section,
  title,
  back,
  children,
}: {
  section: (typeof sections)[number]["id"];
  title: string;
  /** A link back up, shown under the title, like "All Projects". */
  back?: { href: string; label: string };
  /** Anything else for this page, under the title. */
  children?: React.ReactNode;
}) {
  return (
    <header>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <nav aria-label="Admin">
          <ul className="glass flex flex-wrap gap-1 rounded-full p-1">
            {sections.map((item) => (
              <li key={item.id}>
                <Link
                  href={item.href}
                  aria-current={item.id === section ? "page" : undefined}
                  className="block rounded-full px-4 py-1.5 text-sm text-muted transition-colors hover:text-foreground aria-[current=page]:bg-white/10 aria-[current=page]:text-foreground"
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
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
      </div>
      <p className="mt-8 font-mono text-xs uppercase tracking-[0.18em] text-accent">Admin</p>
      <h1 className="mt-2 text-3xl font-semibold tracking-tight">{title}</h1>
      {back && (
        <Link href={back.href} className="mt-3 inline-block text-sm text-muted hover:text-foreground">
          <span aria-hidden>← </span>
          {back.label}
        </Link>
      )}
      {children}
    </header>
  );
}
