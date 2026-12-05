import { defineConfig } from "vitest/config";

export default defineConfig({
  // Mirrors the "@/*" path in tsconfig.json.
  resolve: { alias: { "@/": new URL("./src/", import.meta.url).pathname } },
  test: {
    projects: [
      {
        test: {
          name: "unit",
          include: ["src/**/*.test.{ts,tsx}"],
          exclude: ["src/**/*.int.test.{ts,tsx}"],
        },
      },
      {
        // The content module tests run against the real Postgres test database
        // (TEST_DATABASE_URL, default: the Docker Compose one), emptied before
        // each test. They share that one database, so files run one at a time.
        test: {
          name: "integration",
          include: ["src/**/*.int.test.{ts,tsx}"],
          globalSetup: ["src/db/test-setup/migrate-test-database.ts"],
          setupFiles: ["src/db/test-setup/reset-between-tests.ts"],
          fileParallelism: false,
        },
      },
    ],
  },
});
