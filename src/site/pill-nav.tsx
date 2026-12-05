import { homeSections } from "./sections";

/**
 * The floating pill nav: over the content column on desktop, and at the
 * bottom of the screen on mobile, in reach of a thumb.
 */
export function PillNav() {
  return (
    <nav
      aria-label="Sections"
      className="fixed inset-x-0 bottom-4 z-40 flex justify-center px-4 lg:bottom-auto lg:top-6 lg:left-[372px]"
    >
      <ul className="glass flex max-w-full gap-1 overflow-x-auto rounded-full p-1.5 [scrollbar-width:none]">
        {homeSections.map((section) => (
          <li key={section.id}>
            <a
              href={`/#${section.id}`}
              className="block whitespace-nowrap rounded-full px-3.5 py-2 text-sm text-muted transition-colors hover:bg-white/5 hover:text-foreground"
            >
              {section.label}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
