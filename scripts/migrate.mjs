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
import { readMigrationFiles } from "drizzle-orm/migrator";
import { migrate } from "drizzle-orm/postgres-js/migrator";
import postgres from "postgres";
import { planCatchUp } from "../db/catch-up.mjs";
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

/**
 * A database branch that outlives its migrations' numbering catches up
 * before Drizzle runs (see db/catch-up.mjs). Never called on production.
 */
async function catchUp(sql) {
  const [{ tracked }] = await sql`
    select to_regclass('drizzle.__drizzle_migrations') is not null as tracked
  `;
  if (!tracked) return;
  const migrations = readMigrationFiles({ migrationsFolder });
  const rows = await sql`select id, hash, created_at from drizzle.__drizzle_migrations`;
  const plan = planCatchUp(
    migrations.map((migration) => ({ hash: migration.hash, when: migration.folderMillis })),
    rows.map((row) => ({ id: Number(row.id), hash: row.hash, createdAt: Number(row.created_at) })),
  );
  if (plan.redate.length === 0 && plan.apply.length === 0) return;
  await sql.begin(async (tx) => {
    for (const { id, to } of plan.redate) {
      await tx`update drizzle.__drizzle_migrations set created_at = ${to} where id = ${id}`;
    }
    for (const index of plan.apply) {
      const migration = migrations[index];
      for (const statement of migration.sql) await tx.unsafe(statement);
      await tx`
        insert into drizzle.__drizzle_migrations (hash, created_at)
        values (${migration.hash}, ${migration.folderMillis})
      `;
    }
  });
  log(
    `Caught up with main: re-dated ${plan.redate.length} and applied ${plan.apply.length} migration${plan.apply.length === 1 ? "" : "s"} recorded out of order.`,
  );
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
      if (vercelEnv !== "production") await catchUp(sql);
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
