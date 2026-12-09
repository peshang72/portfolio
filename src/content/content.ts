// The content module: the single interface to the site's content. Public
// pages and admin actions both go through it; nothing else reads or writes
// content tables.
import type { Db } from "@/db/client";
import { profile, type MediaKind, type project, type TimelineKind } from "@/db/schema";
import { contentTags, type ContentTag } from "./content-tags";
import { inquiryOperations } from "./inquiries";
import type { InquiryErrors } from "./inquiry-validation";
import { noMailSender, type MailSender } from "./mail";
import { checkProfileUpdate, type ProfileErrors } from "./profile-validation";
import type { ProjectErrors } from "./project-validation";
import { ProjectNotFoundError, projectOperations } from "./projects";
import type { Session } from "./session";
import type { ServiceIconName } from "./service-icons";
import type { ServiceErrors } from "./service-validation";
import { ServiceNotFoundError, serviceOperations } from "./services";
import { SkillNotFoundError, skillOperations } from "./skills";
import type { SkillErrors } from "./skill-validation";
import { TimelineEntryNotFoundError, timelineOperations } from "./timeline";
import type { TimelineEntryErrors } from "./timeline-validation";

/** The Owner's Profile, as every read returns it. */
export type Profile = Omit<typeof profile.$inferSelect, "id" | "updatedAt">;

/** The Profile fields the Owner edits as text in /admin. */
export type ProfileUpdate = Pick<
  Profile,
  "name" | "role" | "bio" | "heroText" | "email" | "whatsappNumber" | "socialLinks" | "accentColour"
>;

/** A write either saves, or explains each invalid field and saves nothing. */
export type ProfileUpdateResult = { ok: true } | { ok: false; errors: ProfileErrors };

export { contentTags, type ContentTag };

/** A write was asked for by someone other than the Owner. */
export class NotOwnerError extends Error {
  constructor() {
    super("Only the Owner can change content.");
    this.name = "NotOwnerError";
  }
}

export type ContentOptions = {
  db: Db;
  /** Who is asking. Visitors have no session. Writes are refused unless it is the Owner. */
  session: Session;
  /** The Owner's GitHub account id: the only session allowed to write. */
  ownerGithubAccountId: string;
  /** Refreshes the public pages cached under a tag, after a successful write. */
  refresh: (tag: ContentTag) => void;
  /**
   * Sends the Owner each Inquiry a Visitor submits. Only content that takes
   * Inquiries needs one: without it, sending an Inquiry fails.
   */
  mailSender?: MailSender;
};

export type Content = ProjectOperations &
  TimelineOperations &
  SkillOperations &
  ServiceOperations &
  InquiryOperations & {
  /** The Owner's Profile, or null before one has been seeded. */
  getProfile(): Promise<Profile | null>;
  /**
   * Update the Profile: only the Owner may. Saves the trimmed fields and
   * refreshes the public pages, or saves nothing if any field is invalid.
   * @throws NotOwnerError when the session is not the Owner's.
   */
  updateProfile(update: ProfileUpdate): Promise<ProfileUpdateResult>;
  /**
   * Point the Profile's photo or CV at a newly uploaded file: only the Owner
   * may. Refreshes the public pages, and hands back the URL it replaced, if
   * any, so the caller can delete that file.
   * @throws NotOwnerError when the session is not the Owner's.
   */
  replaceProfileFile(file: ProfileFile, url: string): Promise<{ replaced: string | null }>;
};

/** A Project, as every read returns it. */
export type Project = typeof project.$inferSelect;

/** A Project's cover: an uploaded image or video. */
export type ProjectCover = { url: string; kind: MediaKind };

/** Every field of a Project the Owner fills in. A blank slug is made from the title. */
export type ProjectInput = Pick<Project, "title" | "slug" | "summary" | "role" | "year" | "stack" | "liveUrl" | "sourceUrl" | "body"> & {
  cover: ProjectCover | null;
};

