/**
 * Cache tags for what public pages show. Reads that Visitors see are cached
 * under these, and a successful write refreshes its tag.
 */
export const contentTags = {
  profile: "profile",
  /** The Projects list and every Case Study. */
  projects: "projects",
  /** The home page's Experience and Education Timeline. */
  timeline: "timeline",
  /** The home page's Skills. */
  skills: "skills",
  /** The home page's Services. */
  services: "services",
} as const;

export type ContentTag = (typeof contentTags)[keyof typeof contentTags];
