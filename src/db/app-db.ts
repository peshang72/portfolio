import { createDb, type Db } from "./client";

let db: Db | undefined;

/** The app's database (DATABASE_URL), created on first use and shared by all requests. */
export function appDb(): Db {
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error("DATABASE_URL is not set. Copy .env.example to .env for local development.");
  db ??= createDb(url);
  return db;
}
