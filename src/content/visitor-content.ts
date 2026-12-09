import { cacheTag } from "next/cache";
import { appDb } from "@/db/app-db";
import { resendMailSender } from "@/mail/resend-mail-sender";
import { contentTags, createContent, type InquiryInput } from "./content";

// What Visitors see, and the one thing they send: an Inquiry. Every read is
// cached, so public pages render statically, and the Owner's writes refresh
// them by tag (ADR 0001).

/** Visitors never change content, so there is no Owner to recognise and nothing to refresh. */
const visitorContent = () =>
  createContent({
    db: appDb(),
    session: null,
    ownerGithubAccountId: "",
    refresh: () => {},
    mailSender: resendMailSender(),
  });

/**
 * Emails a Visitor's Inquiry to the Owner, through Resend. Never cached.
 * @param from Who is sending, as far as the site can tell (their IP address), for the rate limit.
 */
export function submitVisitorInquiry(input: InquiryInput, from: string) {
  return visitorContent().submitInquiry(input, from);
}

/** The Owner's Profile. */
export async function visitorProfile() {
  "use cache";
  cacheTag(contentTags.profile);
  return visitorContent().getProfile();
}

/** Published Projects, in the Owner's order; given a technology, only those built with it. */
export async function visitorProjects(technology: string | null = null) {
  "use cache";
  cacheTag(contentTags.projects);
  return visitorContent().listPublishedProjects({ technology });
}

/** The technologies Published Projects use, for Visitors to filter the Projects by. */
export async function visitorTechnologies() {
  "use cache";
  cacheTag(contentTags.projects);
  return visitorContent().listPublishedTechnologies();
}

/** The Published Project with this slug, or null for a Draft or an unknown slug. */
export async function visitorProject(slug: string) {
  "use cache";
  cacheTag(contentTags.projects);
  return visitorContent().getPublishedProject(slug);
}

/** Featured Projects, for the home page, in the Owner's order. */
export async function visitorFeaturedProjects() {
  "use cache";
  cacheTag(contentTags.projects);
  return visitorContent().listFeaturedProjects();
}

/** The Published Project after this one, wrapping to the first; null when there is no other. */
export async function visitorNextProject(slug: string) {
  "use cache";
  cacheTag(contentTags.projects);
  return visitorContent().getNextPublishedProject(slug);
}

/** The Owner's Timeline Entries, for the home page, in the Owner's order. */
export async function visitorTimeline() {
  "use cache";
  cacheTag(contentTags.timeline);
  return visitorContent().listTimelineEntries();
}

/** The Owner's Skills, for the home page: grouped, in the Owner's order. */
export async function visitorSkillGroups() {
  "use cache";
  cacheTag(contentTags.skills);
  return visitorContent().listSkillGroups();
}

/** The Owner's Services, for the home page, in the Owner's order. */
export async function visitorServices() {
  "use cache";
  cacheTag(contentTags.services);
  return visitorContent().listServices();
}
