#!/usr/bin/env node
/**
 * Runs before every build (npm "prebuild"), on Vercel, in CI and locally.
 *
 * Production builds record the production database's fingerprint, then
 * migrate it. Previews migrate only their own database branch, never
 * production (see db/guard.mjs). Local and CI builds migrate the local
 * database.
 *
 * The script never prints a connection string, host or error detail that
 * could hold one.
 */
import { fileURLToPath } from "node:url";
import { drizzle } from "drizzle-orm/postgres-js";
import { migrate } from "drizzle-orm/postgres-js/migrator";
import postgres from "postgres";
import {
  decideMigration,
  hostFingerprint,
  MARKER_KEY,
  MARKER_TABLE,
} from "../db/guard.mjs";

const databaseUrl = process.env.DATABASE_URL?.trim() || undefined;
const directUrl = process.env.DATABASE_URL_UNPOOLED?.trim() || databaseUrl;
const vercelEnv = process.env.VERCEL_ENV?.trim() || undefined;
const migrationsFolder = fileURLToPath(new URL("../db/migrations", import.meta.url));

function log(message) {
  console.log(`[migrate] ${message}`);
}

/** Reads the recorded production fingerprint, or null if there is none. */
async function readProductionFingerprint(sql) {
  try {
    const rows = await sql`
      select value from ${sql(MARKER_TABLE)} where key = ${MARKER_KEY}
    `;
    return rows[0]?.value ?? null;
  } catch {
    // The table does not exist yet, or the database is unreachable.
    return null;
  }
}

async function recordProductionFingerprint(sql, fingerprint) {
  await sql`
    create table if not exists ${sql(MARKER_TABLE)} (
      key text primary key,
      value text not null,
      updated_at timestamptz not null default now()
    )
  `;
  await sql`
    insert into ${sql(MARKER_TABLE)} (key, value)
    values (${MARKER_KEY}, ${fingerprint})
    on conflict (key) do update
      set value = excluded.value, updated_at = now()
  `;
}

async function main() {
  if (!databaseUrl || !directUrl) {
    log(decideMigration({ vercelEnv, hasDatabase: false }).reason);
    return;
  }

  const sql = postgres(directUrl, {
    max: 1,
    prepare: false,
    connect_timeout: 15,
    onnotice: () => {},
  });

  try {
    const ownFingerprint = hostFingerprint(databaseUrl);
    const productionFingerprint =
      vercelEnv && vercelEnv !== "production"
        ? await readProductionFingerprint(sql)
        : null;
    const decision = decideMigration({
      vercelEnv,
      hasDatabase: true,
      ownFingerprint,
      productionFingerprint,
    });
    log(decision.reason);

    if (decision.recordProduction) {
      await recordProductionFingerprint(sql, ownFingerprint);
      log("Recorded the production database fingerprint.");
    }
    if (decision.migrate) {
      await migrate(drizzle(sql), { migrationsFolder });
      const [{ count }] = await sql`select count(*)::int as count from drizzle.__drizzle_migrations`;
      log(`Database is up to date (${count} migration${count === 1 ? "" : "s"} applied).`);
    }
  } finally {
    await sql.end({ timeout: 5 });
  }
}

main().catch((error) => {
  // Only the error class and code: a message can hold a connection string.
  const code = error && typeof error === "object" && "code" in error ? error.code : "";
  log(`Failed (${error?.name ?? "Error"}${code ? ` ${code}` : ""}).`);
  process.exit(1);
});
