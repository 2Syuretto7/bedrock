import "server-only";
import { mistakes } from "@/content/algebra";
import { number, output, program, quick, short, slow } from "@/content/make";
import { generated, type Generator } from "@/engine/learn/items";
import type { Rng } from "@/engine/review/random";
import { listText } from "@/lib/viz/collections";

const lines = (xs: string[]) => xs.join("\n") + "\n";

/** n different whole numbers from 1 to `top`, in a random order. */
const distinct = (rng: Rng, n: number, top: number) =>
  rng.shuffle(Array.from({ length: top }, (_, i) => i + 1)).slice(0, n);

/** Where each key lands with open addressing in m slots, trying k % m and then the slots after it, going round. */
function probe(keys: readonly number[], m: number): { slots: (number | null)[]; tries: number[] } {
  const slots: (number | null)[] = Array.from({ length: m }, () => null);
  const tries: number[] = [];
  for (const k of keys) {
    let i = 0;
    while (slots[(k + i) % m] !== null) i++;
    slots[(k + i) % m] = k;
    tries.push(i + 1);
  }
  return { slots, tries };
}

/** The pairs of earlier and later items that sum to t, counted as the lesson's dictionary counts them. */
function countPairs(xs: readonly number[], t: number): number {
  const seen = new Map<number, number>();
  let count = 0;
  for (const x of xs) {
    count += seen.get(t - x) ?? 0;
    seen.set(x, (seen.get(x) ?? 0) + 1);
  }
  return count;
}

