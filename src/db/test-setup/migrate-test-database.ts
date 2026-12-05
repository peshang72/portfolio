// Vitest global setup for the content module tests: brings the test
// database's schema up to date once per run.
import { drizzle } from "drizzle-orm/node-postgres";
import { migrate } from "drizzle-orm/node-postgres/migrator";
import { testDatabaseUrl } from "../testing";

export default async function migrateTestDatabase() {
  const db = drizzle({ connection: testDatabaseUrl });
  try {
    await migrate(db, { migrationsFolder: "drizzle" });
  } finally {
    await db.$client.end();
  }
}
