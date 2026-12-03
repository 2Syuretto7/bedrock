/**
 * Spaced repetition, at the start of every lesson. Each time a lesson's
 * questions are set, exactly three review questions on earlier ideas open
 * them, no more and no fewer: there is no separate review page and no
 * warm-up. Pure, so it can be tested without a database.
 *
 * Which ideas: those due for review come first, most faded first (the FSRS
 * curve in ./mastery), then ideas taught but not yet mastered, weakest
 * first, then the rest, most faded first. Never
 * the lesson's own ideas, which its own questions practise. With fewer than
 * three earlier ideas, the three questions go round them; before anything
 * has been learnt (the very first lesson) there is nothing to review.
 *
 * Which kind: a mastered idea is recalled with a quick question. An idea
 * not yet mastered is practised where it falls furthest short of mastery,
 * so a slow question when its reasoning lags: Learn never sends the learner
 * back to a finished lesson, so these questions are how it gets there.
 */
import {
  MASTERY,
  STARTING_MARGIN,
  memoryNow,
  predictSuccess,
  type ConceptProgress,
  type Mode,
  type TypicalDifficulty,
} from "./mastery";
import type { ItemInfo } from "./select";

export const REVIEWS_PER_LESSON = 3;

/**
 * Earlier ideas in the order they need review: mastered ideas that are due
 * (recall at or below the point a review falls due), most faded first; then
 * ideas taught but not yet mastered, weakest first, since Learn never sends
 * the learner back to their lesson; then mastered ideas not yet due, most
 * faded first.
 */
export function reviewOrder(
  progress: Map<string, ConceptProgress>,
  lessonConcepts: Iterable<string>,
  now: Date,
): string[] {
  const own = new Set(lessonConcepts);
  const earlier = [...progress.entries()].filter(
    ([id, p]) => !own.has(id) && (p.masteredAt || p.fluencyAttempts + p.reasoningAttempts > 0),
  );
  const faded = ([a, p]: [string, ConceptProgress], [b, q]: [string, ConceptProgress]) =>
    memoryNow(p.memory, now) - memoryNow(q.memory, now) || a.localeCompare(b);
  const mastered = earlier.filter(([, p]) => p.masteredAt).sort(faded);
  const due = mastered.filter(([, p]) => memoryNow(p.memory, now) <= MASTERY.reviewAt);
  const fresh = mastered.filter(([, p]) => memoryNow(p.memory, now) > MASTERY.reviewAt);
  const learning = earlier
    .filter(([, p]) => !p.masteredAt)
    .sort(
      ([a, p], [b, q]) =>
        Math.min(p.fluencyTheta, p.reasoningTheta) - Math.min(q.fluencyTheta, q.reasoningTheta) ||
        a.localeCompare(b),
    );
  return [...due, ...learning, ...fresh].map(([id]) => id);
}

/** The kind of question that reviews an idea best: see the top of this file. */
export function reviewMode(p: ConceptProgress | undefined, typical: TypicalDifficulty | undefined): Mode {
  if (!p || p.masteredAt || !typical) return "fluency";
  // Ability in a mode with no answers yet is where it starts: three in four typical questions right.
  const short = (theta: number, attempts: number, b: number) =>
    MASTERY.threshold - predictSuccess(attempts > 0 ? theta : b + STARTING_MARGIN, b);
  return short(p.reasoningTheta, p.reasoningAttempts, typical.reasoning) >
    short(p.fluencyTheta, p.fluencyAttempts, typical.fluency)
    ? "reasoning"
    : "fluency";
}

/**
 * The review questions: one from each of the most due ideas in turn, of the
 * kind that idea needs (quick recall unless `prefer` says otherwise), the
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