const templates: Generator[] = [
  // Hash tables.
  quick({
    id: "ds.hash-tables.bucket",
    concept: "ds.hash-tables",
    slot: "ht-buckets",
    seconds: 30,
    make(rng) {
      const m = rng.int(5, 16);
      const key = rng.int(3 * m, 999);
      const doubled = rng.int(0, 1) === 0;
      const size = doubled ? 2 * m : m;
      const value = key % size;
      const item = number(
        doubled
          ? `A hash table of ${m} buckets puts the key \`k\` in bucket \`hash(k) % ${m}\`, where \`hash(k)\` is \`k\` for whole numbers like these. It doubles its buckets and puts every key in again. Which bucket does the key ${key} go in now?`
          : `A hash table of ${m} buckets puts the key \`k\` in bucket \`hash(k) % ${m}\`, where \`hash(k)\` is \`k\` for whole numbers like these. Which bucket does the key ${key} go in?`,
        value,
        {
          check: `${key} % ${size}`,
          explanation: `${key} = ${Math.floor(key / size)} × ${size} + ${value}, so ${key} % ${size} is ${value}${doubled ? `: after doubling there are ${size} buckets, and the key may move, from bucket ${key % m} to bucket ${value}` : ""}.`,
          hints: [
            `The bucket is the remainder on dividing by the number of buckets${doubled ? ", after doubling" : ""}.`,
            "The quotient plays no part.",
          ],
        },
      );
      return {
        ...item,
        wrong: mistakes(
          String(value),
          [
            doubled ? key % m : key % (2 * m),
            Math.floor(key / size),
            key % (size + 1),
            key % (size - 1),
            (value + 1) % size,
          ].map(String),
        ),
      };
    },
  }),
  quick({
    id: "ds.hash-tables.chains",
    concept: "ds.hash-tables",
    slot: "ht-buckets",
    seconds: 60,
    make(rng) {
      for (;;) {
        const m = rng.int(4, 6);
        const keys = distinct(rng, rng.int(6, 7), 40);
        const buckets: number[][] = Array.from({ length: m }, () => []);
        for (const k of keys) buckets[k % m].push(k);
        const busiest = buckets.reduce((best, b, i) => (b.length > buckets[best].length ? i : best), 0);
        if (buckets[busiest].length < 3) continue;
        const other = rng.int(0, m - 1);
        const right = `${listText(buckets[busiest])} ${buckets[other].length}`;
        const item = output(
          lines([
            `buckets = [[] for _ in range(${m})]`,
            `for key in ${listText(keys)}:`,
            `    buckets[hash(key) % ${m}].append(key)`,
            `print(buckets[${busiest}], len(buckets[${other}]))`,
          ]),
          right,
          {
            explanation: `The keys leaving remainder ${busiest} on division by ${m} join bucket ${busiest}'s chain in the order they come: ${listText(buckets[busiest])}. Bucket ${other} holds ${buckets[other].length}.`,
            hints: [`Work out each key % ${m}.`, "A chain keeps its keys in the order they were added."],
          },
        );
        const sorted = [...buckets[busiest]].sort((a, b) => a - b);
        return {
          ...item,
          wrong: mistakes(right, [
            `${listText(sorted)} ${buckets[other].length}`,
            `${listText(buckets[busiest])} ${buckets[other].length + 1}`,
            `${listText([...buckets[busiest]].reverse())} ${buckets[other].length}`,
            `${listText(buckets[busiest].slice(1))} ${buckets[other].length}`,
          ]),
        };
      }
    },
  }),
  short({
    id: "ds.hash-tables.probe",
    concept: "ds.hash-tables",
    slot: "ht-buckets",
    seconds: 90,
    make(rng) {
      const m = rng.pick([7, 9, 11]);
      const home = rng.int(0, m - 1);
      const keys = rng.shuffle([
        home + m * rng.int(1, 4),
        home + m * rng.int(5, 8),
        ((home + 1) % m) + m * rng.int(1, 8),
        home + m * rng.int(9, 12),
      ]);
      const { slots, tries } = probe(keys, m);
      const last = keys[keys.length - 1];
      const at = slots.indexOf(last);
      return number(
        `A table of ${m} slots uses open addressing: key \`k\` tries slot \`k % ${m}\`, and if that is taken, the next slot, and so on, going round from the last slot to slot 0. The keys ${keys.join(", ")} are put in, in that order. Which slot does ${last} land in?`,
        at,
        {
          check: `(lambda m, keys: (lambda t: [t.__setitem__(next((k + i) % m for i in range(m) if t[(k + i) % m] is None), k) for k in keys] and t.index(keys[-1]))([None] * m))(${m}, ${listText(keys)})`,
          explanation: `${keys.map((k, i) => `${k} wants slot ${k % m} and lands in ${slots.indexOf(k)}${tries[i] > 1 ? `, after ${tries[i]} tries` : ""}`).join("; ")}.`,
          hints: [`Work out each key % ${m} first.`, "Fill the slots in order, moving on past taken ones."],
        },
      );
    },
  }),

  // Hashing patterns.
  quick({
    id: "ds.hashing-patterns.first-repeat",
    concept: "ds.hashing-patterns",
    slot: "hpat-count",
    seconds: 40,
    make(rng) {
      for (;;) {
        const xs = Array.from({ length: rng.int(6, 8) }, () => rng.int(1, 9));
        const seen = new Set<number>();
        let first: number | null = null;
        for (const x of xs) {
          if (seen.has(x)) {
            first = x;
            break;
          }
          seen.add(x);
        }
        if (first === null || xs[0] === first) continue;
        const right = String(first);
        const item = output(
          lines([
            "seen = set()",
            `for x in ${listText(xs)}:`,
            "    if x in seen:",
            "        print(x)",
            "        break",
            "    seen.add(x)",
          ]),
          right,
          {
            explanation: `The loop stops at the first value already seen: ${xs.slice(0, xs.indexOf(first, xs.indexOf(first) + 1)).join(", ")} come first, and then ${first} appears again.`,
            hints: ["Which value is the first to appear a second time?", "The loop stops at the first repeat."],
          },
        );
        const counts = new Map<number, number>();
        for (const x of xs) counts.set(x, (counts.get(x) ?? 0) + 1);
        const repeated = [...counts.keys()].filter((v) => (counts.get(v) ?? 0) > 1);
        return {
          ...item,
          wrong: mistakes(right, [xs[0], ...repeated, xs[xs.length - 1], Math.max(...xs), xs[1]].map(String)),
        };
      }
    },
  }),
  quick({
    id: "ds.hashing-patterns.count",
    concept: "ds.hashing-patterns",
    slot: "hpat-count",
    seconds: 45,
    make(rng) {
      const text = Array.from({ length: rng.int(8, 11) }, () => rng.pick(["a", "b", "c", "d", "e"])).join("");
      const counts = new Map<string, number>();
      for (const c of text) counts.set(c, (counts.get(c) ?? 0) + 1);
      const asked = rng.pick([...counts.keys()]);
      const right = `${counts.get(asked)} ${counts.size}`;
      const item = output(
        lines(["from collections import Counter", "", `c = Counter("${text}")`, `print(c["${asked}"], len(c))`]),
        right,
        {
          explanation: `"${text}" holds ${counts.get(asked)} ${asked}${counts.get(asked) === 1 ? "" : "'s"}, and ${counts.size} different letters, so the Counter has ${counts.size} keys.`,
          hints: ["Count the letter asked about.", "len of a Counter is how many different values it counted."],
        },
      );
      return {
        ...item,
        wrong: mistakes(right, [
          `${counts.get(asked)} ${text.length}`,
          `${(counts.get(asked) ?? 0) + 1} ${counts.size}`,
          `${counts.get(asked)} ${counts.size + 1}`,
          `${(counts.get(asked) ?? 0) - 1} ${counts.size}`,
        ]),
      };
    },
  }),
  short({
    id: "ds.hashing-patterns.pairs",
    concept: "ds.hashing-patterns",
    slot: "hpat-pairs",
    seconds: 100,
    make(rng) {
      for (;;) {
        const t = rng.int(6, 12);
        const xs = Array.from({ length: rng.int(6, 7) }, () => rng.int(1, t - 1));
        const count = countPairs(xs, t);
        if (count < 2) continue;
        return output(
          lines([
            "count = 0",
            "seen = {}",
            `for x in ${listText(xs)}:`,
            `    count += seen.get(${t} - x, 0)`,
            "    seen[x] = seen.get(x, 0) + 1",
            "print(count)",
          ]),
          String(count),
          {
            explanation: `Each value adds how many earlier values it pairs with to make ${t}, and seen counts the values so far. Every pair of positions whose values sum to ${t} is counted once, at its later position: ${count} in all.`,
            hints: [
              "seen counts how many times each value has come before.",
              `Which earlier values does each value pair with to make ${t}?`,
            ],
          },
        );
      }
    },
  }),
  slow({
    id: "ds.hashing-patterns.write",
    concept: "ds.hashing-patterns",
    slot: "hpat-pairs",
    make(rng) {
      const near = rng.int(0, 1) === 0;
      if (near) {
        const xs = Array.from({ length: 8 }, () => rng.int(1, 12));
        const k = rng.int(1, 3);
        let found = false;
        const last = new Map<number, number>();
        xs.forEach((x, i) => {
          if (last.has(x) && i - (last.get(x) ?? 0) <= k) found = true;
          last.set(x, i);
        });
        return program(
          `Define \`repeats_within(xs, k)\` that returns \`True\` if some value appears twice in \`xs\` at positions at most \`k\` apart, and \`False\` otherwise, in one pass, remembering where each value was last seen. Then print \`repeats_within(${listText(xs)}, ${k})\`.`,
          {
            fileName: "near.py",
            starterCode: "def repeats_within(xs, k):\n    return False\n",
            tests: `import time


def test_examples():
    expect_equal(repeats_within([1, 2, 3, 1], 3), True)
    expect_equal(repeats_within([1, 2, 3, 1], 2), False)
    expect_equal(repeats_within([1, 0, 1, 1], 1), True)
    expect_equal(repeats_within([], 5), False)


def test_long_list_is_quick():
    xs = list(range(100_000)) + [0]
    start = time.perf_counter()
    expect_equal(repeats_within(xs, 100_000), True)
    expect_equal(repeats_within(xs, 99_999), False)
    expect_equal(time.perf_counter() - start < 1.0, True, "took too long: use one pass")


def test_program():
    expect_equal(output(), ${JSON.stringify(`${found ? "True" : "False"}\n`)})
`,
          },
          `def repeats_within(values, gap):\n    where = {}\n    for i, v in enumerate(values):\n        if v in where and i - where[v] <= gap:\n            return True\n        where[v] = i\n    return False\n\n\nprint(repeats_within(${listText(xs)}, ${k}))\n`,
          [
            "Keep a dictionary from each value to the last position it was seen at.",
            "Checking only the last position is enough: it is the nearest.",
          ],
        );
      }
      const xs = distinct(rng, 7, 20);
      const [i, j] = rng
        .shuffle([0, 1, 2, 3, 4, 5, 6])
        .slice(0, 2)
        .sort((a, b) => a - b);
      const target = xs[i] + xs[j];
      let answer: [number, number] | null = null;
      const where = new Map<number, number>();
      for (let q = 0; q < xs.length && answer === null; q++) {
        const want = where.get(target - xs[q]);
        if (want !== undefined) answer = [want, q];
        where.set(xs[q], q);
      }
      return program(
        `Define \`pair_positions(xs, target)\` that returns the positions \`(i, j)\`, with \`i < j\`, of two items of \`xs\` that sum to \`target\`, choosing the smallest such \`j\`, or \`None\` if there are none, in one pass with a dictionary. Then print \`pair_positions(${listText(xs)}, ${target})\`.`,
        {
          fileName: "positions.py",
          starterCode: "def pair_positions(xs, target):\n    return None\n",
          tests: `import time


def test_examples():
    expect_equal(pair_positions([2, 7, 11, 15], 9), (0, 1))
    expect_equal(pair_positions([3, 2, 4], 6), (1, 2))
    expect_equal(pair_positions([3, 3], 6), (0, 1))
    expect_equal(pair_positions([5], 10), None)
    expect_equal(pair_positions([1, 2, 3], 7), None)


def test_long_list_is_quick():
    xs = list(range(0, 400_000, 2)) + [1]
    start = time.perf_counter()
    expect_equal(pair_positions(xs, 399_999), (199_999, 200_000))
    expect_equal(time.perf_counter() - start < 1.0, True, "took too long: use one pass")


def test_program():
    expect_equal(output(), ${JSON.stringify(`(${answer![0]}, ${answer![1]})\n`)})
`,
        },
        `def pair_positions(values, goal):\n    where = {}\n    for j, v in enumerate(values):\n        if goal - v in where:\n            return (where[goal - v], j)\n        where[v] = j\n    return None\n\n\nprint(pair_positions(${listText(xs)}, ${target}))\n`,
        [
          "Keep a dictionary from each value seen to its position.",
          "Look for the partner before storing the current value.",
        ],
      );
    },
  }),
];

export const generators = generated(templates);
