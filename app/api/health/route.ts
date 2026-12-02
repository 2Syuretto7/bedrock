import { connection } from "next/server";
import { aiClient } from "@/lib/ai/client";
import { MODELS } from "@/lib/ai/models";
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

/** Until when the last successful AI probe stands, so a burst of health checks asks once. */
let aiCheckedUntil = 0;

/** The tutor's key works and both its models answer to it. Looking a model up costs nothing. */
async function aiAnswers() {
  if (Date.now() < aiCheckedUntil) return;
  const client = aiClient();
  await Promise.all(Object.values(MODELS).map((model) => client.models.retrieve(model, null, { maxRetries: 0 })));
  aiCheckedUntil = Date.now() + 60_000;
}

export async function GET() {
  // Health must reflect this request, never a build-time prerender.
  await connection();

  const report = await buildHealthReport({
    env: process.env,
    probeDatabase: () => sql()`select 1 as ok`,
    probeSchema: schemaIsCurrent,
    probeHashing: hashingWorks,
    probeAi: aiAnswers,
  });

  return Response.json(report, {
    status: report.ok ? 200 : 503,
    headers: { "Cache-Control": "no-store" },
  });
}
