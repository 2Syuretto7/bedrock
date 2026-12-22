/**
 * Twelve test files split between machines, for the lesson on fast CI: by
 * number, dealt out in the order of their names, or by time, the longest
 * first and each to the machine with least so far. Checked against a second
 * reckoning in Python by tests/unit/viz-ops.test.ts.
 */

/** Minutes each test file takes, in the order of the files' names. */
export const FILES = [9, 1, 2, 1, 7, 2, 1, 3, 6, 1, 2, 1];
export const TOTAL = FILES.reduce((a, b) => a + b, 0);
export const SETUP = 3;
export const SPLITS = ["by number", "by time"] as const;
export type Split = (typeof SPLITS)[number];

/** The minutes of the files each machine gets. */
export function shards(count: number, split: Split): number[][] {
  const machines: number[][] = Array.from({ length: count }, () => []);
  if (split === "by number") {
    FILES.forEach((minutes, i) => machines[i % count].push(minutes));
    return machines;
  }
  const sum = (m: number[]) => m.reduce((a, b) => a + b, 0);
  for (const minutes of [...FILES].sort((a, b) => b - a))
    machines.reduce((least, m) => (sum(m) < sum(least) ? m : least)).push(minutes);
  return machines;
}

/** How long the slowest machine takes, with its setup. */
export const wait = (machines: number[][]) => SETUP + Math.max(...machines.map((m) => m.reduce((a, b) => a + b, 0)));
