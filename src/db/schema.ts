import { sql } from "drizzle-orm";
import { check, integer, jsonb, pgTable, text, timestamp } from "drizzle-orm/pg-core";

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
