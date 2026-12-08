/**
 * Recall, at the start of every lesson. Each time a lesson's questions are
 * set, exactly five recall questions on earlier ideas open them, no more and
 * no fewer: there is no separate review page and no warm-up. Pure, so it
 * can be tested without a database. As Axiom's lib/learn/review.ts.
 *
 * Which ideas, in two queues:
 *
 *  - Due, up to three slots (DUE_SLOTS): ideas whose recall date has come
 *    (./ladder), and ideas past Recall whose memory has fallen to 90 per
 *    cent, when a miss would take Recall away. The most overdue come first.
 *  - Weak, at least two slots: every other earlier idea, the lowest chance of
 *    a right answer today first. That chance is memory once an idea has
 *    passed Practice (the FSRS curve in ./mastery), and otherwise the
 *    mastery model's prediction in the mode it is weaker in. An idea whose
 *    recall date has not come yet sits at the back, so it fills a slot only
 *    when nothing else can.
 *
 * Slots one queue cannot use pass to the other. Each idea gets one question
 * a round; with fewer than five earlier ideas the questions go round them
 * again, each one fresh. Never the lesson's own ideas, which its own
 * questions practise; and before anything has been learnt (the very first
 * lesson), nothing.
 *
 * Which kind: always System 1, timed, and never a proof or a program. An
 * idea past Practice is recalled with a choice. An idea not yet past it is
 * practised where it falls furthest short of mastery, so a short answer
 * when its reasoning lags: Learn never sends the learner back to a finished
 * lesson, so these questions are how it gets there. These are the recalls
 * that master an idea over time (./ladder).
 */
import { RECALL, recallState, windowOpen, type RecallAnswer, type RecallState } from "./ladder";
import {
  STARTING_MARGIN,
  MASTERY,
  dueAt,
  memoryNow,
  predictSuccess,
  type ConceptProgress,
  type Mode,
  type TypicalDifficulty,
} from "./mastery";
import type { ItemInfo } from "./select";

export const REVIEWS_PER_LESSON = 5;
/** The most slots the due queue takes while the weak queue has ideas to fill its own. */
export const DUE_SLOTS = 3;
/** The fewest slots the weak queue keeps while it has ideas to fill them. */
export const WEAK_SLOTS = REVIEWS_PER_LESSON - DUE_SLOTS;

const NO_DIFFICULTY: TypicalDifficulty = { fluency: 0, reasoning: 0 };

/** Predicted chance of a typical question right in one mode: where ability starts before any answer. */
const chanceIn = (theta: number, attempts: number, b: number) =>
  predictSuccess(attempts > 0 ? theta : b + STARTING_MARGIN, b);

/**
 * The chance of a question on an idea being right today: its memory once
 * past Practice, and otherwise the mastery model's prediction in the mode it
 * is weaker in.
 */
export function chanceToday(p: ConceptProgress, typical: TypicalDifficulty | undefined, now: Date): number {
  if (p.masteredAt) return memoryNow(p.memory, now);
  const b = typical ?? NO_DIFFICULTY;
  return Math.min(
    chanceIn(p.fluencyTheta, p.fluencyAttempts, b.fluency),
    chanceIn(p.reasoningTheta, p.reasoningAttempts, b.reasoning),
  );
}

/** Past Practice, its memory has fallen to 90 per cent: a review is due. */
export const memoryDue = (p: ConceptProgress | undefined, now: Date) =>
  !!p?.masteredAt && memoryNow(p.memory, now) <= MASTERY.reviewAt;

/**
 * A recall is wanted now: its recall date has come, or, past Recall, its
 * spaced review is due, when a miss would take Recall away. The Map calls
 * this "Review due".
 */
export const recallWanted = (p: ConceptProgress | undefined, recall: RecallState, now: Date) =>
  windowOpen(recall, now) || (recall.passed >= RECALL.needed && memoryDue(p, now));

/** Met before: past Practice, or answered at least once. */
const met = (p: ConceptProgress) => !!p.masteredAt || p.fluencyAttempts + p.reasoningAttempts > 0;

/** Whether any earlier idea has been met, so a set on this lesson opens with recall questions. */
export function hasEarlierIdeas(progress: Map<string, ConceptProgress>, lessonConcepts: Iterable<string>): boolean {
  const own = new Set(lessonConcepts);
  return [...progress].some(([id, p]) => !own.has(id) && met(p));
}

export type RecallLanes = {
  /** Ideas whose recall is wanted now, the most overdue first. */
  due: string[];
  /** Every other earlier idea, the weakest first, those whose recall date has not come last. */
  weak: string[];
};

