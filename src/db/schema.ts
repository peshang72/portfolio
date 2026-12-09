import { sql } from "drizzle-orm";
import { boolean, check, date, index, integer, jsonb, pgEnum, pgTable, text, timestamp } from "drizzle-orm/pg-core";

export type SocialLink = { label: string; url: string };

/** The accent colour every new Profile starts with: electric violet. */
export const defaultAccentColour = "#8B7CFF";

/** The Owner's Profile. There is exactly one, so its id is always 1. */
export const profile = pgTable(
  "profile",
  {
    id: integer().primaryKey().default(1),
    name: text().notNull(),
    role: text().notNull(),
    bio: text().notNull().default(""),
    heroText: text().notNull().default(""),
    photoUrl: text(),
    email: text().notNull(),
    whatsappNumber: text(),
    socialLinks: jsonb().$type<SocialLink[]>().notNull().default([]),
    cvUrl: text(),
    accentColour: text().notNull().default(defaultAccentColour),
    updatedAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [check("profile_single_row", sql`${table.id} = 1`)],
);

/** A Project is a Draft, which Visitors never see, or Published. */
export const projectStatus = pgEnum("project_status", ["draft", "published"]);
export type ProjectStatus = (typeof projectStatus.enumValues)[number];

/** What a Project's cover is: a still image or a short video. */
export const mediaKind = pgEnum("media_kind", ["image", "video"]);
export type MediaKind = (typeof mediaKind.enumValues)[number];

/** A piece of work the Owner showcases, with its Case Study body in Markdown. */
export const project = pgTable(
  "project",
  {
    id: integer().primaryKey().generatedAlwaysAsIdentity(),
    /** The Case Study's address, /projects/<slug>: lowercase letters, digits and single dashes. */
    slug: text().notNull().unique(),
    title: text().notNull(),
    summary: text().notNull().default(""),
    coverUrl: text(),
    coverKind: mediaKind(),
    role: text().notNull().default(""),
    year: integer(),
    stack: jsonb().$type<string[]>().notNull().default([]),
    liveUrl: text(),
    sourceUrl: text(),
    body: text().notNull().default(""),
    status: projectStatus().notNull().default("draft"),
    /** Shown on the home page. Only a Published Project can be Featured. */
    featured: boolean().notNull().default(false),
    /** Visitors see Projects in ascending position. */
    position: integer().notNull().default(0),
    createdAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    check("project_slug_url_safe", sql`${table.slug} ~ '^[a-z0-9]+(-[a-z0-9]+)*$'`),
    // A cover is a URL and its kind together, or neither.
    check("project_cover_has_kind", sql`(${table.coverUrl} is null) = (${table.coverKind} is null)`),
    check("project_featured_is_published", sql`not ${table.featured} or ${table.status} = 'published'`),
  ],
);

/** What a Timeline Entry is: a job, or a qualification. */
export const timelineKind = pgEnum("timeline_kind", ["experience", "education"]);
export type TimelineKind = (typeof timelineKind.enumValues)[number];

/** One dated item of the Owner's history. Dates are the first of their month: the Timeline shows months. */
export const timelineEntry = pgTable(
  "timeline_entry",
  {
    id: integer().primaryKey().generatedAlwaysAsIdentity(),
    kind: timelineKind().notNull(),
    title: text().notNull(),
    organisation: text().notNull(),
    /** As YYYY-MM-DD. */
    startDate: date().notNull(),
    /** As YYYY-MM-DD. None means the entry is current: it reads "Present". */
    endDate: date(),
    description: text().notNull().default(""),
    /** Visitors see Timeline Entries in ascending position. */
    position: integer().notNull().default(0),
    createdAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [check("timeline_entry_ends_after_start", sql`${table.endDate} is null or ${table.endDate} >= ${table.startDate}`)],
);

/** A technology or ability the Owner lists, in a group such as "Frontend". */
export const skill = pgTable("skill", {
  id: integer().primaryKey().generatedAlwaysAsIdentity(),
  name: text().notNull(),
  /** Skills with the same group are shown together; groups appear in the order of their first Skill. */
  group: text().notNull(),
  /** Visitors see Skills in ascending position, within their group. */
  position: integer().notNull().default(0),
  createdAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
});

/** Something the Owner offers to clients. */
export const service = pgTable("service", {
  id: integer().primaryKey().generatedAlwaysAsIdentity(),
  title: text().notNull(),
  description: text().notNull().default(""),
  /** One of the site's service icons by name (src/content/service-icons.ts), or none. */
  icon: text(),
  /** Visitors see Services in ascending position. */
  position: integer().notNull().default(0),
  createdAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
});

/**
 * When each Inquiry was sent, and by whom, for the rate limit: never what it
 * said, as Inquiries are not stored. The sender is a hash of their IP
 * address, and rows past the rate limit's window are deleted as new ones come.
 */
export const inquiryAttempt = pgTable(
  "inquiry_attempt",
  {
    id: integer().primaryKey().generatedAlwaysAsIdentity(),
    senderHash: text().notNull(),
    sentAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [index("inquiry_attempt_sender_sent_at_idx").on(table.senderHash, table.sentAt)],
);

// Sign-in tables, in the shape better-auth expects (src/auth/auth.ts). Only
// the Owner can ever have a row in authUser: every other GitHub account is
// refused before one is created.

const createdAt = () => timestamp({ withTimezone: true }).notNull().defaultNow();
const updatedAt = () =>
  timestamp({ withTimezone: true })
    .notNull()
    .defaultNow()
    .$onUpdate(() => new Date());

export const authUser = pgTable("auth_user", {
  id: text().primaryKey(),
  name: text().notNull(),
  email: text().notNull().unique(),
  emailVerified: boolean().notNull().default(false),
  image: text(),
  createdAt: createdAt(),
  updatedAt: updatedAt(),
});

export const authSession = pgTable(
  "auth_session",
  {
    id: text().primaryKey(),
    expiresAt: timestamp({ withTimezone: true }).notNull(),
    token: text().notNull().unique(),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
    ipAddress: text(),
    userAgent: text(),
    userId: text()
      .notNull()
      .references(() => authUser.id, { onDelete: "cascade" }),
  },
  (table) => [index("auth_session_user_id_idx").on(table.userId)],
);

/** How the Owner signs in. For GitHub, accountId is the GitHub account id. */
export const authAccount = pgTable(
  "auth_account",
  {
    id: text().primaryKey(),
    accountId: text().notNull(),
    providerId: text().notNull(),
    userId: text()
      .notNull()
      .references(() => authUser.id, { onDelete: "cascade" }),
    accessToken: text(),
    refreshToken: text(),
    idToken: text(),
    accessTokenExpiresAt: timestamp({ withTimezone: true }),
    refreshTokenExpiresAt: timestamp({ withTimezone: true }),
    scope: text(),
    password: text(),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (table) => [index("auth_account_user_id_idx").on(table.userId)],
);

/** Short-lived values, such as the OAuth state while a sign-in is in flight. */
export const authVerification = pgTable(
  "auth_verification",
  {
    id: text().primaryKey(),
    identifier: text().notNull(),
    value: text().notNull(),
    expiresAt: timestamp({ withTimezone: true }).notNull(),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (table) => [index("auth_verification_identifier_idx").on(table.identifier)],
);
