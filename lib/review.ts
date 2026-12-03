import "server-only";
/**
 * The spaced-repetition review at the top of each lesson: exactly three
 * questions on ideas from earlier lessons, chosen as Axiom chooses its
 * warm-up. Each idea has a memory on the FSRS curve, rebuilt from what the
 * learner did: solving a lesson's questions practises the ideas it teaches
 * and leans on, and each review answer is rated by how it went. The three
 * most faded ideas are asked about, each with a fresh question that has
 * never been asked before.
 *
 * A lesson keeps its three until they are answered; once all three are
 * answered and a while has passed, the next visit brings a new three.
 */
import { randomInt } from "node:crypto";
import { connection } from "next/server";
import { cache } from "react";
import { SEQUENCE } from "@/content/curriculum";
import { LESSONS } from "@/content/lessons";
import { reviewTemplate, SCHOOL_CONCEPTS, templatesFor } from "@/content/review";
import { fingerprint } from "@/engine/review/fingerprint";
import { replay, type MemoryEvent, type Rating } from "@/engine/review/memory";
import { seeded } from "@/engine/review/random";
import { chooseConcepts, REVIEW_SIZE, type Candidate } from "@/engine/review/select";
import type { ReviewItem, ReviewView } from "@/engine/review/types";
import { sql } from "@/lib/db";

/** How long a finished review stays before a revisit brings a new one. */
const SETTLE_MS = 12 * 60 * 60 * 1000;
/** Fresh seeds tried before a repeat is allowed. */
const TRIES = 40;

export type ReviewRow = {
  id: number;
  lesson_id: string;
  round: number;
  slot: number;
  concept: string;
  template_id: string;
  template_version: string;
  seed: number;
  first_correct: boolean | null;
  answered_at: Date | null;
  tries: number;
  hints_used: number;
  answer: unknown;
  solved_at: Date | null;
};

/** The question a stored row stands for, made again from its template and seed; null if the template has changed. */
export function remake(row: Pick<ReviewRow, "template_id" | "template_version" | "seed">): ReviewItem | null {
  const template = reviewTemplate(row.template_id);
  if (!template || template.version !== row.template_version) return null;
  return template.make(seeded(row.seed));
}

/** How many later lessons build on each idea. */
const dependents = (() => {
  const counts = new Map<string, number>();
  for (const id of SEQUENCE) {
    for (const concept of new Set([...LESSONS[id].requires, ...(LESSONS[id].revisits ?? [])])) {
      counts.set(concept, (counts.get(concept) ?? 0) + 1);
    }
  }
  return counts;
})();

/** The ideas a lesson's review may ask about, in teaching order. */
export function reviewCandidates(lessonId: string): Candidate[] {
  const index = SEQUENCE.indexOf(lessonId);
  if (index === 0) {
    return SCHOOL_CONCEPTS.map((concept) => ({ concept, lessonId: "school", dependents: 0 }));
  }
  const earlier = index > 0 ? SEQUENCE.slice(0, index) : SEQUENCE.filter((id) => id !== lessonId);
  return earlier.flatMap((id) =>
    LESSONS[id].teaches
      .filter((concept) => templatesFor(concept.id).length > 0)
      .map((concept) => ({ concept: concept.id, lessonId: id, dependents: dependents.get(concept.id) ?? 0 })),
  );
}

/** A review answer's rating: wrong first time is Again, right after hints is Hard, right straight away is Good. */
function rating(firstCorrect: boolean, hintsUsed: number): Rating {
  if (!firstCorrect) return 1;
  return hintsUsed > 0 ? 2 : 3;
}

/** Every idea's memory now, from lesson practice and review answers. */
async function memories() {
  const db = sql();
  const [practice, answers] = await Promise.all([
    // One event per lesson per day it was practised successfully.
    db<{ lesson_id: string; at: Date }[]>`
      select lesson_id, min(created_at) as at
      from attempts
      where correct
      group by lesson_id, (created_at at time zone 'UTC')::date
    `,
    db<{ concept: string; answered_at: Date; first_correct: boolean; hints_used: number }[]>`
      select concept, answered_at, first_correct, hints_used
      from review_items
      where answered_at is not null and first_correct is not null
    `,
  ]);
  const events: MemoryEvent[] = [];
  for (const row of practice) {
    const lesson = LESSONS[row.lesson_id];
    if (!lesson) continue;
    const used = new Set([...lesson.teaches.map((c) => c.id), ...lesson.requires, ...(lesson.revisits ?? [])]);
    for (const concept of used) events.push({ concept, at: new Date(row.at), rating: 3 });
  }
  for (const row of answers) {
    events.push({ concept: row.concept, at: new Date(row.answered_at), rating: rating(row.first_correct, row.hints_used) });
  }
  return replay(events);
}

