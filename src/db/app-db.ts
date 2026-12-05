import { attachDatabasePool } from "@vercel/functions";
import { createDb, type Db } from "./client";

let db: Db | undefined;

/** The app's database (DATABASE_URL), created on first use and shared by all requests. */
export function appDb(): Db {
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error("DATABASE_URL is not set. Copy .env.example to .env for local development.");
  if (!db) {
    db = createDb(url);
    // On Vercel, closes idle connections before a function instance is
    // suspended, so they don't pile up against Neon's connection limit.
    // Does nothing elsewhere.
    attachDatabasePool(db.$client);
  }
  return db;
}
