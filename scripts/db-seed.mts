// Seeds starting content into an empty database: a Profile with the default
// accent, and the Owner's recent work as Draft Projects. Run with
// `pnpm db:seed`; running it again changes nothing.
import { createDb } from "../src/db/client.ts";
import { seedContent } from "../src/content/seed.ts";

const url = process.env.DATABASE_URL_UNPOOLED ?? process.env.DATABASE_URL;
if (!url) {
  console.error("DATABASE_URL is not set. Copy .env.example to .env for local development.");
  process.exit(1);
}

const db = createDb(url);
try {
  await seedContent(db);
  console.log("Seeded the Profile and the Draft Projects");
} finally {
  await db.$client.end();
}