/** Creating a Project either saves it, or explains each invalid field and saves nothing. */
export type ProjectSaveResult = { ok: true; id: number; slug: string } | { ok: false; errors: ProjectErrors };

/**
 * Updating a Project likewise. A saved update hands back the cover it
 * replaced, if any, so the caller can delete that file.
 */
export type ProjectUpdateResult =
  | { ok: true; id: number; slug: string; replacedCover: string | null }
  | { ok: false; errors: ProjectErrors };

/** How Visitors narrow the Published Projects: by one technology in the stack. */
export type PublishedProjectsFilter = { technology?: string | null };

export type ProjectOperations = {
  /**
   * Published Projects, in the Owner's order. Drafts are never among them.
   * Given a technology, only those whose stack has it, matched exactly.
   */
  listPublishedProjects(filter?: PublishedProjectsFilter): Promise<Project[]>;
  /**
   * Every technology in a Published Project's stack, each once, in
   * alphabetical order ignoring case. A technology only Drafts use is never among them.
   */
  listPublishedTechnologies(): Promise<string[]>;
  /** The Published Project with this slug, or null for a Draft or an unknown slug. */
  getPublishedProject(slug: string): Promise<Project | null>;
  /**
   * Create a Project as a Draft, after every other Project: only the Owner
   * may. Refuses a slug another Project already has.
   * @throws NotOwnerError when the session is not the Owner's.
   */
  createProject(input: ProjectInput): Promise<ProjectSaveResult>;
  /**
   * Every Project, Drafts included, in the Owner's order: only the Owner may read them.
   * @throws NotOwnerError when the session is not the Owner's.
   */
  listProjects(): Promise<Project[]>;
  /**
   * Any Project, Draft or not, or null when there is no such Project: only the Owner may read it.
   * @throws NotOwnerError when the session is not the Owner's.
   */
  getProject(id: number): Promise<Project | null>;
  /**
   * Any Project by its slug, Draft or not, or null when no Project has it:
   * only the Owner may read it. This is how the Owner previews a Draft's Case Study.
   * @throws NotOwnerError when the session is not the Owner's.
   */
  getProjectBySlug(slug: string): Promise<Project | null>;
  /**
   * Save every field of a Project, keeping its status: only the Owner may.
   * Refuses a slug another Project already has.
   * @throws NotOwnerError when the session is not the Owner's.
   * @throws ProjectNotFoundError when there is no such Project.
   */
  updateProject(id: number, input: ProjectInput): Promise<ProjectUpdateResult>;
  /**
   * Delete a Project for good: only the Owner may, and admin asks them to
   * confirm first. Hands back its cover, if any, so the caller can delete that file.
   * @throws NotOwnerError when the session is not the Owner's.
   * @throws ProjectNotFoundError when there is no such Project.
   */
  deleteProject(id: number): Promise<{ deletedCover: string | null }>;
  /**
   * Publish a Project, so Visitors see it: only the Owner may.
   * @throws NotOwnerError when the session is not the Owner's.
   * @throws ProjectNotFoundError when there is no such Project.
   */
  publishProject(id: number): Promise<void>;
  /**
   * Turn a Project back into a Draft, hiding it from Visitors, and stop
   * Featuring it: only the Owner may.
   * @throws NotOwnerError when the session is not the Owner's.
   * @throws ProjectNotFoundError when there is no such Project.
   */
  unpublishProject(id: number): Promise<void>;
  /** Featured Projects, which are all Published, in the Owner's order. */
  listFeaturedProjects(): Promise<Project[]>;
  /**
   * Feature a Project on the home page: only the Owner may. A Draft is
   * refused, and nothing changes.
   * @throws NotOwnerError when the session is not the Owner's.
   * @throws ProjectNotFoundError when there is no such Project.
   */
  featureProject(id: number): Promise<OwnerChoiceResult>;
  /**
   * Stop Featuring a Project, keeping it Published: only the Owner may.
   * @throws NotOwnerError when the session is not the Owner's.
   * @throws ProjectNotFoundError when there is no such Project.
   */
  unfeatureProject(id: number): Promise<void>;
  /**
   * Put every Project in this order, in one step: only the Owner may. The
   * list must name every Project exactly once; anything else, such as a list
   * from before another Project was created, is refused and nothing changes.
   * @throws NotOwnerError when the session is not the Owner's.
   */
  reorderProjects(ids: number[]): Promise<OwnerChoiceResult>;
  /**
   * The Published Project after this one in the Owner's order, wrapping from
   * the last to the first, so every Case Study leads somewhere. Null when
   * this slug is not Published or it is the only Published Project.
   */
  getNextPublishedProject(slug: string): Promise<Project | null>;
  /**
   * The Published Project a Case Study will lead to once it is Published, so
   * a Draft's preview ends as Visitors will see it: the next Published one
   * after it in the Owner's order, wrapping. Null for an unknown slug, or when
   * no other Project is Published. Only the Owner may ask, as it reads Drafts.
   * @throws NotOwnerError when the session is not the Owner's.
   */
  getNextPublishedProjectForPreview(slug: string): Promise<Project | null>;
};

