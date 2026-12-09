import type { ServiceIconName } from "@/content/service-icons";

/** Each icon's strokes, on a 24 by 24 grid, drawn in the current colour. */
const strokes: Record<ServiceIconName, string[]> = {
  code: ["M8 7l-5 5 5 5", "M16 7l5 5-5 5", "M13.5 4l-3 16"],
  layout: ["M4 4h16v16H4z", "M4 9h16", "M10 9v11"],
  mobile: ["M7 2.5h10v19H7z", "M11 18.5h2"],
  server: ["M4 4h16v6H4z", "M4 14h16v6H4z", "M8 7h.01", "M8 17h.01"],
  database: [
    "M4 6c0-1.7 3.6-3 8-3s8 1.3 8 3-3.6 3-8 3-8-1.3-8-3z",
    "M4 6v12c0 1.7 3.6 3 8 3s8-1.3 8-3V6",
    "M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3",
  ],
  cloud: ["M7 18a4.5 4.5 0 0 1-.6-9A6 6 0 0 1 18 9.5a4.3 4.3 0 0 1-.5 8.5z"],
  gauge: ["M4.2 17a9 9 0 1 1 15.6 0", "M12 14l4-5", "M12 14h.01"],
  chat: ["M4 5h16v11H9l-5 4z", "M8 9.5h8", "M8 12.5h5"],
};

/** What each icon shows, for the Owner choosing one. */
export const serviceIconLabels: Record<ServiceIconName, string> = {
  code: "Code",
  layout: "Design",
  mobile: "Mobile",
  server: "Server",
  database: "Database",
  cloud: "Cloud",
  gauge: "Performance",
  chat: "Consulting",
};

/** A Service's icon. Decorative: the Service's title says what it is. */
export function ServiceIcon({ name, className = "size-6" }: { name: ServiceIconName; className?: string }) {
  return (
    <svg
      aria-hidden
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.6}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      {strokes[name].map((d) => (
        <path key={d} d={d} />
      ))}
    </svg>
  );
}
