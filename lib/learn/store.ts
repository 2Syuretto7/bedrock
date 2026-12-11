/**
 * The database side of learning, as in Axiom: progress on each idea,
 * practice sets, answers and the Learn decisions. It takes the database as
 * an argument and is free of Next.js, so it is tested against PGlite.
 *
 * Only the first answer to a quick question or a proof moves the ability
 * estimate: a learner who answers again after seeing what was wrong is no
 * longer telling us what they knew. A code question is written and run
 * until its tests pass, so it counts once, when it is solved or its
 * solution shown. A proof is graded before it reaches this file, which
 * keeps the grading with the answer, and its one appeal.
 *
 * A lesson completes only once every question in it is right: a fresh
 * question takes the place of one whose solution was shown, and moves
 * nothing, since the learner has just seen how it goes.
 */
import { and, asc, count, desc, eq, inArray, isNotNull, isNull, lt, lte, or, sql } from "drizzle-orm";
import type { PgDatabase, PgQueryResultHKT } from "drizzle-orm/pg-core";
import {
  capstoneSubmissions,
  conceptState,
  itemAttempts,
  itemInstances,
  learnDecisions,
  lessonProgress,
  practiceSets,
  problemReports,
  users,
  variants,
  type UserSettings,
} from "@/db/schema";
import type * as schema from "@/db/schema";
import { checkAnswer, checkFitch, type Answer, type CheckResult } from "@/engine/assess/answers";
import type { Decision, LearnerSnapshot, Learnt, LessonState } from "@/engine/learn/engine";
import {
  isCode,
  isFitch,
  isLong,
  isQuick,
  isTimed,
  isWritten,
  targetSeconds,
  type BankItem,
  type BankTemplate,
  type Mode,
  type QuickItem,
} from "@/engine/learn/items";
import { isStoredGrading, type Grade, type StoredGrading } from "@/lib/assess/grade";
import { CAPSTONES } from "@/content/capstones";
import { standingsOf } from "@/lib/capstone/state";
import {
  applyAttempt,
  applyCorrection,
  applyReview,
  creditedScore,
  dueAt,
  firstMemory,
  freshProgress,
  withdrawAttempt,
  type ConceptProgress,
  type TypicalDifficulty,
} from "@/engine/learn/mastery";
import { cleanPractice, isRightFirstTime, type RecallAnswer } from "@/engine/learn/ladder";
import { chooseReviewItems, memoryDue, recallLanes, recallRound, reviewMode } from "@/engine/learn/review";
import { chooseItems, type SetPurpose } from "@/engine/learn/select";
import { DEFAULT_TIME_ZONE, isTimeZone } from "@/engine/learn/time";
import { itemFingerprint } from "@/engine/learn/fingerprint";
import { asChoiceFor } from "@/engine/learn/choices";
import { seeded } from "@/engine/review/random";

export type AppDb = PgDatabase<PgQueryResultHKT, typeof schema>;
type Tx = Parameters<Parameters<AppDb["transaction"]>[0]>[0];

/** Longest time an answer is credited with: beyond this the learner had stepped away. */
const MAX_DURATION_MS = 30 * 60 * 1000;
/** Seeds tried for a question not served before. */
const SEED_TRIES = 200;

export class NotFound extends Error {}
export class NotAllowed extends Error {}
/** A timed question asked about before Start was pressed: it is still covered. */
export class NotStarted extends Error {}

// ---------------------------------------------------------------------------
// Progress

type ConceptRow = typeof conceptState.$inferSelect;

function toProgress(row: ConceptRow): ConceptProgress {
  return {
    fluencyTheta: row.fluencyTheta,
    reasoningTheta: row.reasoningTheta,
    fluencyAttempts: row.fluencyAttempts,
    reasoningAttempts: row.reasoningAttempts,
    recentHints: row.recentHints,
    memory:
      row.stability !== null && row.difficulty !== null && row.lastReviewedAt
        ? { stability: row.stability, difficulty: row.difficulty, lastReviewedAt: row.lastReviewedAt }
        : null,
    masteredAt: row.masteredAt,
  };
}

function fromProgress(p: ConceptProgress, now: Date) {
  return {
    fluencyTheta: p.fluencyTheta,
    reasoningTheta: p.reasoningTheta,
    fluencyAttempts: p.fluencyAttempts,
    reasoningAttempts: p.reasoningAttempts,
    recentHints: p.recentHints,
    stability: p.memory?.stability ?? null,
    difficulty: p.memory?.difficulty ?? null,
    lastReviewedAt: p.memory?.lastReviewedAt ?? null,
    dueAt: p.memory ? dueAt(p.memory) : null,
    masteredAt: p.masteredAt,
    updatedAt: now,
  };
}

export async function loadProgress(db: AppDb): Promise<Map<string, ConceptProgress>> {
  const rows = await db.select().from(conceptState);
  return new Map(rows.map((r) => [r.conceptId, toProgress(r)]));
}

async function saveProgress(db: AppDb | Tx, conceptId: string, p: ConceptProgress, now: Date) {
  const values = fromProgress(p, now);
  await db
    .insert(conceptState)
    .values({ conceptId, ...values })
    .onConflictDoUpdate({ target: conceptState.conceptId, set: values });
}

async function lockProgress(tx: Tx, conceptId: string): Promise<ConceptRow | undefined> {
  const [row] = await tx.select().from(conceptState).where(eq(conceptState.conceptId, conceptId)).for("update");
  return row;
}

export async function learnerSettings(db: AppDb): Promise<UserSettings> {
  const [row] = await db.select({ settings: users.settings }).from(users).where(eq(users.id, 1));
  return row?.settings ?? {};
}

/** Remembers the browser's time zone, so that "today" starts at the learner's midnight. */
export async function saveTimeZone(db: AppDb, timeZone: unknown) {
  if (!isTimeZone(timeZone)) return;
  await db
    .update(users)
    .set({ settings: sql`${users.settings} || ${JSON.stringify({ timeZone })}::jsonb` })
    .where(and(eq(users.id, 1), sql`${users.settings}->>'timeZone' is distinct from ${timeZone}`));
}

/**
 * What has been learnt in lessons: the ideas a lesson's own questions asked
 * about, in a set that was finished, and those past Practice; and the
 * lessons with a finished set of their own. A finished lesson that teaches
 * an idea outside these has gained it since, and opens again for it alone
 * (engine/learn/engine.ts `newIdeasIn`).
 */
export async function loadLearnt(db: AppDb, progress?: Map<string, ConceptProgress>): Promise<Learnt> {
  const [sets, known] = await Promise.all([
    db
      .select({ lessonId: practiceSets.lessonId, conceptIds: practiceSets.conceptIds })
      .from(practiceSets)
      .where(and(eq(practiceSets.context, "lesson"), isNotNull(practiceSets.completedAt))),
    progress ? Promise.resolve(progress) : loadProgress(db),
  ]);
  const ideas = new Set(sets.flatMap((r) => r.conceptIds));
  for (const [id, p] of known) if (p.masteredAt) ideas.add(id);
  return { ideas, lessons: new Set(sets.map((r) => r.lessonId)) };
}

export async function loadSnapshot(db: AppDb, now = new Date()): Promise<LearnerSnapshot> {
  const progress = await loadProgress(db);
  const [lessonRows, open, ownSets, capstoneRows, learnt] = await Promise.all([
    db.select().from(lessonProgress),
    // A lesson's own sets left open: one on an unfinished lesson, or one on the ideas a finished
    // lesson has gained since. One left open on a finished lesson with nothing new, by Practise
    // again or with a question still to finish, is the learner's to return to if they wish.
    db
      .select({ set: practiceSets, status: lessonProgress.status })
      .from(practiceSets)
      .innerJoin(lessonProgress, eq(lessonProgress.lessonId, practiceSets.lessonId))
      .where(and(isNull(practiceSets.completedAt), eq(practiceSets.context, "lesson")))
      .orderBy(desc(practiceSets.createdAt), desc(practiceSets.id)),
    // When each lesson's own questions last finished: a finished lesson that gained ideas learns them later.
    db
      .select({
        lessonId: practiceSets.lessonId,
        at: sql<Date>`max(${practiceSets.completedAt})`.mapWith(practiceSets.completedAt),
      })
      .from(practiceSets)
      .where(and(eq(practiceSets.context, "lesson"), isNotNull(practiceSets.completedAt)))
      .groupBy(practiceSets.lessonId),
    db.select().from(capstoneSubmissions),
    loadLearnt(db, progress),
  ]);

  const lastOwn = new Map(ownSets.map((r) => [r.lessonId, r.at]));
  const lessons = new Map<string, LessonState>(
    lessonRows.map((r) => {
      const own = lastOwn.get(r.lessonId);
      const completedAt = r.status === "completed" && r.completedAt && own && own > r.completedAt ? own : r.completedAt;
      return [r.lessonId, { status: r.status, startedAt: r.startedAt, completedAt }];
    }),
  );
  const openRow = open.find((r) => r.status === "started" || r.set.conceptIds.some((c) => !learnt.ideas.has(c)))?.set;
  return {
    now,
    progress,
    lessons,
    openSet: openRow
      ? { id: String(openRow.id), context: openRow.context, lessonId: openRow.lessonId, conceptIds: openRow.conceptIds }
      : null,
    capstones: standingsOf(capstoneRows, now, CAPSTONES),
    learnt,
  };
}

