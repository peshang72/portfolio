import { sql } from "drizzle-orm";
import { boolean, check, index, integer, jsonb, pgTable, text, timestamp } from "drizzle-orm/pg-core";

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
