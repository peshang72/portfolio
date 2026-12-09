import Link from "next/link";
import { projectsFilteredPath } from "./paths";

/**
 * The technologies Published Projects use, as chips that filter /projects.
 * Each chip is a link to the filtered URL, so a filtered view can be shared,
 * and choosing the chosen one again shows every Project.
 */
export function TechnologyFilter({ technologies, chosen }: { technologies: string[]; chosen: string | null }) {
  if (technologies.length === 0) return null;
  const chips: { label: string; technology: string | null }[] = [
    { label: "All", technology: null },
    ...technologies.map((technology) => ({ label: technology, technology })),
  ];
  return (
    <nav aria-label="Filter by technology" className="mt-8">
      <ul className="flex flex-wrap gap-2">
        {chips.map(({ label, technology }) => {
          const isChosen = technology === chosen;
          return (
            // A technology is never blank, so "" cannot clash with one, even one called "All".
            <li key={technology ?? ""}>
              <Link
                href={projectsFilteredPath(isChosen ? null : technology)}
                replace
                scroll={false}
                aria-current={isChosen ? "page" : undefined}
                className={`block rounded-full border px-3.5 py-1.5 font-mono text-xs transition-colors ${
                  isChosen
                    ? "border-accent/60 bg-accent/15 text-foreground"
                    : "border-hairline text-muted hover:border-accent/40 hover:text-foreground"
                }`}
              >
                {label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