// ---------------------------------------------------------------------------
// Decisions and lessons

export async function recordDecision(db: AppDb, d: Decision, now = new Date()) {
  const lessonId = "lessonId" in d ? d.lessonId : null;
  await db.insert(learnDecisions).values({
    action: d.action,
    lessonId,
    previousLessonId: d.action === "lesson" ? d.previousLessonId : null,
    reason: d.reason,
    scores:
      d.action === "lesson"
        ? { step: d.step, steps: d.steps }
        : d.action === "milestone"
          ? { capstoneId: d.capstoneId, resume: d.resume }
          : null,
    decidedAt: now,
  });
}

export async function startLesson(db: AppDb, lessonId: string, now = new Date()) {
  await db.insert(lessonProgress).values({ lessonId, status: "started", startedAt: now }).onConflictDoNothing();
}

async function lessonStatusIn(tx: Tx, lessonId: string): Promise<"started" | "completed" | null> {
  const [row] = await tx
    .select({ status: lessonProgress.status })
    .from(lessonProgress)
    .where(eq(lessonProgress.lessonId, lessonId));
  return row?.status ?? null;
}

export async function lessonStatus(db: AppDb, lessonId: string): Promise<"started" | "completed" | null> {
  const [row] = await db
    .select({ status: lessonProgress.status })
    .from(lessonProgress)
    .where(eq(lessonProgress.lessonId, lessonId));
  return row?.status ?? null;
}

/** Every lesson begun, with its state. */
export async function lessonStates(db: AppDb): Promise<Map<string, "started" | "completed">> {
  const rows = await db
    .select({ lessonId: lessonProgress.lessonId, status: lessonProgress.status })
    .from(lessonProgress);
  return new Map(rows.map((r) => [r.lessonId, r.status]));
}

// ---------------------------------------------------------------------------
// Practice sets

export type SetRequest = {
  context: "lesson" | "review";
  purpose: SetPurpose;
  lessonId: string;
  conceptIds: string[];
  /**
   * The set opens with five spaced review questions on earlier ideas
   * (engine/learn/review.ts): every idea but these, the lesson's own.
   */
  reviewsBesides?: string[];
};

/** The open set on a lesson's page, if there is one. */
export async function openSet(db: AppDb, lessonId: string) {
  const [row] = await db
    .select()
    .from(practiceSets)
    .where(and(eq(practiceSets.lessonId, lessonId), isNull(practiceSets.completedAt)))
    .orderBy(desc(practiceSets.createdAt))
    .limit(1);
  return row ?? null;
}

const slowTemplates = new Map<string, boolean>();
/** Whether a template's questions are long answers, a program or a proof of any kind, which a spaced review never asks for. */
function asksLong(t: BankTemplate): boolean {
  let long = slowTemplates.get(t.id);
  if (long === undefined) {
    long = isLong(t.make(seeded(0)));
    slowTemplates.set(t.id, long);
  }
  return long;
}

type Served = {
  template: BankTemplate;
  item: BankItem;
  seed: number | null;
  fingerprint: string;
  /** The checked AI-written variant served in place of the written question, if one was. */
  variantId: string | null;
};

/** A checked AI-written variant of a written question, ready to serve (lib/variants/nightly.ts). */
export type PoolVariant = { id: string; templateId: string; item: BankItem; fingerprint: string };

/**
 * The question a template serves now, as in Axiom: always one the learner
 * has not met, where there is one. A generated one is made from a fresh
 * seed, trying seeds until it is a question never served before. A written
 * one is served as written the first time, and after that as a checked
 * AI-written variant from the pool, while one is left. Only when none of
 * these is new does a question repeat.
 */
export function serve(
  template: BankTemplate,
  seen: Set<string>,
  random: () => number,
  pool: PoolVariant[] = [],
): Served {
  return asServed(template, chosen(template, seen, random, pool));
}

/**
 * System 1 is a choice of four or a short typed answer, System 2 a long
 * answer (engine/learn/items.ts). A fluency question, written and checked as
 * a typed answer, is served as its answer among three wrong ones
 * (engine/learn/choices.ts); a reasoning one stays typed. Its fingerprint
 * stays the typed question's, and the same question always shows the same
 * options in the same order.
 */
function asServed(template: BankTemplate, served: Served): Served {
  if (template.mode !== "fluency") return served;
  return { ...served, item: asChoiceFor(served.item, served.fingerprint) };
}

function chosen(template: BankTemplate, seen: Set<string>, random: () => number, pool: PoolVariant[]): Served {
  if (template.fixed) {
    const item = template.make(seeded(0));
    const written = { template, item, seed: null, fingerprint: itemFingerprint(item), variantId: null };
    if (!seen.has(written.fingerprint)) return written;
    const fresh = pool.find((v) => v.templateId === template.id && !seen.has(v.fingerprint));
    return fresh
      ? { template, item: fresh.item, seed: null, fingerprint: fresh.fingerprint, variantId: fresh.id }
      : written;
  }
  let first: Served | null = null;
  // Each try moves on by a prime, so even a source that repeats itself reaches new seeds.
  const start = Math.floor(random() * 2 ** 31);
  for (let i = 0; i < SEED_TRIES; i++) {
    const seed = (start + i * 7919) % 2 ** 31;
    const item = template.make(seeded(seed));
    const print = itemFingerprint(item);
    const made = { template, item, seed, fingerprint: print, variantId: null };
    if (!seen.has(print)) return made;
    first ??= made;
  }
  return first!;
}

/**
 * The target a question is served with: every System 1 question, a choice or
 * a short answer, is timed against its own; a proof or a program has none.
 */
function servedSeconds(template: BankTemplate, item: BankItem): number | null {
  return isQuick(item) ? targetSeconds(template.seconds) : null;
}

/** The checked AI-written variants ready to serve, of templates as they stand now. */
async function loadPool(db: AppDb | Tx, itemsByConcept: Map<string, BankTemplate[]>): Promise<PoolVariant[]> {
  const rows = await db
    .select({
      id: variants.id,
      templateId: variants.templateId,
      templateVersion: variants.templateVersion,
      item: variants.item,
      fingerprint: variants.fingerprint,
    })
    .from(variants)
    .where(eq(variants.status, "ready"))
    .orderBy(asc(variants.createdAt));
  const versions = new Map([...itemsByConcept.values()].flat().map((t) => [t.id, t.version]));
  return rows
    .filter((v) => versions.get(v.templateId) === v.templateVersion)
    .map((v) => ({ id: v.id, templateId: v.templateId, item: v.item as BankItem, fingerprint: v.fingerprint }));
}

/**
 * Starts a practice set and serves its questions. Returns null when there
 * is nothing to practise. An open set on the same lesson is closed first,
 * so a lesson's page holds one set at a time, as in Axiom. Unlike Axiom, a
 * set left open on another lesson stays open, and Learn comes back to it.
 */
