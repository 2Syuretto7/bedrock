import "server-only";
import { drizzle, type PostgresJsDatabase } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as schema from "@/db/schema";

/**
 * One Postgres client per server instance.
 *
 * DATABASE_URL is Neon's pooled connection string on Vercel (a branch of
 * its own on previews) and a local Postgres service in CI. Prepared
 * statements are off because Neon's pooler runs in transaction mode.
 */
let client: postgres.Sql | undefined;
let database: PostgresJsDatabase<typeof schema> | undefined;

export function sql(): postgres.Sql {
  const url = process.env.DATABASE_URL;
  if (!url) {
    throw new Error("DATABASE_URL is not set");
  }
  client ??= postgres(url, {
    prepare: false,
    max: 5,
    connect_timeout: 5,
    idle_timeout: 20,
  });
  return client;
}

/** The typed query builder over the same client. */
export function db(): PostgresJsDatabase<typeof schema> {
  database ??= drizzle(sql(), { schema });
  return database;
}