/** A choice the Owner made either saves, or is refused with a reason and saves nothing. */
export type OwnerChoiceResult = { ok: true } | { ok: false; error: string };

export { ProjectNotFoundError };

/**
 * A Timeline Entry, as every read returns it. Months are YYYY-MM; an entry
 * with no end month is current, and reads "Present".
 */
export type TimelineEntry = {
  id: number;
  kind: TimelineKind;
  title: string;
  organisation: string;
  startMonth: string;
  endMonth: string | null;
  description: string;
};

/** Every field of a Timeline Entry the Owner fills in. */
export type TimelineEntryInput = Omit<TimelineEntry, "id">;

/** Creating a Timeline Entry either saves it, or explains each invalid field and saves nothing. */
export type TimelineEntrySaveResult = { ok: true; id: number } | { ok: false; errors: TimelineEntryErrors };

/** Updating a Timeline Entry either saves it, or explains each invalid field and saves nothing. */
export type TimelineEntryUpdateResult = OwnerUpdateResult<TimelineEntryErrors>;

export type TimelineOperations = {
  /** Every Timeline Entry, in the Owner's order. */
  listTimelineEntries(): Promise<TimelineEntry[]>;
  /**
   * Create a Timeline Entry, after every other one: only the Owner may.
   * @throws NotOwnerError when the session is not the Owner's.
   */
  createTimelineEntry(input: TimelineEntryInput): Promise<TimelineEntrySaveResult>;
  /**
   * One Timeline Entry, or null when there is no such entry: only the Owner
   * reads entries one at a time, to edit them.
   * @throws NotOwnerError when the session is not the Owner's.
   */
  getTimelineEntry(id: number): Promise<TimelineEntry | null>;
  /**
   * Save every field of a Timeline Entry, keeping its place: only the Owner may.
   * @throws NotOwnerError when the session is not the Owner's.
   * @throws TimelineEntryNotFoundError when there is no such entry.
   */
  updateTimelineEntry(id: number, input: TimelineEntryInput): Promise<TimelineEntryUpdateResult>;
  /**
   * Delete a Timeline Entry for good: only the Owner may, and admin asks them to confirm first.
   * @throws NotOwnerError when the session is not the Owner's.
   * @throws TimelineEntryNotFoundError when there is no such entry.
   */
  deleteTimelineEntry(id: number): Promise<void>;
  /**
   * Put every Timeline Entry in this order, in one step: only the Owner may.
   * The list must name every entry exactly once; anything else, such as a
   * list from before another entry was created, is refused and nothing changes.
   * @throws NotOwnerError when the session is not the Owner's.
   */
  reorderTimelineEntries(ids: number[]): Promise<OwnerChoiceResult>;
};

export { TimelineEntryNotFoundError };

/** A Skill, as every read returns it. */
export type Skill = { id: number; name: string; group: string };

/** Every field of a Skill the Owner fills in. */
export type SkillInput = Omit<Skill, "id">;

