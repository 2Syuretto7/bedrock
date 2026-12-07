/**
 * Events on a throw of two fair dice, for the questions on chance: each
 * says what it is in words, tests a throw (a, b), and gives the same test
 * in Python, so the bank's checks count the throws again with real Python.
 */
import type { Rng } from "@/engine/review/random";

/** An event on a throw of two dice, a and b: its words, its test, and the same test in Python. */
export type DiceEvent = { words: string; holds: (a: number, b: number) => boolean; py: string };

export function diceEvent(rng: Rng): DiceEvent {
  const kind = rng.int(0, 9);
  if (kind === 0) {
    const t = rng.int(3, 11);
    return { words: `the total is ${t}`, holds: (a, b) => a + b === t, py: `a + b == ${t}` };
  }
  if (kind === 1) {
    const t = rng.int(8, 11);
    return { words: `the total is at least ${t}`, holds: (a, b) => a + b >= t, py: `a + b >= ${t}` };
  }
  if (kind === 2) {
    const t = rng.int(3, 6);
    return { words: `the total is at most ${t}`, holds: (a, b) => a + b <= t, py: `a + b <= ${t}` };
  }
  if (kind === 3) {
    const d = rng.int(1, 3);
    return {
      words: `the two numbers differ by ${d}`,
      holds: (a, b) => Math.abs(a - b) === d,
      py: `abs(a - b) == ${d}`,
    };
  }
  if (kind === 4) return { words: "they show a double", holds: (a, b) => a === b, py: "a == b" };
  if (kind === 5) return { words: "the first die shows more than the second", holds: (a, b) => a > b, py: "a > b" };
  if (kind === 6)
    return {
      words: "the product of the two numbers is even",
      holds: (a, b) => (a * b) % 2 === 0,
      py: "a * b % 2 == 0",
    };
  if (kind === 7) {
    const f = rng.int(1, 6);
    return {
      words: `at least one die shows a ${f}`,
      holds: (a, b) => a === f || b === f,
      py: `a == ${f} or b == ${f}`,
    };
  }
  if (kind === 8) {
    const f = rng.int(1, 6);
    return { words: `the first die shows a ${f}`, holds: (a) => a === f, py: `a == ${f}` };
  }
  const m = rng.pick([3, 4, 5]);
  return {
    words: `the total is a multiple of ${m}`,
    holds: (a, b) => (a + b) % m === 0,
    py: `(a + b) % ${m} == 0`,
  };
}

export const FACES = [1, 2, 3, 4, 5, 6];
/** How many of the 36 throws an event holds for. */
export const countDice = (holds: (a: number, b: number) => boolean) =>
  FACES.flatMap((a) => FACES.map((b) => holds(a, b))).filter(Boolean).length;
export /** The chance of a condition on a and b, as a Python Fraction over the 36 throws. */
const pyDice = (cond: string) =>
  `__import__('fractions').Fraction(len([1 for a in range(1, 7) for b in range(1, 7) if ${cond}]), 36)`;