export async function createPracticeSet(
  db: AppDb,
  request: SetRequest,
  deps: {
    itemsByConcept: Map<string, BankTemplate[]>;
    typical: Map<string, TypicalDifficulty>;
    random?: () => number;
  },
  now = new Date(),
): Promise<string | null> {
  const random = deps.random ?? Math.random;
  const [served, progress, seenRows, pool, recall, settings] = await Promise.all([
    db
      .select({ templateId: itemInstances.templateId, n: count() })
      .from(itemInstances)
      .groupBy(itemInstances.templateId),
    loadProgress(db),
    db.select({ fingerprint: itemInstances.fingerprint }).from(itemInstances),
    loadPool(db, deps.itemsByConcept),
    request.reviewsBesides ? loadRecallAnswers(db) : Promise.resolve(new Map<string, RecallAnswer[]>()),
    request.reviewsBesides ? learnerSettings(db) : Promise.resolve(null),
  ]);
  const pooled = new Set(pool.map((v) => v.templateId));
  const servedCounts = new Map(served.map((s) => [s.templateId, s.n]));
  const practice = chooseItems({
    purpose: request.purpose,
    conceptIds: request.conceptIds,
    itemsByConcept: deps.itemsByConcept,
    served: servedCounts,
    progress,
    typical: deps.typical,
    random,
  });
  if (practice.length === 0) return null;
  // The recall questions come first, and are always fresh: questions made afresh in code,
  // or written ones with a checked variant waiting in the pool. Always System 1: a choice,
  // or a short answer for an idea whose reasoning lags, never a proof or a program.
  const reviews = request.reviewsBesides
    ? (() => {
        const recallable = new Map(
          [...deps.itemsByConcept].map(([c, ts]) => [
            c,
            ts.filter((t) => (!t.fixed || pooled.has(t.id)) && (t.mode === "fluency" || (!t.proof && !asksLong(t)))),
          ]),
        );
        // Two queues, the due and the weakest (engine/learn/review.ts), of ideas that have a fresh question to ask.
        const lanes = recallLanes({
          progress,
          recall,
          timeZone: settings?.timeZone ?? DEFAULT_TIME_ZONE,
          lessonConcepts: request.reviewsBesides!,
          typical: deps.typical,
          now,
        });
        const asks = (c: string) => (recallable.get(c)?.length ?? 0) > 0;
        return chooseReviewItems({
          order: recallRound({ due: lanes.due.filter(asks), weak: lanes.weak.filter(asks) }),
          itemsByConcept: recallable,
          served: servedCounts,
          prefer: (c) => reviewMode(progress.get(c), deps.typical.get(c)),
          random,
        });
      })()
    : [];

  const seen = new Set(seenRows.map((r) => r.fingerprint));
  const chosen = [...reviews.map((t) => ({ t, review: true })), ...practice.map((t) => ({ t, review: false }))].map(
    ({ t, review }) => {
      const s = serve(t, seen, random, pool);
      seen.add(s.fingerprint);
      return { ...s, review };
    },
  );
  const used = chosen.flatMap((c) => (c.variantId ? [c.variantId] : []));

  return db.transaction(async (tx) => {
    await tx
      .update(practiceSets)
      .set({ completedAt: now })
      .where(and(eq(practiceSets.lessonId, request.lessonId), isNull(practiceSets.completedAt)));
    const [set] = await tx
      .insert(practiceSets)
      .values({
        context: request.context,
        purpose: request.purpose === "recall" ? "deepen" : request.purpose,
        lessonId: request.lessonId,
        conceptIds: request.conceptIds,
        createdAt: now,
      })
      .returning({ id: practiceSets.id });
    await tx.insert(itemInstances).values(
      chosen.map((c, position) => ({
        setId: set.id,
        position,
        templateId: c.template.id,
        templateVersion: c.template.version,
        seed: c.seed,
        variantId: c.variantId,
        concept: c.template.concept,
        mode: c.template.mode,
        difficulty: c.template.difficulty,
        seconds: servedSeconds(c.template, c.item),
        slot: c.review ? null : c.template.slot,
        kind: c.item.question.kind,
        fingerprint: c.fingerprint,
        item: c.item,
        createdAt: now,
      })),
    );
    // A variant is served once.
    if (used.length)
      await tx.update(variants).set({ status: "served", servedAt: now }).where(inArray(variants.id, used));
    return String(set.id);
  });
}

export type SetItemState = {
  instanceId: string;
  templateId: string;
  position: number;
  concept: string;
  mode: Mode;
  seconds: number | null;
  /** The slot it follows in the lesson; null for a spaced review question. */
  slot: string | null;
  item: BankItem;
  hintsShown: number;
  attempts: number;
  /** The credited score of the first answer, once there is one. */
  firstScore: number | null;
  /** Whether the first answer was right, once there is one: a proof is right at less than full marks. */
  firstCorrect: boolean | null;
  /** The latest answer, as sent, so a finished question can show it again. */
  lastAnswer: unknown;
  /** A proof's latest grading, so the page can show it again. */
  lastGrading: StoredGrading | null;
  /** A proof has had its one fresh grading. */
  appealed: boolean;
  solved: boolean;
  revealed: boolean;
  voided: boolean;
  /** The question whose solution was shown, whose place this fresh one takes, in a lesson's own set. */
  replaces: string | null;
  /** A timed question: when Start was pressed, or null while it is covered. */
  startedAt: Date | null;
  /** How long the first answer took, as recorded: from Start, on the server, for a timed question. */
  firstDurationMs: number | null;
};

export type SetState = {
  id: string;
  context: "lesson" | "review";
  purpose: "lesson" | "mastery" | "deepen";
  lessonId: string;
  conceptIds: string[];
  createdAt: Date;
  completedAt: Date | null;
  items: SetItemState[];
};

/**
 * The practice set on a lesson's page: the open one, or else the one that
 * ended last (a lesson opened again by settleLessons ends after practice
 * begun on it later), if there is one.
 */
export async function latestLessonSetId(db: AppDb, lessonId: string): Promise<string | null> {
  const [row] = await db
    .select({ id: practiceSets.id })
    .from(practiceSets)
    .where(eq(practiceSets.lessonId, lessonId))
    .orderBy(sql`${practiceSets.completedAt} desc nulls first`, desc(practiceSets.createdAt), desc(practiceSets.id))
    .limit(1);
  return row ? String(row.id) : null;
}

const asId = (id: string | number): number | null => {
  const n = typeof id === "number" ? id : /^\d{1,15}$/.test(id) ? Number(id) : NaN;
  return Number.isSafeInteger(n) && n > 0 ? n : null;
};

/** The lesson a practice set belongs to, or null for no such set. */
export async function setLesson(db: AppDb, setId: string): Promise<string | null> {
  const id = asId(setId);
  if (id === null) return null;
  const [set] = await db.select({ lessonId: practiceSets.lessonId }).from(practiceSets).where(eq(practiceSets.id, id));
  return set?.lessonId ?? null;
}

export async function readSet(db: AppDb, setId: string): Promise<SetState | null> {
  const id = asId(setId);
  if (id === null) return null;
  const [set] = await db.select().from(practiceSets).where(eq(practiceSets.id, id));
  if (!set) return null;
  const instances = await db
    .select()
    .from(itemInstances)
    .where(eq(itemInstances.setId, id))
    .orderBy(asc(itemInstances.position));
  const attempts = instances.length
    ? await db
        .select({
          instanceId: itemAttempts.instanceId,
          score: itemAttempts.score,
          answer: itemAttempts.answer,
          correct: itemAttempts.correct,
          feedback: itemAttempts.feedback,
          durationMs: itemAttempts.durationMs,
        })
        .from(itemAttempts)
        .where(
          inArray(
            itemAttempts.instanceId,
            instances.map((i) => i.id),
          ),
        )
        .orderBy(asc(itemAttempts.submittedAt), asc(itemAttempts.id))
    : [];
  return {
    id: String(set.id),
    context: set.context,
    purpose: set.purpose,
    lessonId: set.lessonId,
    conceptIds: set.conceptIds,
    createdAt: set.createdAt,
    completedAt: set.completedAt,
    items: instances.map((i) => {
      const mine = attempts.filter((a) => a.instanceId === i.id);
      const item = i.item as BankItem;
      return {
        instanceId: String(i.id),
        templateId: i.templateId,
        position: i.position,
        concept: i.concept,
        mode: i.mode,
        seconds: i.seconds,
        slot: i.slot,
        item,
        hintsShown: i.hintsShown,
        attempts: mine.length,
        firstScore: isCode(item) ? null : (mine[0]?.score ?? null),
        firstCorrect: isCode(item) ? null : (mine[0]?.correct ?? null),
        lastAnswer: mine.at(-1)?.answer ?? null,
        lastGrading: isStoredGrading(mine.at(-1)?.feedback) ? (mine.at(-1)!.feedback as StoredGrading) : null,
        appealed: mine.some((a) => isStoredGrading(a.feedback) && a.feedback.appeal !== undefined),
        solved: i.solvedAt !== null,
        revealed: i.revealedAt !== null,
        voided: i.voidedAt !== null,
        replaces: i.replaces === null ? null : String(i.replaces),
        startedAt: i.startedAt,
        firstDurationMs: isCode(item) ? null : (mine[0]?.durationMs ?? null),
      };
    }),
  };
}