/** Every idea's memory now, read once per request: the Map shows when each is due for review. */
export const conceptMemories = cache(async () => {
  // Memory is this learner's, now: never baked into a build.
  await connection();
  return memories();
});

/** A question on this idea that has not been asked before, if one can be found. */
function freshQuestion(concept: string, used: Set<string>) {
  const templates = templatesFor(concept);
  let fallback: { template: (typeof templates)[number]; seed: number; print: string } | null = null;
  for (let attempt = 0; attempt < TRIES; attempt++) {
    const template = templates[randomInt(templates.length)];
    const seed = randomInt(2 ** 31 - 1);
    const print = fingerprint(template.make(seeded(seed)));
    if (!used.has(print)) return { template, seed, print };
    fallback ??= { template, seed, print };
  }
  return fallback!;
}

/** Writes a new round of review questions for a lesson. Two requests at once write one round between them. */
async function createRound(lessonId: string, round: number, now: Date) {
  const db = sql();
  const [memory, usedRows] = await Promise.all([
    memories(),
    db<{ fingerprint: string }[]>`select fingerprint from review_items`,
  ]);
  const lesson = LESSONS[lessonId];
  const concepts = chooseConcepts({
    candidates: reviewCandidates(lessonId),
    memories: memory,
    now,
    leansOn: new Set([...lesson.requires, ...(lesson.revisits ?? [])]),
    count: REVIEW_SIZE,
  });
  const used = new Set(usedRows.map((row) => row.fingerprint));
  const rows = concepts.map((concept, slot) => {
    const { template, seed, print } = freshQuestion(concept, used);
    used.add(print);
    return {
      lesson_id: lessonId,
      round,
      slot,
      concept,
      template_id: template.id,
      template_version: template.version,
      seed,
      fingerprint: print,
    };
  });
  if (rows.length === 0) return;
  // One statement, so a round is written whole or not at all.
  await db`
    insert into review_items ${db(rows, "lesson_id", "round", "slot", "concept", "template_id", "template_version", "seed", "fingerprint")}
    on conflict (lesson_id, round, slot) do nothing
  `;
}

async function latestRound(lessonId: string): Promise<ReviewRow[]> {
  return sql()<ReviewRow[]>`
    select id, lesson_id, round, slot, concept, template_id, template_version, seed,
           first_correct, answered_at, tries, hints_used, answer, solved_at
    from review_items
    where lesson_id = ${lessonId}
      and round = (select max(round) from review_items where lesson_id = ${lessonId})
    order by slot
  `;
}

/** Whether a lesson's latest round should give way to a new one. */
function stale(rows: ReviewRow[], now: Date): boolean {
  if (rows.length !== REVIEW_SIZE) return true;
  if (rows.some((row) => remake(row) === null)) return true;
  const finished = rows.every((row) => row.solved_at !== null);
  const last = Math.max(...rows.map((row) => (row.solved_at ? new Date(row.solved_at).getTime() : 0)));
  return finished && now.getTime() - last > SETTLE_MS;
}

/** The lesson's three review questions as the page shows them, made if needed. */
export async function lessonReview(lessonId: string): Promise<ReviewView[]> {
  await connection();
  if (!LESSONS[lessonId]) return [];
  const now = new Date();
  let rows = await latestRound(lessonId);
  if (stale(rows, now)) {
    await createRound(lessonId, (rows[0]?.round ?? 0) + 1, now);
    rows = await latestRound(lessonId);
  }
  return rows.flatMap((row) => {
    const item = remake(row);
    if (!item) return [];
    return [
      {
        id: Number(row.id),
        prompt: item.prompt,
        question: item.question,
        hints: item.hints,
        solved: row.solved_at ? { answer: row.answer, explanation: item.explanation } : null,
      },
    ];
  });
}
