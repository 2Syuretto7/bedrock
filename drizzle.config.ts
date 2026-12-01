import { defineConfig } from "drizzle-kit";

/**
 * Generates SQL migrations from db/schema.ts: `npm run db:generate`.
 * Generating needs no database. Builds apply migrations through
 * scripts/migrate.mjs, never through drizzle-kit.
 */
export default defineConfig({
  dialect: "postgresql",
  schema: "./db/schema.ts",
  out: "./db/migrations",
  // Written by scripts/migrate.mjs, outside the schema.
  tablesFilter: ["!bedrock_meta"],
  strict: true,
  verbose: true,
});