type InstanceRow = typeof itemInstances.$inferSelect;

/** Solved, shown, or set aside as faulty: nothing more to do on it. */
const isFinished = (i: { solvedAt: Date | null; revealedAt: Date | null; voidedAt: Date | null }) =>
  i.solvedAt !== null || i.revealedAt !== null || i.voidedAt !== null;

/**
 * Still covered: a timed question whose Start has not been pressed. One
 * answered before questions had a Start button is not, since it was seen.
 */
export const isCovered = (
  i: { mode: Mode; seconds: number | null; item: unknown; startedAt: Date | null },
  attempts: number,
) => isTimed({ mode: i.mode, seconds: i.seconds, item: i.item as BankItem }) && i.startedAt === null && attempts === 0;

/** Timed, as it was served (engine/learn/items.ts). */
const timedRow = (i: { mode: Mode; seconds: number | null; item: unknown }) =>
  isTimed({ mode: i.mode, seconds: i.seconds, item: i.item as BankItem });

/** Refuses anything but Start on a covered question: its hints, solution and report would uncover it. */
async function requireStarted(tx: Tx, instance: InstanceRow) {
  if (!timedRow(instance) || instance.startedAt !== null) return;
  const [{ n }] = await tx.select({ n: count() }).from(itemAttempts).where(eq(itemAttempts.instanceId, instance.id));
  if (isCovered(instance, n)) throw new NotStarted("Press Start first");
}

/**
 * Start, on a timed question: uncovers it and starts its clock, once.
 * Pressing it again, as after a reload, keeps the first press, so leaving
 * the page never stops the clock or starts it afresh.
 */
export async function startItem(
  db: AppDb,
  instanceId: string,
  now = new Date(),
): Promise<{ startedAt: Date; item: BankItem; seconds: number }> {
  return db.transaction(async (tx) => {
    const instance = await lockOpenItem(tx, instanceId);
    const item = instance.item as BankItem;
    if (!timedRow(instance)) throw new NotAllowed("Only a quick question is timed");
    if (isFinished(instance)) throw new NotAllowed("This question is finished");
    const seconds = targetSeconds(instance.seconds);
    if (instance.startedAt) return { startedAt: instance.startedAt, item, seconds };
    await tx.update(itemInstances).set({ startedAt: now }).where(eq(itemInstances.id, instance.id));
    return { startedAt: now, item, seconds };
  });
}

/** Locks a question of an open set, or refuses. */
async function lockOpenItem(tx: Tx, instanceId: string): Promise<InstanceRow> {
  const id = asId(instanceId);
  if (id === null) throw new NotFound("No such question");
  const [row] = await tx
    .select({ instance: itemInstances, setCompletedAt: practiceSets.completedAt })
    .from(itemInstances)
    .innerJoin(practiceSets, eq(itemInstances.setId, practiceSets.id))
    .where(eq(itemInstances.id, id))
    .for("update", { of: itemInstances });
  if (!row) throw new NotFound("No such question");
  if (row.setCompletedAt) throw new NotAllowed("This practice set is finished");
  return row.instance;
}

/**
 * How the page names each question of a set, given in the order the page
 * shows them: "Review 2 of 3" or "Question 5 of 18", counting the questions
 * first served, and "Question 5 again" for a fresh question that takes the
 * place of one whose solution was shown.
 */
export function questionLabels(
  items: { id: string; slot: string | null; replaces: string | null }[],
): Map<string, string> {
  const byId = new Map(items.map((i) => [i.id, i]));
  const rootOf = (id: string) => {
    let at = byId.get(id)!;
    for (let steps = 0; at.replaces !== null && byId.has(at.replaces) && steps < items.length; steps++)
      at = byId.get(at.replaces)!;
    return at.id;
  };
  const labels = new Map<string, string>();
  for (const review of [true, false]) {
    const word = review ? "Review" : "Question";
    const group = items.filter((i) => (i.slot === null) === review);
    const firsts = group.filter((i) => rootOf(i.id) === i.id).map((i) => i.id);
    for (const i of group) {
      const n = firsts.indexOf(rootOf(i.id)) + 1;
      labels.set(i.id, rootOf(i.id) === i.id ? `${word} ${n} of ${firsts.length}` : `${word} ${n} again`);
    }
  }
  return labels;
}

export type ItemPeek = {
  instanceId: string;
  lessonId: string;
  templateId: string;
  item: BankItem;
  mode: Mode;
  concept: string;
  hintsShown: number;
  tutorHintLevel: number;
  finished: boolean;
  /** Its set is still open, so it can still be answered. */
  open: boolean;
  solved: boolean;
  /** Its worked solution has been shown. */
  revealed: boolean;
  /** Its place in the set: "Question 3 of 9", "Review 2 of 3" or "Question 3 again". */
  label: string;
  attempts: { id: string; answer: unknown; correct: boolean; score: number; grading: StoredGrading | null }[];
  /** A proof has had its one fresh grading. */
  appealed: boolean;
  /** A timed question not yet started: its prompt is not the learner's to see, nor the tutor's to talk about. */
  covered: boolean;
  /** Timed, as System 1 is, with its target in seconds. */
  timed: boolean;
  seconds: number;
};

/** Reads a question as it stands, without locking it, for the tutor and for the page. */
export async function peekItem(db: AppDb, instanceId: string): Promise<ItemPeek> {
  const id = asId(instanceId);
  if (id === null) throw new NotFound("No such question");
  const [row] = await db
    .select({ instance: itemInstances, lessonId: practiceSets.lessonId, setCompletedAt: practiceSets.completedAt })
    .from(itemInstances)
    .innerJoin(practiceSets, eq(itemInstances.setId, practiceSets.id))
    .where(eq(itemInstances.id, id));
  if (!row) throw new NotFound("No such question");
  const i = row.instance;
  const [attempts, siblings] = await Promise.all([
    db
      .select({
        id: itemAttempts.id,
        answer: itemAttempts.answer,
        correct: itemAttempts.correct,
        score: itemAttempts.score,
        feedback: itemAttempts.feedback,
      })
      .from(itemAttempts)
      .where(eq(itemAttempts.instanceId, id))
      .orderBy(asc(itemAttempts.submittedAt), asc(itemAttempts.id)),
    db
      .select({ id: itemInstances.id, slot: itemInstances.slot, replaces: itemInstances.replaces })
      .from(itemInstances)
      .where(eq(itemInstances.setId, i.setId))
      .orderBy(asc(itemInstances.position)),
  ]);
  const label =
    questionLabels(
      siblings.map((s) => ({
        id: String(s.id),
        slot: s.slot,
        replaces: s.replaces === null ? null : String(s.replaces),
      })),
    ).get(String(id)) ?? "Question";
  return {
    instanceId: String(i.id),
    lessonId: row.lessonId,
    templateId: i.templateId,
    item: i.item as BankItem,
    mode: i.mode,
    concept: i.concept,
    hintsShown: i.hintsShown,
    tutorHintLevel: i.tutorHintLevel,
    finished: isFinished(i),
    open: row.setCompletedAt === null,
    solved: i.solvedAt !== null,
    revealed: i.revealedAt !== null,
    label,
    attempts: attempts.map((a) => ({
      id: String(a.id),
      answer: a.answer,
      correct: a.correct,
      score: a.score,
      grading: isStoredGrading(a.feedback) ? a.feedback : null,
    })),
    appealed: attempts.some((a) => isStoredGrading(a.feedback) && a.feedback.appeal !== undefined),
    covered: isCovered(i, attempts.length),
    timed: timedRow(i),
    seconds: targetSeconds(i.seconds),
  };
}

