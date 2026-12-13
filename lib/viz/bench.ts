/**
 * Benchmarking, worked out for its visual: two versions of a function
 * timed on a machine that warms up, gets noisier now and then, and slows a
 * little as it heats, in one of two orders. The timings are made up, the
 * same every time, from a model of such a machine; the statistics drawn
 * from them are worked out here, and tests/unit/viz-testing.test.ts checks
 * every one against Python's statistics module. Pure, and safe to send to
 * the browser.
 */

export type Version = "A" | "B";
export type Order = "back-to-back" | "alternating";

/** How long each version takes on a cool, quiet machine, in milliseconds: B is 10 per cent faster. */
export const BASE: Record<Version, number> = { A: 12, B: 10.8 };
/** The first runs of a session are slower: caches are cold and things load on first use. */
export const WARM_UP = [1.5, 1.15];
/** The machine slows by this share of its speed with each run, as it heats. */
export const DRIFT = 0.003;

/** A number in [0, 1) for each run and stream, the same every time. */
function unit(i: number, stream: number): number {
  const x = Math.sin(i * 12.9898 + stream * 78.233) * 43758.5453;
  return x - Math.floor(x);
}

export type Run = { version: Version; index: number; ms: number; warm: boolean };

/** The runs of a session, in the order they happen: `repeats` of each version. */
export function session(order: Order, repeats: number): Run[] {
  const versions: Version[] =
    order === "back-to-back"
      ? [...Array<Version>(repeats).fill("A"), ...Array<Version>(repeats).fill("B")]
      : Array.from({ length: 2 * repeats }, (_, i) => (i % 2 === 0 ? "A" : "B"));
  return versions.map((version, index) => {
    const warm = index < WARM_UP.length ? WARM_UP[index] : 1;
    const drift = 1 + DRIFT * index;
    const noise = 1 + 0.06 * unit(index, 1) + (unit(index, 2) < 0.05 ? 0.35 : 0);
    const ms = Math.round(BASE[version] * warm * drift * noise * 1000) / 1000;
    return { version, index, ms, warm: index < WARM_UP.length };
  });
}

/** Each version's timings, in the order they were taken, leaving out its first `drop` runs. */
export function timings(runs: Run[], version: Version, drop: number): number[] {
  return runs
    .filter((r) => r.version === version)
    .slice(drop)
    .map((r) => r.ms);
}

export type Summary = { min: number; median: number; mean: number; stdev: number };

/** min, median, mean and the sample standard deviation, as Python's statistics module gives them. */
export function summary(xs: number[]): Summary {
  const sorted = [...xs].sort((a, b) => a - b);
  const n = sorted.length;
  const median = n % 2 === 1 ? sorted[(n - 1) / 2] : (sorted[n / 2 - 1] + sorted[n / 2]) / 2;
  const mean = xs.reduce((t, x) => t + x, 0) / n;
  const stdev = n > 1 ? Math.sqrt(xs.reduce((t, x) => t + (x - mean) ** 2, 0) / (n - 1)) : 0;
  return { min: sorted[0], median, mean, stdev };
}

/** How many times as fast B is as A, by their medians. */
export function speedUp(a: number[], b: number[]): number {
  return summary(a).median / summary(b).median;
}
