/**
 * The nightly variant run, as in Axiom. A generated question is fresh every
 * time it is served; a written one is not. So each night Claude Sonnet 5.5
 * writes fresh versions of the written questions the coming reviews will
 * need, through the Message Batches API at half price, and a second,
 * independent pass solves each one. A variant whose answer does not match
 * is discarded, and one too close to its template or a sibling is turned
 * away. Code questions are left out: only their tests can check them.
 *
 * Each run, in order:
 * 1. collects every batch that has ended: new variants are checked for
 *    shape and closeness and wait for their independent check; checked ones
 *    are made ready or rejected;
 * 2. sends every variant still waiting to be checked, in one batch;
 * 3. works out which written questions the next three days of reviews will
 *    need, and asks for variants for those short of the pool, in one batch.
 *
 * A dry run writes nothing and sends nothing: it reports what it would do.
 * Bedrock has no spending cap (Arnav's choice), so nothing pauses the run;
 * MAX_PER_NIGHT keeps each night small. Free of Next.js: the client,
 * database and bank are passed in.
 */
import type Anthropic from "@anthropic-ai/sdk";
import { betaZodOutputFormat } from "@anthropic-ai/sdk/helpers/beta/zod";
import type { BetaMessage } from "@anthropic-ai/sdk/resources/beta/messages/messages";
import { and, eq, inArray, isNull } from "drizzle-orm";
import type { z } from "zod";
import { conceptState, variantBatches, variants } from "@/db/schema";
import { itemFingerprint } from "@/engine/learn/fingerprint";
import type { BankItem, BankTemplate } from "@/engine/learn/items";
import { MASTERY, memoryNow } from "@/engine/learn/mastery";
import { seeded } from "@/engine/review/random";
import type { Meter } from "@/lib/ai/call";
import { ROUTES, type Effort } from "@/lib/ai/models";
import { costOfUsage } from "@/lib/ai/pricing";
import type { AppDb } from "@/lib/learn/store";
import {
  aiWritable,
  PROOF_CHECK_INSTRUCTIONS,
  questionBlock,
  SOLVER_INSTRUCTIONS,
  solverFormat,
  templateBlock,
  WRITER_INSTRUCTIONS,
  writerFormat,
} from "./prompts";
import { agrees, toVariant, tooClose } from "./variant";

/** Reviews this far ahead have their questions ready, so a review never waits on the AI. */
export const POOL_DAYS = 3;
/** Ready or waiting variants wanted for each written question due in that time. */
export const PER_TEMPLATE = 2;
/** At most this many variants are asked for in one night. */
export const MAX_PER_NIGHT = 30;

const DAY = 86_400_000;

export type NightlyDeps = {
  client: Anthropic;
  db: AppDb;
  meter: Meter;
  /** The bank: every template, written and generated. */
  bank: BankTemplate[];
  /** The lesson the learner is on, to set new questions in where it fits. */
  currentTopic?: string | null;
  now?: () => Date;
};

export type NightlyReport = {
  dryRun: boolean;
  collected: Array<{ batchId: string; phase: "generate" | "verify"; accepted: number; rejected: number }>;
  stillRunning: number;
  /** Written questions short of variants for the next three days of reviews, and how many each needs. */
  demand: Array<{ templateId: string; want: number }>;
  sent: {
    verify: { batchId: string | null; requests: number };
    generate: { batchId: string | null; requests: number };
  };
};

type BatchRequest = {
  custom_id: string;
  params: {
    model: string;
    max_tokens: number;
    system: string;
    messages: Array<{ role: "user"; content: string }>;
    output_config: { effort: Effort; format: { type: "json_schema"; schema: Record<string, unknown> } };
  };
};

function request(customId: string, system: string, content: string, format: z.ZodType): BatchRequest {
  const route = ROUTES.variants;
  const { schema } = betaZodOutputFormat(format as z.ZodObject);
  return {
    custom_id: customId,
    params: {
      model: route.model,
      max_tokens: route.maxTokens,
      system,
      messages: [{ role: "user", content }],
      output_config: { effort: route.effort, format: { type: "json_schema", schema } },
    },
  };
}

const textOf = (m: BetaMessage) =>
  m.content
    .filter((b) => b.type === "text")
    .map((b) => b.text)
    .join("");

function parseJson(format: z.ZodType, m: BetaMessage): Record<string, unknown> | null {
  if (m.stop_reason !== "end_turn") return null;
  try {
    const r = format.safeParse(JSON.parse(textOf(m)));
    return r.success ? (r.data as Record<string, unknown>) : null;
  } catch {
    return null;
  }
}