/** The tutor gave a hint at this level: it costs credit, as a hint from the Hint button does. */
export async function noteTutorHint(db: AppDb, instanceId: string, level: number) {
  const id = asId(instanceId);
  if (id === null) return;
  await db
    .update(itemInstances)
    .set({ tutorHintLevel: sql`greatest(${itemInstances.tutorHintLevel}, ${Math.min(3, Math.max(0, level))})` })
    .where(and(eq(itemInstances.id, id), isNull(itemInstances.solvedAt), isNull(itemInstances.revealedAt)));
}

/** Shows the next hint. Returns every hint shown so far. */
export async function revealHint(db: AppDb, instanceId: string): Promise<string[]> {
  return db.transaction(async (tx) => {
    const instance = await lockOpenItem(tx, instanceId);
    const hints = (instance.item as BankItem).hints;
    if (isFinished(instance)) return hints.slice(0, instance.hintsShown);
    await requireStarted(tx, instance);
    const shown = Math.min(hints.length, instance.hintsShown + 1);
    if (shown !== instance.hintsShown) {
      await tx.update(itemInstances).set({ hintsShown: shown }).where(eq(itemInstances.id, instance.id));
    }
    return hints.slice(0, shown);
  });
}

export type Submission = {
  result: CheckResult & { score: number };
  /** How long the answer took, in milliseconds, as recorded: from Start, for a timed question. */
  durationMs: number | null;
  /** Timed here, on the server, from the press of Start, rather than by the browser. */
  fromStart: boolean;
  /** True when this was the first answer, the one that counts. */
  first: boolean;
  /** Which answer this was: 1 for the first. */
  attempt: number;
  /** It moved ability: the first answer, on a question first served rather than in place of a shown solution. */
  counts: boolean;
  solved: boolean;
  /** A recall question answered wrong: its worked solution shows at once, and it needs nothing more. */
  revealed: boolean;
  setFinished: boolean;
};

/** The hint level an answer is credited at: from the Hint button or the tutor, whichever went further. */
const hintLevelOf = (i: InstanceRow) => Math.min(3, Math.max(i.hintsShown, i.tutorHintLevel));

async function applyFirst(
  tx: Tx,
  instance: InstanceRow,
  score: number,
  hintLevel: number,
  typical: Map<string, TypicalDifficulty>,
  now: Date,
) {
  const row = await lockProgress(tx, instance.concept);
  const progress = row ? toProgress(row) : freshProgress();
  // A recall question keeps whether the idea's review was due: past Recall, only a due miss takes it away.
  if (instance.slot === null)
    await tx
      .update(itemInstances)
      .set({ reviewDue: memoryDue(progress, now) })
      .where(eq(itemInstances.id, instance.id));
  const next = applyAttempt(
    progress,
    { mode: instance.mode, difficulty: instance.difficulty, score, hintLevel },
    typical.get(instance.concept) ?? { fluency: 0, reasoning: 0 },
    now,
  );
  await saveProgress(tx, instance.concept, next, now);
}

/**
 * A proof's grading, made before the answer is recorded (lib/assess/grade.ts):
 * the shown grade's verdict and mark, and everything kept about it.
 */
export type Marked = { correct: boolean; message: string; feedback: StoredGrading };

/**
 * Marks an answer, on the server, and records it: a quick question against
 * its key, a proof by the grading it was given.
 */
export async function submitAnswer(
  db: AppDb,
  instanceId: string,
  answer: Answer,
  durationMs: number | null,
  deps: { typical: Map<string, TypicalDifficulty>; marked?: Marked },
  now = new Date(),
): Promise<Submission> {
  return db.transaction(async (tx) => {
    const instance = await lockOpenItem(tx, instanceId);
    const item = instance.item as BankItem;
    if (isFinished(instance)) throw new NotAllowed("This question is finished");
    if (isCode(item)) throw new NotAllowed("A code question is answered by its tests");
    if (isWritten(item) !== Boolean(deps.marked)) throw new NotAllowed("A proof is answered through its grader");

    const result: CheckResult = deps.marked
      ? { correct: deps.marked.correct, message: deps.marked.message }
      : isFitch(item)
        ? checkFitch(item.question, answer)
        : checkAnswer((item as QuickItem).key, answer);
    const raw = deps.marked ? deps.marked.feedback.rawScore : result.correct ? 1 : 0;
    const hintLevel = hintLevelOf(instance);
    const [{ n: before }] = await tx
      .select({ n: count() })
      .from(itemAttempts)
      .where(eq(itemAttempts.instanceId, instance.id));
    const first = before === 0;
    const timed = timedRow(instance);
    if (timed && isCovered(instance, before)) throw new NotStarted("Press Start first");
    // A timed question is timed here, from the press of Start: never by the browser's word. Every answer is, not only the first.
    const fromStart = timed && instance.startedAt !== null;
    const measured = fromStart ? now.getTime() - instance.startedAt!.getTime() : durationMs;
    const duration =
      measured !== null && Number.isFinite(measured)
        ? Math.round(Math.max(0, Math.min(MAX_DURATION_MS, measured)))
        : null;
    const score = creditedScore({
      score: raw,
      hintLevel,
      durationMs: duration,
      targetSeconds: timed ? targetSeconds(instance.seconds) : null,
    });

    await tx.insert(itemAttempts).values({
      instanceId: instance.id,
      answer,
      score,
      correct: result.correct,
      hintLevel,
      durationMs: duration,
      feedback: deps.marked?.feedback ?? null,
      submittedAt: now,
    });
    // A fresh question after a shown solution puts the lesson right; it says nothing new about ability.
    const counts = first && instance.replaces === null;
    if (counts) await applyFirst(tx, instance, score, hintLevel, deps.typical, now);
    if (deps.marked) await reviewWeakConcepts(tx, deps.marked.feedback.weakConcepts, instance.concept, now);

    if (result.correct) await tx.update(itemInstances).set({ solvedAt: now }).where(eq(itemInstances.id, instance.id));
    // A recall question needs an answer, not a right one: a wrong one shows its worked solution at once, as in Axiom.
    const revealed = !result.correct && instance.slot === null;
    if (revealed) await tx.update(itemInstances).set({ revealedAt: now }).where(eq(itemInstances.id, instance.id));
    // A right answer, or a recall question answered, can finish the set, and with it the lesson.
    const setFinished = result.correct || revealed ? await settle(tx, instance.setId, now) : false;
    return {
      result: { ...result, score },
      durationMs: duration,
      fromStart,
      first,
      attempt: before + 1,
      counts,
      solved: result.correct,
      revealed,
      setFinished,
    };
  });
}

/** Mastered ideas a proof's rubric found missing come back for review soon, as in Axiom. */
async function reviewWeakConcepts(tx: Tx, concepts: string[], practised: string, now: Date) {
  for (const conceptId of concepts) {
    if (conceptId === practised) continue;
    const row = await lockProgress(tx, conceptId);
    if (!row?.masteredAt) continue;
    await saveProgress(tx, conceptId, applyReview(toProgress(row), 0, now), now);
  }
}

/**
 * Ideas a capstone's criteria found short of full marks go back into review,
 * the weaker the sooner, as in Axiom. Only mastered ideas have a memory to
 * review.
 */
export async function reviewConcepts(
  db: AppDb,
  concepts: Array<{ conceptId: string; mean: number }>,
  now = new Date(),
) {
  if (concepts.length === 0) return;
  await db.transaction(async (tx) => {
    for (const { conceptId, mean } of concepts) {
      const row = await lockProgress(tx, conceptId);
      if (!row?.masteredAt) continue;
      await saveProgress(tx, conceptId, applyReview(toProgress(row), mean, now), now);
    }
  });
}

export type AppealOutcome = {
  /** The fresh grading raised the mark. */
  raised: boolean;
  /** The appealed answer's credited score now. */
  credited: number;
  solved: boolean;
  setFinished: boolean;
  /** The grading the learner now sees. */
  shown: StoredGrading;
};

/**
 * "I think this is right": a proof's latest answer, graded afresh at higher
 * effort with the learner's note, once per question, as in Axiom. A higher
 * mark replaces the old one; if the appealed answer was the first, ability
 * moves by the difference. Right now means solved.
 */
