/**
 * What the hash-table visual shows, worked out here so that the tests can
 * hold it against real Python (tests/unit/viz-dsa.test.ts): whole-number
 * keys put one at a time into buckets by hash(key) % m, where hash(k) is k
 * for small whole numbers, each bucket a chain, and the table doubling and
 * putting every key again when the keys come to outnumber the buckets.
 */

export type KeySet = "Spread out" | "Multiples of 8";

export const KEY_SETS: Record<KeySet, readonly number[]> = {
  "Spread out": [17, 4, 29, 12, 41, 3, 33, 26, 50, 21, 14, 38],
  "Multiples of 8": [8, 16, 24, 32, 40, 48, 56, 64, 72, 80, 88, 96],
};

export const KEY_SET_NAMES = Object.keys(KEY_SETS) as KeySet[];

export const BUCKET_COUNTS = [8, 7] as const;

export type Growth = "Never grow" | "Double";

export const GROWTHS: Growth[] = ["Never grow", "Double"];

/** The table after some keys: its chains, and how many times it has doubled. */
export type HashState = { buckets: number[][]; resizes: number };

/** The table after the first `n` keys of the set. */
export function hashState(keys: readonly number[], m: number, growth: Growth, n: number): HashState {
  let buckets: number[][] = Array.from({ length: m }, () => []);
  let count = 0;
  let resizes = 0;
  for (const key of keys.slice(0, n)) {
    buckets[key % buckets.length].push(key);
    count++;
    if (growth === "Double" && count > buckets.length) {
      const old = buckets;
      buckets = Array.from({ length: 2 * old.length }, () => []);
      for (const chain of old) for (const k of chain) buckets[k % buckets.length].push(k);
      resizes++;
    }
  }
  return { buckets, resizes };
}

/** The program the visual stands for: it prints how many buckets there are and the longest chain. */
export function hashProgram(keys: readonly number[], m: number, growth: Growth, n: number): string[] {
  return [
    `buckets = [[] for _ in range(${m})]`,
    "count = 0",
    `for key in ${n === 0 ? "[]" : `[${keys.slice(0, n).join(", ")}]`}:`,
    "    buckets[hash(key) % len(buckets)].append(key)",
    "    count += 1",
    ...(growth === "Double"
      ? [
          "    if count > len(buckets):",
          "        old = buckets",
          "        buckets = [[] for _ in range(2 * len(old))]",
          "        for chain in old:",
          "            for k in chain:",
          "                buckets[hash(k) % len(buckets)].append(k)",
        ]
      : []),
    "print(len(buckets), max(len(chain) for chain in buckets))",
  ];
}