/** The earlier ideas, by queue. */
export function recallLanes({
  progress,
  recall,
  timeZone,
  lessonConcepts,
  typical = new Map(),
  now,
}: {
  progress: Map<string, ConceptProgress>;
  /** First answers to recall questions so far, by idea. */
  recall: Map<string, RecallAnswer[]>;
  timeZone: string;
  lessonConcepts: Iterable<string>;
  typical?: Map<string, TypicalDifficulty>;
  now: Date;
}): RecallLanes {
  const own = new Set(lessonConcepts);
  const due: Array<{ id: string; overdue: number }> = [];
  const weak: Array<{ id: string; waiting: boolean; chance: number }> = [];
  for (const [id, p] of progress) {
    if (own.has(id) || !met(p)) continue;
    if (p.masteredAt) {
      const r = recallState(p.masteredAt, recall.get(id) ?? [], timeZone);
      if (windowOpen(r, now)) {
        due.push({ id, overdue: now.getTime() - r.nextFrom!.getTime() });
        continue;
      }
      if (r.passed >= RECALL.needed && memoryDue(p, now)) {
        due.push({ id, overdue: p.memory ? now.getTime() - dueAt(p.memory).getTime() : 0 });
        continue;
      }
      weak.push({ id, waiting: r.passed < RECALL.needed, chance: chanceToday(p, typical.get(id), now) });
      continue;
    }
    weak.push({ id, waiting: false, chance: chanceToday(p, typical.get(id), now) });
  }
  due.sort((a, b) => b.overdue - a.overdue || a.id.localeCompare(b.id));
  weak.sort((a, b) => Number(a.waiting) - Number(b.waiting) || a.chance - b.chance || a.id.localeCompare(b.id));
  return { due: due.map((d) => d.id), weak: weak.map((w) => w.id) };
}

/**
 * One round of ideas, one question each: up to three from the due queue,
 * the rest from the weak queue, a queue's unused slots going to the other.
 */
export function recallRound(lanes: RecallLanes, n = REVIEWS_PER_LESSON): string[] {
  const dueCount = Math.min(lanes.due.length, Math.max(DUE_SLOTS, n - lanes.weak.length));
  const weakCount = Math.min(lanes.weak.length, n - dueCount);
  return [...lanes.due.slice(0, dueCount), ...lanes.weak.slice(0, weakCount)];
}

/** The kind of question that reviews an idea best: see the top of this file. */
export function reviewMode(p: ConceptProgress | undefined, typical: TypicalDifficulty | undefined): Mode {
  if (!p || p.masteredAt || !typical) return "fluency";
  const short = (theta: number, attempts: number, b: number) => MASTERY.threshold - chanceIn(theta, attempts, b);
  return short(p.reasoningTheta, p.reasoningAttempts, typical.reasoning) >
    short(p.fluencyTheta, p.fluencyAttempts, typical.fluency)
    ? "reasoning"
    : "fluency";
}

/**
 * The recall questions: one from each idea of the round in turn (see
 * recallRound), going round again while there are fewer than `n` ideas, of the
 * kind that idea needs (a choice unless `prefer` says otherwise), the
 * least served first, never the same question twice, and what a program
 * prints only when the idea has nothing else of that kind. Exactly `n` whenever
 * any earlier idea has a question.
 */
export function chooseReviewItems<T extends ItemInfo>({
  order,
  itemsByConcept,
  served,
  prefer = () => "fluency",
  random = Math.random,
  n = REVIEWS_PER_LESSON,
}: {
  order: string[];
  itemsByConcept: Map<string, T[]>;
  /** How many times each item has been served to this learner. */
  served: Map<string, number>;
  /** The kind of question each idea needs (see reviewMode); the other kind only when that runs out. */
  prefer?: (conceptId: string) => Mode;
  random?: () => number;
  n?: number;
}): T[] {
  const picked: T[] = [];
  const used = new Set<string>();
  let found = true;
  while (picked.length < n && found) {
    found = false;
    for (const concept of order) {
      if (picked.length >= n) break;
      const wanted = prefer(concept);
      const best = (itemsByConcept.get(concept) ?? [])
        .filter((item) => !used.has(item.id))
        .map((item) => ({ item, order: random() }))
        .sort(
          (a, b) =>
            Number(a.item.mode !== wanted) - Number(b.item.mode !== wanted) ||
            // What a program prints is asked last: running it answers that.
            Number(!!a.item.prints) - Number(!!b.item.prints) ||
            (served.get(a.item.id) ?? 0) - (served.get(b.item.id) ?? 0) ||
            a.order - b.order,
        )[0]?.item;
      if (!best) continue;
      picked.push(best);
      used.add(best.id);
      found = true;
    }
  }
  return picked;
}
