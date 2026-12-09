/**
 * The icons a Service can show, by name. The site draws each one
 * (src/site/service-icon.tsx); the Owner picks one, or none, in admin.
 */
export const serviceIconNames = ["code", "layout", "mobile", "server", "database", "cloud", "gauge", "chat"] as const;

/** The name of one of the icons a Service can show. */
export type ServiceIconName = (typeof serviceIconNames)[number];

/** Whether the site draws an icon by this name. */
export const isServiceIconName = (name: string): name is ServiceIconName =>
  (serviceIconNames as readonly string[]).includes(name);