export async function recordAppeal(
  db: AppDb,
  instanceId: string,
  attemptId: string,
  appeal: { note: string; grade: Grade },
  deps: { typical: Map<string, TypicalDifficulty> },
  now = new Date(),
): Promise<AppealOutcome> {
  return db.transaction(async (tx) => {
    const instance = await lockOpenItem(tx, instanceId);
    if (!isWritten(instance.item as BankItem)) throw new NotAllowed("Only a proof can be graded afresh");
    if (isFinished(instance)) throw new NotAllowed("This question is finished");

    const attempts = await tx
      .select()
      .from(itemAttempts)
      .where(eq(itemAttempts.instanceId, instance.id))
      .orderBy(asc(itemAttempts.submittedAt), asc(itemAttempts.id));
    const target = attempts.find((a) => String(a.id) === attemptId);
    if (!target || !isStoredGrading(target.feedback)) throw new NotFound("No such grading");
    if (attempts.some((a) => isStoredGrading(a.feedback) && a.feedback.appeal)) {
      throw new NotAllowed("This question has had its fresh grading");
    }
    const stored = target.feedback;
    if (stored.correct) throw new NotAllowed("This answer is already right");

    const raised =
      appeal.grade.correct !== stored.correct ? appeal.grade.correct : appeal.grade.score > stored.rawScore;
    const record = {
      note: appeal.note,
      grade: appeal.grade,
      outcome: raised ? ("raised" as const) : ("upheld" as const),
      at: now.toISOString(),
    };

    if (!raised) {
      const kept: StoredGrading = { ...stored, appeal: record };
      await tx.update(itemAttempts).set({ feedback: kept }).where(eq(itemAttempts.id, target.id));
      return { raised, credited: target.score, solved: false, setFinished: false, shown: kept };
    }

    // A proof is untimed, as System 2 is.
    const credited = creditedScore({ score: appeal.grade.score, hintLevel: target.hintLevel });
    const feedback: StoredGrading = {
      ...stored,
      rawScore: appeal.grade.score,
      correct: appeal.grade.correct,
      shown: appeal.grade,
      appeal: record,
    };
    await tx
      .update(itemAttempts)
      .set({ score: credited, correct: appeal.grade.correct, feedback })
      .where(eq(itemAttempts.id, target.id));

    // Only the first answer moved ability, so only its correction does.
    if (attempts[0]?.id === target.id && instance.replaces === null) {
      const row = await lockProgress(tx, instance.concept);
      if (row) {
        const [{ n: before }] = await tx
          .select({ n: sql<number>`count(distinct ${itemInstances.id})::int` })
          .from(itemInstances)
          .innerJoin(itemAttempts, eq(itemAttempts.instanceId, itemInstances.id))
          .where(
            and(
              eq(itemInstances.concept, instance.concept),
              eq(itemInstances.mode, instance.mode),
              // Through the column, so the time reaches the driver as the column stores it.
              lt(itemAttempts.submittedAt, target.submittedAt),
            ),
          );
        const typical = deps.typical.get(instance.concept) ?? { fluency: 0, reasoning: 0 };
        const next = applyCorrection(
          toProgress(row),
          { mode: instance.mode, delta: credited - target.score, attemptsBefore: Number(before) },
          typical,
          now,
        );
        await saveProgress(tx, instance.concept, next, now);
      }
    }

    let setFinished = false;
    if (appeal.grade.correct) {
      await tx.update(itemInstances).set({ solvedAt: now }).where(eq(itemInstances.id, instance.id));
      setFinished = await settle(tx, instance.setId, now);
    }
    return { raised, credited, solved: appeal.grade.correct, setFinished, shown: feedback };
  });
}

export type CodeRun = { passed: number; total: number; code: string };

/**
 * A code question's test run, as the browser ran it. Every run is kept;
 * the question counts once, when every test passes.
 */
export async function submitCodeRun(
  db: AppDb,
  instanceId: string,
  run: CodeRun,
  deps: { typical: Map<string, TypicalDifficulty> },
  now = new Date(),
): Promise<{ solved: boolean; setFinished: boolean }> {
  return db.transaction(async (tx) => {
    const instance = await lockOpenItem(tx, instanceId);
    if (!isCode(instance.item as BankItem)) throw new NotAllowed("Not a code question");
    if (isFinished(instance)) return { solved: instance.solvedAt !== null, setFinished: false };
    const all = run.total > 0 && run.passed === run.total;
    const hintLevel = hintLevelOf(instance);
    await tx.insert(itemAttempts).values({
      instanceId: instance.id,
      answer: { kind: "code", passed: run.passed, total: run.total, code: run.code },
      score: run.total > 0 ? run.passed / run.total : 0,
      correct: all,
      hintLevel,
      submittedAt: now,
    });
    // A run that falls short leaves the question open to get right.
    if (!all) return { solved: false, setFinished: false };
    const score = creditedScore({ score: 1, hintLevel });
    if (instance.replaces === null) await applyFirst(tx, instance, score, hintLevel, deps.typical, now);
    await tx.update(itemInstances).set({ solvedAt: now }).where(eq(itemInstances.id, instance.id));
    return { solved: true, setFinished: await settle(tx, instance.setId, now) };
  });
}

/**
 * After at least one answer, or one test run of code, the worked solution
 * can be shown, and the question is closed. A code question shown before it
 * passed counts as not solved.
 *
 * A lesson is complete only once every question in it is right, so in a
 * lesson's own set a fresh question made from the same template takes the
 * place of one whose solution was shown, straight after it: the lesson
 * completes once that one is right. Extra practice on a finished lesson
 * has none.
 */
export async function revealSolution(
  db: AppDb,
  instanceId: string,
  deps: {
    typical: Map<string, TypicalDifficulty>;
    /**
     * The bank, to make the fresh question from. Left out only where proofs
     * cannot be graded at all, as a fresh proof could never be put right.
     */
    itemsByConcept?: Map<string, BankTemplate[]>;
    /** A proof that cannot be graded just now may show its solution unanswered, as in Axiom. */
    allowUnanswered?: boolean;
    random?: () => number;
  },
  now = new Date(),
): Promise<{ item: BankItem; setFinished: boolean; fresh: string | null }> {
  return db.transaction(async (tx) => {
    const instance = await lockOpenItem(tx, instanceId);
    const item = instance.item as BankItem;
    if (isFinished(instance)) return { item, setFinished: false, fresh: null };
    await requireStarted(tx, instance);
    const [{ n }] = await tx.select({ n: count() }).from(itemAttempts).where(eq(itemAttempts.instanceId, instance.id));
    if (n === 0 && !(deps.allowUnanswered && isWritten(item)))
      throw new NotAllowed("Answer once before seeing the solution");
    if (isCode(item) && instance.replaces === null)
      await applyFirst(tx, instance, 0, hintLevelOf(instance), deps.typical, now);
    await tx.update(itemInstances).set({ revealedAt: now }).where(eq(itemInstances.id, instance.id));
    const fresh = deps.itemsByConcept
      ? await serveInPlaceOf(tx, instance, deps.itemsByConcept, deps.random ?? Math.random, now)
      : null;
    return { item, setFinished: await settle(tx, instance.setId, now), fresh };
  });
}

/**
 * Serves a fresh question in place of one whose solution was shown, if it
 * sits in a lesson's own set: from the same template, new to the learner
 * where the bank can make one, after the same part of the lesson.
 */
async function serveInPlaceOf(
  tx: Tx,
  instance: InstanceRow,
  itemsByConcept: Map<string, BankTemplate[]>,
  random: () => number,
  now: Date,
): Promise<string | null> {
  const [set] = await tx
    .select({ context: practiceSets.context })
    .from(practiceSets)
    .where(eq(practiceSets.id, instance.setId));
  if (set?.context !== "lesson") return null;
  // A recall question needs an answer, not a right one: none takes its place.
  if (instance.slot === null) return null;
  const template = itemsByConcept.get(instance.concept)?.find((t) => t.id === instance.templateId);
  if (!template) return null;
  const seenRows = await tx.select({ fingerprint: itemInstances.fingerprint }).from(itemInstances);
  const pool = await loadPool(tx, itemsByConcept);
  const [{ last }] = await tx
    .select({ last: sql<number>`coalesce(max(${itemInstances.position}), 0)::int` })
    .from(itemInstances)
    .where(eq(itemInstances.setId, instance.setId));
  const s = serve(template, new Set(seenRows.map((r) => r.fingerprint)), random, pool);
  const [row] = await tx
    .insert(itemInstances)
    .values({
      setId: instance.setId,
      position: Number(last) + 1,
      templateId: template.id,
      templateVersion: template.version,
      seed: s.seed,
      variantId: s.variantId,
      concept: template.concept,
      mode: template.mode,
      difficulty: template.difficulty,
      seconds: servedSeconds(template, s.item),
      slot: instance.slot,
      kind: s.item.question.kind,
      fingerprint: s.fingerprint,
      item: s.item,
      replaces: instance.id,
      createdAt: now,
    })
    .returning({ id: itemInstances.id });
  if (s.variantId)
    await tx.update(variants).set({ status: "served", servedAt: now }).where(eq(variants.id, s.variantId));
  return String(row.id);
}

