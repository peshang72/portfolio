import { sql } from "drizzle-orm";
import { createDb } from "./client";

/** The test database, migrated once per run and emptied before every test. */
export const testDatabaseUrl =
  process.env.TEST_DATABASE_URL ?? "postgres://postgres:postgres@localhost:5434/portfolio_test";

export const testDb = createDb(testDatabaseUrl);

/** Empties every table in the test database, keeping the schema. */
export async function resetTestDatabase(db: Pick<typeof testDb, "execute"> = testDb) {
  const { rows } = await db.execute<{ tablename: string }>(
    sql`select tablename from pg_tables where schemaname = 'public'`,
  );
  if (rows.length === 0) return;
  const tables = rows.map((r) => `"public"."${r.tablename}"`).join(", ");
  await db.execute(sql.raw(`truncate table ${tables} restart identity cascade`));
}
