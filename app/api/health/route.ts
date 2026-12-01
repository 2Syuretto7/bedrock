import { connection } from "next/server";
import { hashingWorks } from "@/lib/auth/crypto";
import { sql } from "@/lib/db";
import { buildHealthReport } from "@/lib/health";
import { LATEST_MIGRATION_AT } from "@/lib/migrations";

async function schemaIsCurrent() {
  const [row] = await sql()<{ latest: string | null }[]>`
    select max(created_at)::text as latest from drizzle.__drizzle_migrations
  `;
  if (Number(row?.latest ?? 0) < LATEST_MIGRATION_AT) {
    throw new Error("schema behind");
  }
}

export async function GET() {
  // Health must reflect this request, never a build-time prerender.
  await connection();

  const report = await buildHealthReport({
    env: process.env,
    probeDatabase: () => sql()`select 1 as ok`,
    probeSchema: schemaIsCurrent,
    probeHashing: hashingWorks,
  });

  return Response.json(report, {
    status: report.ok ? 200 : 503,
    headers: { "Cache-Control": "no-store" },
  });
}