/**
 * "Report a problem": the question is set aside and its answers stop
 * counting. The first answer's effect on ability is taken back and it no
 * longer counts as an attempt; a review that ends with it leaves it out.
 * The report is kept, so a faulty template can be fixed.
 */
export async function reportProblem(
  db: AppDb,
  instanceId: string,
  note: string | null,
  now = new Date(),
): Promise<{ setFinished: boolean }> {
  return db.transaction(async (tx) => {
    const instance = await lockOpenItem(tx, instanceId);
    if (instance.voidedAt) return { setFinished: false };
    await requireStarted(tx, instance);
    const item = instance.item as BankItem;
    await tx.update(itemInstances).set({ voidedAt: now }).where(eq(itemInstances.id, instance.id));
    await tx.insert(problemReports).values({
      instanceId: instance.id,
      templateId: instance.templateId,
      templateVersion: instance.templateVersion,
      seed: instance.seed,
      variantId: instance.variantId,
      note: note?.trim().slice(0, 2000) || null,
      createdAt: now,
    });
    // An AI-written variant reported as a problem is retired for good, as in Axiom.
    if (instance.variantId) {
      await tx
        .update(variants)
        .set({ status: "retired", reason: "Reported as a problem." })
        .where(eq(variants.id, instance.variantId));
    }

    // What counted: a quick question's first answer, or a code question once solved or shown.
    const [first] = await tx
      .select({ score: itemAttempts.score })
      .from(itemAttempts)
      .where(eq(itemAttempts.instanceId, instance.id))
      .orderBy(asc(itemAttempts.submittedAt), asc(itemAttempts.id))
      .limit(1);
    const counted =
      instance.replaces !== null
        ? null
        : isCode(item)
          ? instance.solvedAt || instance.revealedAt
            ? { score: instance.solvedAt ? 1 : 0 }
            : null
          : first;
    if (counted) {
      const row = await lockProgress(tx, instance.concept);
      if (row) {
        const next = withdrawAttempt(toProgress(row), {
          mode: instance.mode,
          difficulty: instance.difficulty,
          score: counted.score,
        });
        await saveProgress(tx, instance.concept, next, now);
      }
    }
    return { setFinished: await settle(tx, instance.setId, now) };
  });
}

/** The first answer to each question, which is the one that counts. */
type FirstAnswer = { score: number; correct: boolean };

type SettledInstance = {
  id: number;
  concept: string;
  kind: string;
  mode: Mode;
  solvedAt: Date | null;
  revealedAt: Date | null;
  voidedAt: Date | null;
  /** Set on a fresh question served in place of one whose solution was shown. */
  replaces: number | null;
  /** The part of the lesson it follows; null for a recall question. */
  slot: string | null;
};

/**
 * Ideas already mastered when the set began, the ones its spaced review
 * questions asked about included, count the set as a review of memory, once,
 * from the mean of their first answers.
 */
async function reviewMemories(
  tx: Tx,
  set: { conceptIds: string[]; createdAt: Date },
  instances: SettledInstance[],
  first: Map<number, FirstAnswer>,
  now: Date,
) {
  const firstScore = new Map([...first].map(([id, a]) => [id, a.score]));
  // A code question counts as solved or not.
  for (const i of instances) if (i.kind === "code") firstScore.set(i.id, i.solvedAt ? 1 : 0);
  const concepts = new Set([...set.conceptIds, ...instances.map((i) => i.concept)]);
  for (const conceptId of concepts) {
    const row = await lockProgress(tx, conceptId);
    if (!row?.masteredAt || row.masteredAt >= set.createdAt) continue;
    // Questions reported as faulty say nothing about memory, nor does one asked after its solution was shown.
    const scores = instances
      .filter((i) => i.concept === conceptId && firstScore.has(i.id) && !i.voidedAt && i.replaces === null)
      .map((i) => firstScore.get(i.id)!);
    if (scores.length === 0) continue;
    const mean = scores.reduce((a, b) => a + b, 0) / scores.length;
    await saveProgress(tx, conceptId, applyReview(toProgress(row), mean, now), now);
  }
}

/** Right first time, as the summary counts it: a full first answer, a passing first proof, or a program solved without its solution. */
function rightFirstTime(i: SettledInstance, first: FirstAnswer | undefined): boolean {
  if (i.kind === "code") return i.solvedAt !== null && i.revealedAt === null;
  if (!first) return false;
  return i.kind === "written" ? first.correct : isRightFirstTime(first.score);
}

/**
 * A lesson answered right first time passes Practice for its ideas: each
 * idea whose every question in the lesson's own set was right first time,
 * with at least one choice and one typed answer among them
 * (engine/learn/ladder.ts `cleanPractice`). Its memory starts now. An idea
 * with a slip is left to the mastery model's bar and the recall questions
 * that open later lessons (engine/learn/review.ts).
 */
async function masterCleanIdeas(
  tx: Tx,
  set: { conceptIds: string[] },
  instances: SettledInstance[],
  first: Map<number, FirstAnswer>,
  now: Date,
) {
  for (const conceptId of set.conceptIds) {
    // The questions first served: one in place of a shown solution follows a slip already counted.
    const mine = instances.filter((i) => i.concept === conceptId && !i.voidedAt && i.replaces === null);
    const answers = mine.map((i) => ({ choice: i.kind === "choice", right: rightFirstTime(i, first.get(i.id)) }));
    if (!cleanPractice(answers)) continue;
    const row = await lockProgress(tx, conceptId);
    if (!row || row.masteredAt) continue;
    await saveProgress(tx, conceptId, { ...toProgress(row), masteredAt: now, memory: firstMemory(3, now) }, now);
  }
}

/** A set's questions, with the first answer to each, as settling them needs. */
async function settling(
  tx: Tx,
  setId: number,
): Promise<{ instances: SettledInstance[]; first: Map<number, FirstAnswer> }> {
  const instances: SettledInstance[] = await tx
    .select({
      id: itemInstances.id,
      concept: itemInstances.concept,
      kind: itemInstances.kind,
      mode: itemInstances.mode,
      solvedAt: itemInstances.solvedAt,
      revealedAt: itemInstances.revealedAt,
      voidedAt: itemInstances.voidedAt,
      replaces: itemInstances.replaces,
      slot: itemInstances.slot,
    })
    .from(itemInstances)
    .where(eq(itemInstances.setId, setId));
  const attempts = instances.length
    ? await tx
        .select({ instanceId: itemAttempts.instanceId, score: itemAttempts.score, correct: itemAttempts.correct })
        .from(itemAttempts)
        .where(
          inArray(
            itemAttempts.instanceId,
            instances.map((i) => i.id),
          ),
        )
        .orderBy(asc(itemAttempts.submittedAt), asc(itemAttempts.id))
    : [];
  const first = new Map<number, FirstAnswer>();
  for (const a of attempts)
    if (!first.has(a.instanceId)) first.set(a.instanceId, { score: a.score, correct: a.correct });
  return { instances, first };
}

/**
 * After every right answer, recall answered, passing run, solution shown or
 * report: closes the set once every question in it is done (right, or set
 * aside as faulty, or its solution shown). Returns whether the set closed.
 * As Axiom's lib/learn/settle.ts:
 *
 * - The recall questions that open a set must be answered, but need not be
 *   right: a slip on an old idea never holds a new lesson back. A wrong
 *   answer shows the worked solution at once, which closes the question.
 * - The lesson's own questions must all be right. A wrong answer leaves its
 *   question open to put right, and a shown solution brings a fresh question
 *   in its place (revealSolution), so a lesson never completes with one of
 *   its own questions wrong or unanswered.
 *
 * A lesson's own set completes the lesson as it closes. Only the first
 * answer to each question counts towards mastery and the summary.
 */
