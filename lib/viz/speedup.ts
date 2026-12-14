/**
 * The speed-up visual of Concurrency: a program whose serial share of the
 * time is s runs on n workers. Under Amdahl's law the problem stays the
 * same, so the time falls to s + (1 - s)/n of one worker's and the
 * speed-up can never pass 1/s. Under Gustafson's law the problem grows
 * with the workers, so the time stays put and the work done in it grows to
 * s + (1 - s)n times one worker's. Every figure is checked against the same
 * formulas worked in Python's exact fractions in
 * tests/unit/viz-concurrency.test.ts.
 */

export const LAWS = ["Amdahl: same problem", "Gustafson: problem grows"] as const;
export type Law = (typeof LAWS)[number];

/** The worker counts the visual offers, doubling from one. */
export const WORKERS = [1, 2, 4, 8, 16, 32, 64] as const;

/** Amdahl's speed-up on `n` workers when a share `serial` of one worker's time cannot be split. */
export function amdahl(serial: number, n: number): number {
  return 1 / (serial + (1 - serial) / n);
}

/** Gustafson's scaled speed-up on `n` workers when a share `serial` of their time is serial. */
export function gustafson(serial: number, n: number): number {
  return serial + (1 - serial) * n;
}

export function speedup(law: Law, serial: number, n: number): number {
  return law === LAWS[0] ? amdahl(serial, n) : gustafson(serial, n);
}

/** The speed-up per worker: 1 when every worker is fully used. */
export function efficiency(law: Law, serial: number, n: number): number {
  return speedup(law, serial, n) / n;
}

/** The most Amdahl's law allows however many workers are added, or null when there is no limit. */
export function ceiling(law: Law, serial: number): number | null {
  return law === LAWS[0] && serial > 0 ? 1 / serial : null;
}

export type Timing = { label: string; serial: number; parallel: number };

/**
 * One worker's time and n workers' time, each split into its serial and
 * parallel parts. Amdahl keeps one worker's time at 1 and shrinks the
 * parallel part on n workers; Gustafson keeps n workers' time at 1 and
 * says how long one worker would take over the same, larger problem.
 */
export function timings(law: Law, serial: number, n: number): [Timing, Timing] {
  const parallel = 1 - serial;
  const one = law === LAWS[0] ? { serial, parallel } : { serial, parallel: parallel * n };
  const many = law === LAWS[0] ? { serial, parallel: parallel / n } : { serial, parallel };
  return [
    { label: "1 worker", ...one },
    { label: n === 1 ? "1 worker" : `${n} workers`, ...many },
  ];
}

/** Two decimal places, as the readouts show. */
export const fixed = (x: number) => x.toFixed(2);

/** What the chosen law says about the chosen program, in words. */
export function speedupWords(law: Law, serial: number, n: number): string {
  const s = speedup(law, serial, n);
  const share = `${Math.round(serial * 100)} per cent`;
  if (law === LAWS[0]) {
    const top = ceiling(law, serial);
    const limit =
      top === null
        ? "With nothing serial, the speed-up would equal the workers, a limit no real program reaches."
        : `However many workers are added, it can never pass 1 / ${fixed(serial)} = ${fixed(top)}, because the serial ${share} never shrinks.`;
    return `The same problem on ${n === 1 ? "1 worker" : `${n} workers`} takes ${fixed(1 / s)} of the time one worker takes: a speed-up of ${fixed(s)}. ${limit}`;
  }
  return `The problem grows with the workers, so ${n === 1 ? "1 worker" : `${n} workers`} still take the same time, and do ${fixed(s)} times the work one worker could in it. The serial ${share} is a share of the time on every worker count, so the speed-up keeps growing.`;
}
