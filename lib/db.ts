import "server-only";
import postgres from "postgres";

/**
 * One Postgres client per server instance.
 *
 * DATABASE_URL is Neon's pooled connection string on Vercel and a local
 * Postgres service in CI. Prepared statements are off because Neon's pooler
 * runs in transaction mode.
 */
let client: postgres.Sql | undefined;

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