async function settle(tx: Tx, setId: number, now: Date): Promise<boolean> {
  const [set] = await tx.select().from(practiceSets).where(eq(practiceSets.id, setId));
  if (!set || set.completedAt) return false;
  const { instances, first } = await settling(tx, setId);
  // A recall question answered wrong before its solution showed at once, as an earlier version left it: shown now.
  const missed = instances.filter((i) => i.slot === null && !isFinished(i) && first.has(i.id));
  if (missed.length > 0) {
    await tx
      .update(itemInstances)
      .set({ revealedAt: now })
      .where(
        inArray(
          itemInstances.id,
          missed.map((i) => i.id),
        ),
      );
    for (const i of missed) i.revealedAt = now;
  }
  if (instances.some((i) => !isFinished(i))) return false;
  const [closed] = await tx
    .update(practiceSets)
    .set({ completedAt: now })
    .where(and(eq(practiceSets.id, setId), isNull(practiceSets.completedAt)))
    .returning({ id: practiceSets.id });
  if (!closed) return false;
  if (set.context !== "lesson") {
    await reviewMemories(tx, set, instances, first, now);
    return true;
  }
  const completed = await tx
    .update(lessonProgress)
    .set({ status: "completed", completedAt: now })
    .where(and(eq(lessonProgress.lessonId, set.lessonId), eq(lessonProgress.status, "started")))
    .returning({ lessonId: lessonProgress.lessonId });
  // The set on the ideas a finished lesson has gained finishes them; the lesson stays complete from when it was.
  if (completed.length > 0 || (await lessonStatusIn(tx, set.lessonId)) === "completed")
    await reviewMemories(tx, set, instances, first, now);
  await masterCleanIdeas(tx, set, instances, first, now);
  return true;
}

/**
 * Brings what is recorded up to date with how lessons are settled now. Idempotent,
 * so Learn and the pages that show where the learner stands call it before reading.
 *
 * - A lesson completed while one of its own questions was still wrong, as an
 *   earlier version allowed, is not complete: it opens again, with its own
 *   questions, for the learner to put right. Any practice opened on it since
 *   is closed. A recall question answered wrong never reopens one.
 * - An unfinished lesson whose every question is done completes, a lesson
 *   held open only by a wrong recall answer among them: that answer's worked
 *   solution shows, as a wrong recall answer's now does at once.
 * - A lesson completed before a lesson answered right first time mastered its
 *   ideas masters them now, as of when it was done.
 *
 * A finished lesson that has gained ideas since stays complete for the ideas
 * it had: the set on its new ones is worked on as any lesson's own.
 */
export async function settleLessons(db: AppDb, now = new Date(), lessonId?: string) {
  const forLesson = lessonId === undefined ? undefined : eq(practiceSets.lessonId, lessonId);
  const owned = await db
    .select({
      id: practiceSets.id,
      lessonId: practiceSets.lessonId,
      conceptIds: practiceSets.conceptIds,
      createdAt: practiceSets.createdAt,
      setCompletedAt: practiceSets.completedAt,
      status: lessonProgress.status,
      completedAt: lessonProgress.completedAt,
    })
    .from(practiceSets)
    .innerJoin(lessonProgress, eq(lessonProgress.lessonId, practiceSets.lessonId))
    .where(and(eq(practiceSets.context, "lesson"), forLesson))
    .orderBy(desc(practiceSets.createdAt), desc(practiceSets.id));
  if (owned.length === 0) return;
  // The newest of a lesson's own sets is the one that completes it.
  const newest = new Map<string, (typeof owned)[number]>();
  for (const set of owned) if (!newest.has(set.lessonId)) newest.set(set.lessonId, set);

  // Sets with one of the lesson's own questions left wrong or unanswered, or a recall question
  // unanswered, among the own sets of completed lessons.
  const left = await db
    .selectDistinct({ setId: itemInstances.setId })
    .from(itemInstances)
    .innerJoin(practiceSets, eq(practiceSets.id, itemInstances.setId))
    .innerJoin(lessonProgress, eq(lessonProgress.lessonId, practiceSets.lessonId))
    .where(
      and(
        eq(practiceSets.context, "lesson"),
        eq(lessonProgress.status, "completed"),
        // Not a set begun after the lesson was finished: the one on the ideas it has gained since.
        or(isNull(lessonProgress.completedAt), lte(practiceSets.createdAt, lessonProgress.completedAt)),
        isNull(itemInstances.solvedAt),
        isNull(itemInstances.revealedAt),
        isNull(itemInstances.voidedAt),
        or(
          isNotNull(itemInstances.slot),
          sql`not exists (select 1 from ${itemAttempts} where ${itemAttempts.instanceId} = ${itemInstances.id})`,
        ),
        forLesson,
      ),
    );
  const unfinished = new Set(left.map((r) => r.setId));

  const progress = await loadProgress(db);
  for (const set of newest.values()) {
    if (set.status === "started") {
      if (set.setCompletedAt === null) await db.transaction((tx) => settle(tx, set.id, now));
      continue;
    }
    // The set on the ideas a finished lesson has gained, begun after it was finished and still being worked on.
    if (set.setCompletedAt === null && set.completedAt && set.createdAt > set.completedAt) continue;
    if (unfinished.has(set.id)) {
      await db.transaction(async (tx) => {
        const [row] = await tx
          .update(lessonProgress)
          .set({ status: "started", completedAt: null })
          .where(and(eq(lessonProgress.lessonId, set.lessonId), eq(lessonProgress.status, "completed")))
          .returning({ lessonId: lessonProgress.lessonId });
        if (!row) return;
        await tx
          .update(practiceSets)
          .set({ completedAt: now })
          .where(and(eq(practiceSets.lessonId, set.lessonId), isNull(practiceSets.completedAt)));
        await tx.update(practiceSets).set({ completedAt: null }).where(eq(practiceSets.id, set.id));
      });
      continue;
    }
    if (set.conceptIds.every((c) => progress.get(c)?.masteredAt)) continue;
    await db.transaction(async (tx) => {
      const { instances, first } = await settling(tx, set.id);
      await masterCleanIdeas(tx, set, instances, first, set.completedAt ?? now);
    });
  }
}

/**
 * Every recall question answered, by idea: when it was first answered,
 * whether right first time (with no hint and in its time), and whether the
 * idea's review was due then. These are the recalls that master an idea over
 * time (engine/learn/ladder.ts), so they are read from what was answered and
 * nothing needs recording apart. A recall question whose solution was shown
 * before any answer counts as missed then; one reported as faulty, or served
 * in place of a shown solution, says nothing. Answers given before whether a
 * review was due was kept count as not due.
 */
export async function loadRecallAnswers(db: AppDb): Promise<Map<string, RecallAnswer[]>> {
  const review = and(isNull(itemInstances.slot), isNull(itemInstances.voidedAt), isNull(itemInstances.replaces));
  const [firsts, shown] = await Promise.all([
    db
      .selectDistinctOn([itemAttempts.instanceId], {
        instanceId: itemAttempts.instanceId,
        concept: itemInstances.concept,
        due: itemInstances.reviewDue,
        at: itemAttempts.submittedAt,
        score: itemAttempts.score,
      })
      .from(itemAttempts)
      .innerJoin(itemInstances, eq(itemInstances.id, itemAttempts.instanceId))
      .where(review)
      .orderBy(itemAttempts.instanceId, asc(itemAttempts.submittedAt), asc(itemAttempts.id)),
    db
      .select({
        id: itemInstances.id,
        concept: itemInstances.concept,
        due: itemInstances.reviewDue,
        at: itemInstances.revealedAt,
      })
      .from(itemInstances)
      .where(and(review, isNotNull(itemInstances.revealedAt))),
  ]);
  const answered = new Set(firsts.map((f) => f.instanceId));
  const out = new Map<string, RecallAnswer[]>();
  const add = (concept: string, answer: RecallAnswer) => out.set(concept, [...(out.get(concept) ?? []), answer]);
  for (const f of firsts) add(f.concept, { at: f.at, right: isRightFirstTime(f.score), due: f.due === true });
  for (const r of shown)
    if (r.at && !answered.has(r.id)) add(r.concept, { at: r.at, right: false, due: r.due === true });
  return out;
}
