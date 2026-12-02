import "server-only";
/**
 * The spend record, as in Axiom: every AI call's tokens and cost, kept in
 * ai_usage, and the month's total read back for Settings. Unlike Axiom, the
 * tutor has no cap: Arnav asked for it to be removed, so nothing here ever
 * stops a call.
 */
import { desc, gte, sql, sum } from "drizzle-orm";
import { aiUsage } from "@/db/schema";
import { db } from "@/lib/db";
import type { Meter } from "./call";
import type { Purpose } from "./models";

/** The first moment of the month a moment falls in, in UTC, as Anthropic bills. */
export const startOfMonth = (now: Date) => new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1));

export async function spentThisMonth(now = new Date()): Promise<number> {
  const [row] = await db()
    .select({ usd: sum(aiUsage.costUsd) })
    .from(aiUsage)
    .where(gte(aiUsage.createdAt, startOfMonth(now)));
  return Number(row?.usd ?? 0);
}

export async function spendByPurpose(now = new Date()) {
  const rows = await db()
    .select({ purpose: aiUsage.purpose, usd: sum(aiUsage.costUsd), calls: sql<number>`count(*)::int` })
    .from(aiUsage)
    .where(gte(aiUsage.createdAt, startOfMonth(now)))
    .groupBy(aiUsage.purpose)
    .orderBy(desc(sum(aiUsage.costUsd)));
  return rows.map((r) => ({ purpose: r.purpose as Purpose, usd: Number(r.usd ?? 0), calls: Number(r.calls) }));
}

/** Where every call's cost is kept, whatever the outcome. */
export const databaseMeter: Meter = {
  record: async (row) => {
    await db()
      .insert(aiUsage)
      .values({
        purpose: row.purpose,
        model: row.model,
        inputTokens: row.tokens.input,
        outputTokens: row.tokens.output,
        cacheReadTokens: row.tokens.cacheRead,
        cacheWriteTokens: row.tokens.cacheWrite5m + row.tokens.cacheWrite1h,
        costUsd: row.costUsd.toFixed(6),
        requestId: row.requestId,
      });
  },
};
