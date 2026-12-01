import { connection } from "next/server";
import { sql } from "@/lib/db";
import { buildHealthReport } from "@/lib/health";

export async function GET() {
  // Health must reflect this request, never a build-time prerender.
  await connection();

  const report = await buildHealthReport({
    env: process.env,
    probeDatabase: () => sql()`select 1 as ok`,
  });

  return Response.json(report, {
    status: report.ok ? 200 : 503,
    headers: { "Cache-Control": "no-store" },
  });
}
