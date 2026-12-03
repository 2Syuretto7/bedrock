import "server-only";
import { timingSafeEqual } from "node:crypto";
import { desc } from "drizzle-orm";
import { connection } from "next/server";
import { BANK } from "@/content/bank";
import { lessonSpec } from "@/content/lessons";
import { lessonProgress } from "@/db/schema";
import { aiClient, hasAi } from "@/lib/ai/client";
import { databaseMeter } from "@/lib/ai/usage";
import { db } from "@/lib/db";
import type { AppDb } from "@/lib/learn/store";
import { runNightly } from "@/lib/variants/nightly";

/** Collecting a night's batches and sending the next ones fits well inside this. */
export const maxDuration = 300;

/** Vercel Cron sends the project's CRON_SECRET as a bearer token; nobody else knows it. */
function authorised(request: Request): boolean {
  const secret = (process.env.CRON_SECRET ?? "").trim();
  if (!secret) return false;
  const given = Buffer.from(request.headers.get("authorization") ?? "");
  const wanted = Buffer.from(`Bearer ${secret}`);
  return given.length === wanted.length && timingSafeEqual(given, wanted);
}

/**
 * The nightly variant run, as in Axiom (lib/variants/nightly.ts), at 3 am
 * in India (vercel.json). With ?dry=1 it reports what it would collect and
 * ask for, and sends and writes nothing.
 */
export async function GET(request: Request) {
  await connection();
  if (!authorised(request)) return new Response("Not allowed.", { status: 401 });
  if (!hasAi()) return Response.json({ skipped: "There is no AI key yet." });

  const dryRun = new URL(request.url).searchParams.get("dry") === "1";
  const store = db() as unknown as AppDb;
  const [latest] = await store
    .select({ lessonId: lessonProgress.lessonId })
    .from(lessonProgress)
    .orderBy(desc(lessonProgress.startedAt))
    .limit(1);
  const report = await runNightly(
    {
      client: aiClient(),
      db: store,
      meter: databaseMeter,
      bank: BANK,
      currentTopic: latest ? (lessonSpec(latest.lessonId)?.title ?? null) : null,
    },
    { dryRun },
  );
  return Response.json(report);
}