/** A written template's question, as it is served. */
const asWritten = (t: BankTemplate): BankItem => t.make(seeded(0));

/** The written questions the AI can vary, by id. */
function writable(bank: BankTemplate[]): Map<string, { template: BankTemplate; item: BankItem }> {
  return new Map(
    bank.flatMap((template) => {
      if (!template.fixed) return [];
      const item = asWritten(template);
      return aiWritable(item) ? [[template.id, { template, item }] as const] : [];
    }),
  );
}

/** Written questions on ideas that come up for review within the pool's window, short of variants. */
export async function demand(
  db: AppDb,
  bank: BankTemplate[],
  now: Date,
): Promise<Array<{ templateId: string; want: number }>> {
  const horizon = new Date(now.getTime() + POOL_DAYS * DAY);
  const states = await db.select().from(conceptState);
  // The same test as a review's, applied at the far end of the window.
  const due = new Set(
    states
      .filter((s) => s.masteredAt && s.lastReviewedAt && s.stability !== null)
      .filter(
        (s) =>
          memoryNow(
            { stability: s.stability!, difficulty: s.difficulty ?? 5, lastReviewedAt: s.lastReviewedAt! },
            horizon,
          ) <= MASTERY.reviewAt,
      )
      .map((s) => s.conceptId),
  );
  const wanted = [...writable(bank).values()]
    .filter(({ template }) => due.has(template.concept))
    .map(({ template }) => template);
  if (wanted.length === 0) return [];

  const [have, out] = await Promise.all([
    db
      .select({ templateId: variants.templateId, templateVersion: variants.templateVersion })
      .from(variants)
      .where(
        and(
          inArray(
            variants.templateId,
            wanted.map((t) => t.id),
          ),
          inArray(variants.status, ["unverified", "ready"]),
        ),
      ),
    db
      .select()
      .from(variantBatches)
      .where(and(eq(variantBatches.status, "in_progress"), eq(variantBatches.phase, "generate"))),
  ]);
  const version = new Map(wanted.map((t) => [t.id, t.version]));
  const count = new Map<string, number>();
  for (const v of have)
    if (version.get(v.templateId) === v.templateVersion) count.set(v.templateId, (count.get(v.templateId) ?? 0) + 1);
  for (const b of out) for (const t of b.templateIds) count.set(t, (count.get(t) ?? 0) + 1);
  return wanted
    .map((t) => ({ templateId: t.id, want: Math.max(0, PER_TEMPLATE - (count.get(t.id) ?? 0)) }))
    .filter((d) => d.want > 0);
}

async function record(meter: Meter, m: BetaMessage) {
  const { usd, tokens } = costOfUsage(m.model, m.usage, true);
  await meter.record({ purpose: "variants", model: m.model, tokens, costUsd: usd, requestId: m.id });
}

/** Reads an ended generate batch: each variant is checked for shape and closeness, then waits for its check. */
async function collectGenerated(deps: NightlyDeps, batch: typeof variantBatches.$inferSelect, now: Date) {
  const { client, db, meter } = deps;
  const byId = writable(deps.bank);
  let accepted = 0;
  let rejected = 0;
  for await (const r of await client.beta.messages.batches.results(batch.id)) {
    if (r.result.type !== "succeeded") {
      rejected++;
      continue;
    }
    const message = r.result.message;
    await record(meter, message);
    // A request's id is its place in the batch, which keeps the template it was written from.
    const templateId = batch.templateIds[Number(r.custom_id.split("-")[1])];
    const found = templateId ? byId.get(templateId) : undefined;
    const format = found ? writerFormat(found.item) : null;
    const out = found && format ? parseJson(format, message) : null;
    const made = found && out ? toVariant(found.item, out) : "It could not be read.";
    if (typeof made === "string" || !found) {
      rejected++;
      continue;
    }
    const siblings = await db
      .select({ item: variants.item })
      .from(variants)
      .where(eq(variants.templateId, found.template.id));
    if (tooClose(made, found.item) || siblings.some((s) => tooClose(made, s.item as BankItem))) {
      rejected++;
      continue;
    }
    const inserted = await db
      .insert(variants)
      .values({
        templateId: found.template.id,
        templateVersion: found.template.version,
        concept: found.template.concept,
        item: made,
        fingerprint: itemFingerprint(made),
        status: "unverified",
        model: message.model,
        batchId: batch.id,
        createdAt: now,
      })
      .onConflictDoNothing()
      .returning({ id: variants.id });
    if (inserted.length) accepted++;
    else rejected++;
  }
  return { accepted, rejected };
}

