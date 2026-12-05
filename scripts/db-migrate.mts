// Applies pending migrations. Run with `pnpm db:migrate`. Migrations take the
// direct connection when Neon provides one; locally the test database is
// migrated too, so one command prepares both.
import { drizzle } from "drizzle-orm/node-postgres";
import { migrate } from "drizzle-orm/node-postgres/migrator";

const targets = [
  ["DATABASE_URL", process.env.DATABASE_URL_UNPOOLED ?? process.env.DATABASE_URL],
  ["TEST_DATABASE_URL", process.env.TEST_DATABASE_URL],
] as const;

if (!targets[0][1]) {
  console.error("DATABASE_URL is not set. Copy .env.example to .env for local development.");
  process.exit(1);
}

for (const [name, url] of targets) {
  if (!url) continue;
  const db = drizzle({ connection: url });
  try {
    await migrate(db, { migrationsFolder: "drizzle" });
    console.log(`Migrated ${name}`);
  } finally {
    await db.$client.end();
  }
}
