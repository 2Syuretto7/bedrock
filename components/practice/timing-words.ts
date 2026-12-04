/**
 * What a timed question says about its time, as System 1 is timed
 * (engine/learn/mastery.ts): its clock while it runs, then the time of the
 * first answer, the one that counts; and, under a right answer, a note on
 * that answer, never on an earlier one. Plain words, so they are unit tested.
 */
import { isOverTime } from "@/engine/learn/mastery";
import type { Timing } from "@/lib/learn/view-types";

/** A length of time in words: "18 s", "2 min 5 s". */
export function timeWords(ms: number): string {
  const seconds = Math.max(0, Math.round(ms / 1000));
  if (seconds < 60) return `${seconds} s`;
  const minutes = Math.floor(seconds / 60);
  if (minutes >= 60) return "over an hour";
  return seconds % 60 === 0 ? `${minutes} min` : `${minutes} min ${seconds % 60} s`;
}

/** A timed question's first answer: how long after Start it came, and whether it was right. */
export type FirstAnswer = { ms: number; right: boolean };

/**
 * The clock's words: the time left, or how far over, while it runs; once
 * answered, how long the first answer took, which is the time that counts.
 * A first answer that was not right says it was the first, so a right one
 * after it is never read as having taken that time.
 */
export function clockLine(seconds: number, elapsed: number | null, first: FirstAnswer | null): string {
  if (first) {
    if (!first.right) return `Quick · first answer in ${timeWords(first.ms)}`;
    return isOverTime(first.ms, seconds)
      ? `Quick · ${timeWords(first.ms)}, over ${timeWords(seconds * 1000)}`
      : `Quick · answered in ${timeWords(first.ms)}`;
  }
  if (elapsed === null) return `Quick · ${timeWords(seconds * 1000)}`;
  const left = seconds * 1000 - elapsed;
  // As Axiom's countdown says it: the time left, then that a right answer now counts half.
  return left > 0
    ? `Quick · ${timeWords(Math.ceil(left / 1000) * 1000)} left`
    : "Time is up: a right answer now counts half";
}

const ORDINALS = ["first", "second", "third", "fourth", "fifth", "sixth", "seventh", "eighth", "ninth", "tenth"];

/** "at the second attempt", or "at attempt 12" past the tenth. */
const atAttempt = (n: number) => (ORDINALS[n - 1] ? `at the ${ORDINALS[n - 1]} attempt` : `at attempt ${n}`);

/**
 * What a right answer's time means, in a sentence: the time of this answer,
 * from Start. Only a first answer, on a question first served, counts
 * towards mastery, and then a right one over its time counts half.
 */
export function timingNote(t: Timing): string {
  if (t.attempt > 1) {
    return `Right ${atAttempt(t.attempt)}, ${timeWords(t.ms)} after Start. Only a first answer counts towards mastery, so this one does not.`;
  }
  if (!t.counts) {
    return `Right in ${timeWords(t.ms)}. It takes the place of a question whose solution was shown, so it does not count towards mastery.`;
  }
  return t.over
    ? `Right in ${timeWords(t.ms)}, over the ${timeWords(t.seconds * 1000)}, so it counts half.`
    : `Right in ${timeWords(t.ms)}.`;
}