/** Reads an ended verify batch: a variant whose independent answer matches becomes ready. */
async function collectVerified(deps: NightlyDeps, batchId: string, now: Date) {
  const { client, db, meter } = deps;
  let accepted = 0;
  let rejected = 0;
  for await (const r of await client.beta.messages.batches.results(batchId)) {
    const [v] = await db.select().from(variants).where(eq(variants.id, r.custom_id));
    if (!v || v.status !== "unverified") continue;
    let verdict = { ok: false, why: "The independent check did not finish." };
    if (r.result.type === "succeeded") {
      await record(meter, r.result.message);
      const item = v.item as BankItem;
      const format = solverFormat(item);
      const solved = format ? parseJson(format, r.result.message) : null;
      verdict = solved ? agrees(item, solved) : { ok: false, why: "The independent check could not be read." };
    }
    await db
      .update(variants)
      .set({ status: verdict.ok ? "ready" : "rejected", reason: verdict.why.slice(0, 1000), verifiedAt: now })
      .where(eq(variants.id, v.id));
    if (verdict.ok) accepted++;
    else rejected++;
  }
  return { accepted, rejected };
}

export async function runNightly(deps: NightlyDeps, opts: { dryRun?: boolean } = {}): Promise<NightlyReport> {
  const dryRun = opts.dryRun ?? false;
  const now = (deps.now ?? (() => new Date()))();
  const { client, db } = deps;
  const report: NightlyReport = {
    dryRun,
    collected: [],
    stillRunning: 0,
    demand: [],
    sent: { verify: { batchId: null, requests: 0 }, generate: { batchId: null, requests: 0 } },
  };

  // 1. Collect what has ended.
  const open = await db.select().from(variantBatches).where(eq(variantBatches.status, "in_progress"));
  for (const b of open) {
    if (dryRun) {
      report.stillRunning++;
      continue;
    }
    const remote = await client.beta.messages.batches.retrieve(b.id);
    if (remote.processing_status !== "ended") {
      report.stillRunning++;
      continue;
    }
    const counts =
      b.phase === "generate" ? await collectGenerated(deps, b, now) : await collectVerified(deps, b.id, now);
    await db.update(variantBatches).set({ status: "collected", collectedAt: now }).where(eq(variantBatches.id, b.id));
    report.collected.push({ batchId: b.id, phase: b.phase, ...counts });
  }

  // 2. Check every variant still waiting, independently.
  const waiting = await db
    .select()
    .from(variants)
    .where(and(eq(variants.status, "unverified"), isNull(variants.verifyBatchId)));
  const verifyRequests = waiting.flatMap((v) => {
    const item = v.item as BankItem;
    const format = solverFormat(item);
    if (!format) return [];
    const system = item.question.kind === "written" ? PROOF_CHECK_INSTRUCTIONS : SOLVER_INSTRUCTIONS;
    return [request(v.id, system, questionBlock(item), format)];
  });
  report.sent.verify.requests = verifyRequests.length;
  if (verifyRequests.length && !dryRun) {
    const batch = await client.beta.messages.batches.create({ requests: verifyRequests });
    await db.insert(variantBatches).values({
      id: batch.id,
      phase: "verify",
      status: "in_progress",
      requests: verifyRequests.length,
      templateIds: [...new Set(waiting.map((v) => v.templateId))],
      createdAt: now,
    });
    await db
      .update(variants)
      .set({ verifyBatchId: batch.id })
      .where(
        inArray(
          variants.id,
          verifyRequests.map((r) => r.custom_id),
        ),
      );
    report.sent.verify.batchId = batch.id;
  }

  // 3. Ask for what the next three days of reviews will need.
  report.demand = await demand(db, deps.bank, now);
  const byId = writable(deps.bank);
  const asks = report.demand
    .flatMap((d) => Array.from({ length: d.want }, () => byId.get(d.templateId)!))
    .slice(0, MAX_PER_NIGHT);
  const generateRequests = asks.flatMap(({ template, item }, n) => {
    const format = writerFormat(item);
    if (!format) return [];
    return [request(`g-${n}`, WRITER_INSTRUCTIONS, templateBlock(template, item, deps.currentTopic ?? null), format)];
  });
  report.sent.generate.requests = generateRequests.length;
  if (generateRequests.length && !dryRun) {
    const batch = await client.beta.messages.batches.create({ requests: generateRequests });
    await db.insert(variantBatches).values({
      id: batch.id,
      phase: "generate",
      status: "in_progress",
      requests: generateRequests.length,
      // In request order, so a result's id finds the template it was written from.
      templateIds: asks.map(({ template }) => template.id),
      createdAt: now,
    });
    report.sent.generate.batchId = batch.id;
  }
  return report;
}