/** One group of Skills, such as "Frontend", with its Skills in the Owner's order. */
export type SkillGroup = { group: string; skills: Skill[] };

/** Creating a Skill either saves it, or explains each invalid field and saves nothing. */
export type SkillSaveResult = { ok: true; id: number } | { ok: false; errors: SkillErrors };

/** Reading and writing Skills: Visitors read them, and only the Owner writes. */
export type SkillOperations = {
  /**
   * Every Skill, grouped. Groups come in the order of their first Skill in
   * the Owner's order, and each group's Skills in the Owner's order.
   */
  listSkillGroups(): Promise<SkillGroup[]>;
  /**
   * Create a Skill, last in its group: only the Owner may. A group differing
   * only in case from an existing one is that group, spelled as it already is.
   * @throws NotOwnerError when the session is not the Owner's.
   */
  createSkill(input: SkillInput): Promise<SkillSaveResult>;
  /**
   * One Skill, or null when there is no such Skill: only the Owner reads
   * Skills one at a time, to edit them.
   * @throws NotOwnerError when the session is not the Owner's.
   */
  getSkill(id: number): Promise<Skill | null>;
  /**
   * Save every field of a Skill, keeping its place: only the Owner may. A
   * Skill moved to another group keeps its place in the Owner's order, and
   * joins a group differing only in case as it is already spelled.
   * @throws NotOwnerError when the session is not the Owner's.
   * @throws SkillNotFoundError when there is no such Skill.
   */
  updateSkill(id: number, input: SkillInput): Promise<OwnerUpdateResult<SkillErrors>>;
  /**
   * Delete a Skill for good: only the Owner may, and admin asks them to
   * confirm first. A group goes with its last Skill.
   * @throws NotOwnerError when the session is not the Owner's.
   * @throws SkillNotFoundError when there is no such Skill.
   */
  deleteSkill(id: number): Promise<void>;
  /**
   * Put every Skill in this order, in one step: only the Owner may. Groups
   * follow, each where its first Skill is. The list must name every Skill
   * exactly once; anything else, such as a list from before another Skill
   * was created, is refused and nothing changes.
   * @throws NotOwnerError when the session is not the Owner's.
   */
  reorderSkills(ids: number[]): Promise<OwnerChoiceResult>;
};

export { SkillNotFoundError };

/** A Service, as every read returns it: with one of the site's icons, or none. */
export type Service = { id: number; title: string; description: string; icon: ServiceIconName | null };

/** Every field of a Service the Owner fills in. The icon is a name as sent, checked when saved. */
export type ServiceInput = Omit<Service, "id" | "icon"> & { icon: string | null };

/** Creating a Service either saves it, or explains each invalid field and saves nothing. */
export type ServiceSaveResult = { ok: true; id: number } | { ok: false; errors: ServiceErrors };

/** Reading and writing Services: Visitors read them, and only the Owner writes. */
export type ServiceOperations = {
  /** Every Service, in the Owner's order. */
  listServices(): Promise<Service[]>;
  /**
   * Create a Service, after every other one: only the Owner may.
   * @throws NotOwnerError when the session is not the Owner's.
   */
  createService(input: ServiceInput): Promise<ServiceSaveResult>;
  /**
   * One Service, or null when there is no such Service: only the Owner reads
   * Services one at a time, to edit them.
   * @throws NotOwnerError when the session is not the Owner's.
   */
  getService(id: number): Promise<Service | null>;
  /**
   * Save every field of a Service, keeping its place: only the Owner may.
   * @throws NotOwnerError when the session is not the Owner's.
   * @throws ServiceNotFoundError when there is no such Service.
   */
  updateService(id: number, input: ServiceInput): Promise<OwnerUpdateResult<ServiceErrors>>;
  /**
   * Delete a Service for good: only the Owner may, and admin asks them to confirm first.
   * @throws NotOwnerError when the session is not the Owner's.
   * @throws ServiceNotFoundError when there is no such Service.
   */
  deleteService(id: number): Promise<void>;
  /**
   * Put every Service in this order, in one step: only the Owner may. The
   * list must name every Service exactly once; anything else, such as a list
   * from before another Service was created, is refused and nothing changes.
   * @throws NotOwnerError when the session is not the Owner's.
   */
  reorderServices(ids: number[]): Promise<OwnerChoiceResult>;
};

