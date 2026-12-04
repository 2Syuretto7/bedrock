/**
 * Spaced repetition, at the start of every lesson. Each time a lesson's
 * questions are set, exactly five review questions on earlier ideas open
 * them, no more and no fewer: there is no separate review page and no
 * warm-up. Pure, so it can be tested without a database.
 *
 * Which ideas: the weakest first, by the chance of a question on each being
 * right today. For an idea past Practice that is its memory, the FSRS curve
 * in ./mastery; for one not yet past it, the mastery model's prediction on a
 * typical question, in the mode it is weaker in. Never the lesson's own
 * ideas, which its own questions practise. One question for each idea in
 * turn, so the five go to the five weakest; with fewer than five earlier
 * ideas, the questions go round them again, each one fresh. Before anything
 * has been learnt (the very first lesson) there is nothing to review.
 *
 * Which kind: always System 1, timed, and never a proof or a program. An
 * idea past Practice is recalled with a choice. An idea not yet past it is
 * practised where it falls furthest short of mastery, so a short answer
 * when its reasoning lags: Learn never sends the learner back to a finished
 * lesson, so these questions are how it gets there. These are the recalls
 * that master an idea over time (./ladder).
 */
import {
  STARTING_MARGIN,
  MASTERY,
  memoryNow,
  predictSuccess,
  type ConceptProgress,
  type Mode,
  type TypicalDifficulty,
} from "./mastery";
import type { ItemInfo } from "./select";

export const REVIEWS_PER_LESSON = 5;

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

/**
 * Earlier ideas, weakest first: by the chance of a question on each being
 * right today, lowest first, then by name so the order is stable.
 */
export function reviewOrder(
  progress: Map<string, ConceptProgress>,
  lessonConcepts: Iterable<string>,
  now: Date,
  typical: Map<string, TypicalDifficulty> = new Map(),
): string[] {
  const own = new Set(lessonConcepts);
  return [...progress.entries()]
    .filter(([id, p]) => !own.has(id) && (p.masteredAt || p.fluencyAttempts + p.reasoningAttempts > 0))
    .map(([id, p]) => ({ id, chance: chanceToday(p, typical.get(id), now) }))
    .sort((a, b) => a.chance - b.chance || a.id.localeCompare(b.id))
    .map(({ id }) => id);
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
 * The review questions: one from each of the weakest ideas in turn, of the
 * kind that idea needs (a choice unless `prefer` says otherwise), the
 * least served first, never the same question twice. Exactly `n` whenever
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