export { ServiceNotFoundError };

/** What a Visitor fills in on the contact form. Every field is as sent; it is checked when submitted. */
export type InquiryInput = {
  name: string;
  email: string;
  message: string;
  /** A field hidden from people: only a bot fills it in. */
  honeypot: string;
};

/**
 * What became of an Inquiry: sent; refused, explaining each invalid field;
 * refused because this Visitor has sent too many lately; or not taken by the
 * mail service, so worth trying again.
 */
export type InquiryResult =
  | { status: "sent" }
  | { status: "invalid"; errors: InquiryErrors }
  | { status: "rate-limited" }
  | { status: "failed" };

/** How Visitors get in touch. Inquiries are emailed to the Owner, never stored. */
export type InquiryOperations = {
  /**
   * Email an Inquiry to the Owner, replies going to the Visitor. No session is
   * needed. Checks every field first; drops an Inquiry with the honeypot filled
   * in, reporting it sent; and refuses more than inquiriesPerHour (inquiries.ts)
   * from one sender. Only Inquiries actually sent count towards that.
   * @param from Who is sending, as far as the site can tell (their IP address).
   */
  submitInquiry(input: InquiryInput, from: string): Promise<InquiryResult>;
};

/** Updating something either saves it, or explains each invalid field and saves nothing. */
export type OwnerUpdateResult<Errors> = { ok: true } | { ok: false; errors: Errors };

/** The files on the Profile: the Owner's photo and CV. */
export type ProfileFile = "photo" | "cv";

const profileFileColumns = { photo: "photoUrl", cv: "cvUrl" } as const satisfies Record<ProfileFile, keyof Profile>;

export function createContent({
  db,
  session,
  ownerGithubAccountId,
  refresh,
  mailSender = noMailSender,
}: ContentOptions): Content {
  function assertOwner() {
    if (!ownerGithubAccountId || session?.githubAccountId !== ownerGithubAccountId) throw new NotOwnerError();
  }

  const parts = { db, assertOwner, refresh, mailSender };

  return {
    ...projectOperations(parts),
    ...timelineOperations(parts),
    ...skillOperations(parts),
    ...serviceOperations(parts),
    ...inquiryOperations(parts),

    async updateProfile(update) {
      assertOwner();
      const checked = checkProfileUpdate(update);
      if (!checked.ok) return checked;
      const saved = await db
        .update(profile)
        .set({ ...checked.profile, updatedAt: new Date() })
        .returning({ id: profile.id });
      if (saved.length === 0) throw new Error("There is no Profile to update yet: run `pnpm db:seed`.");
      refresh(contentTags.profile);
      return { ok: true };
    },

    async replaceProfileFile(file, url) {
      assertOwner();
      const column = profileFileColumns[file];
      // Locked, so two uploads close together each hand back a different old file.
      const replaced = await db.transaction(async (tx) => {
        const [current] = await tx.select({ url: profile[column] }).from(profile).for("update");
        if (!current) return undefined;
        await tx.update(profile).set({ [column]: url, updatedAt: new Date() });
        return current.url;
      });
      if (replaced === undefined) throw new Error("There is no Profile to update yet: run `pnpm db:seed`.");
      refresh(contentTags.profile);
      return { replaced };
    },

    async getProfile() {
      const [row] = await db
        .select({
          name: profile.name,
          role: profile.role,
          bio: profile.bio,
          heroText: profile.heroText,
          photoUrl: profile.photoUrl,
          email: profile.email,
          whatsappNumber: profile.whatsappNumber,
          socialLinks: profile.socialLinks,
          cvUrl: profile.cvUrl,
          accentColour: profile.accentColour,
        })
        .from(profile);
      return row ?? null;
    },
  };
}
