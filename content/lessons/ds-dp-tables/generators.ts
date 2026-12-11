import "server-only";
import { mistakes } from "@/content/algebra";
import { number, program, quick, short, slow } from "@/content/make";
import { generated, type Generator } from "@/engine/learn/items";
import type { Rng } from "@/engine/review/random";

const lines = (xs: string[]) => xs.join("\n") + "\n";

function edit(a: string, b: string): number {
  const d = Array.from({ length: a.length + 1 }, (_, i) =>
    Array.from({ length: b.length + 1 }, (_, j) => (i === 0 ? j : j === 0 ? i : 0)),
  );
  for (let i = 1; i <= a.length; i++)
    for (let j = 1; j <= b.length; j++)
      d[i][j] = a[i - 1] === b[j - 1] ? d[i - 1][j - 1] : 1 + Math.min(d[i - 1][j], d[i][j - 1], d[i - 1][j - 1]);
  return d[a.length][b.length];
}

function lcs(a: string, b: string): number {
  const L = Array.from({ length: a.length + 1 }, () => Array<number>(b.length + 1).fill(0));
  for (let i = 1; i <= a.length; i++)
    for (let j = 1; j <= b.length; j++)
      L[i][j] = a[i - 1] === b[j - 1] ? L[i - 1][j - 1] + 1 : Math.max(L[i - 1][j], L[i][j - 1]);
  return L[a.length][b.length];
}

type Item = [number, number];

function knap(cap: number, items: readonly Item[]): number {
  const K = Array<number>(cap + 1).fill(0);
  for (const [w, v] of items) for (let c = cap; c >= w; c--) K[c] = Math.max(K[c], K[c - w] + v);
  return K[cap];
}

function byRatio(cap: number, items: readonly Item[]): number {
  let left = cap;
  let total = 0;
  for (const [w, v] of [...items].sort((x, y) => y[1] / y[0] - x[1] / x[0]))
    if (w <= left) {
      left -= w;
      total += v;
    }
  return total;
}

const EDIT = (a: string, b: string) =>
  `(lambda a, b: (lambda d: [[d[i].__setitem__(j, d[i - 1][j - 1] if a[i - 1] == b[j - 1] else 1 + min(d[i - 1][j], d[i][j - 1], d[i - 1][j - 1])) for j in range(1, len(b) + 1)] for i in range(1, len(a) + 1)] and d[len(a)][len(b)])([[i + j if i * j == 0 else 0 for j in range(len(b) + 1)] for i in range(len(a) + 1)]))(${JSON.stringify(a)}, ${JSON.stringify(b)})`;
const LCS = (a: string, b: string) =>
  `(lambda a, b: (lambda L: [[L[i].__setitem__(j, L[i - 1][j - 1] + 1 if a[i - 1] == b[j - 1] else max(L[i - 1][j], L[i][j - 1])) for j in range(1, len(b) + 1)] for i in range(1, len(a) + 1)] and L[len(a)][len(b)])([[0] * (len(b) + 1) for _ in range(len(a) + 1)]))(${JSON.stringify(a)}, ${JSON.stringify(b)})`;
const KNAP = (cap: number, items: readonly Item[]) =>
  `(lambda cap, items: (lambda K: [[K.__setitem__(c, max(K[c], K[c - w] + v)) for c in range(cap, w - 1, -1)] for w, v in items] and K[cap])([0] * (cap + 1)))(${cap}, ${JSON.stringify(items)})`;

const WORDS = [
  "paper",
  "taper",
  "tapir",
  "apple",
  "ample",
  "maple",
  "plane",
  "plant",
  "slant",
  "stone",
  "store",
  "shore",
  "horse",
  "house",
  "mouse",
  "moose",
  "loose",
  "lose",
  "nose",
  "note",
];

const letters = (rng: Rng, n: number, alphabet: string) =>
  Array.from({ length: n }, () => alphabet[rng.int(0, alphabet.length - 1)]).join("");

const shownItems = (items: readonly Item[]) =>
  items.map(([w, v], k) => `${k === items.length - 1 ? "and " : ""}${w} kg worth ${v}`).join(", ");

const templates: Generator[] = [
  // Two-dimensional tables.
  quick({
    id: "ds.dp-tables.edit",
    concept: "ds.dp-tables",
    slot: "dt-edit",
    seconds: 75,
    make(rng) {
      let a = rng.pick(WORDS);
      let b = rng.pick(WORDS);
      while (b === a) b = rng.pick(WORDS);
      if (rng.int(0, 1)) [a, b] = [b, a];
      const value = edit(a, b);
      const sameSpot = [...a].filter((ch, i) => b[i] !== ch).length + Math.abs(a.length - b.length);
      const item = number(
        `What is the edit distance from ${a} to ${b}, where an edit inserts, deletes or changes one letter?`,
        value,
        {
          check: EDIT(a, b),
          explanation: `The table of edit distances between their prefixes ends in ${value}: no shorter list of insertions, deletions and changes turns ${a} into ${b}.`,
          hints: ["Which letters can be kept, in order?", "Fill the table, or count edits on a careful alignment."],
        },
      );
      return {
        ...item,
        wrong: mistakes(String(value), [sameSpot, value + 1, value - 1, value + 2].filter((x) => x >= 0).map(String)),
      };
    },
  }),
  quick({
    id: "ds.dp-tables.lcs",
    concept: "ds.dp-tables",
    slot: "dt-lcs",
    seconds: 90,
    make(rng) {
      const a = letters(rng, rng.int(6, 8), "ABCD");
      const b = letters(rng, rng.int(6, 8), "ABCD");
      const value = lcs(a, b);
      const item = number(`How long is the longest common subsequence of ${a} and ${b}?`, value, {
        check: LCS(a, b),
        explanation: `Filling the table row by row, adding 1 diagonally on matching letters and otherwise taking the larger neighbour, ends in ${value}.`,
        hints: [
          "Fill the table of the prefixes' longest common subsequences.",
          "On matching letters, add 1 to the cell diagonally above.",
        ],
      });
      return {
        ...item,
        wrong: mistakes(String(value), [value + 1, value - 1, value + 2, Math.min(a.length, b.length)].map(String)),
      };
    },
  }),
  short({
    id: "ds.dp-tables.knapsack",
    concept: "ds.dp-tables",
    slot: "dt-knap",
    seconds: 150,
    make(rng) {
      for (;;) {
        const items: Item[] = Array.from({ length: rng.int(4, 5) }, () => [rng.int(2, 9), rng.int(3, 40)]);
        const cap = rng.int(10, 18);
        const value = knap(cap, items);
        if (byRatio(cap, items) === value) continue;
        return number(
          `A bag holds ${cap} kg. Items weigh ${shownItems(items)}, each taken whole or not at all. What is the most value the bag can carry?`,
          value,
          {
            check: KNAP(cap, items),
            explanation: `The table over items and capacities ends in ${value}. Taking items by value per kilogram gives only ${byRatio(cap, items)} here.`,
            hints: [
              "Value per kilogram is not safe for whole items.",
              "Fill a table of the best value for each capacity, one item at a time.",
            ],
          },
        );
      }
    },
  }),
  slow({
    id: "ds.dp-tables.write",
    concept: "ds.dp-tables",
    slot: "dt-knap",
    make(rng) {
      if (rng.int(0, 1) === 0) {
        const items: Item[] = Array.from({ length: rng.int(4, 6) }, () => [rng.int(1, 9), rng.int(1, 30)]);
        const cap = rng.int(8, 20);
        const shown = `[${items.map(([w, v]) => `(${w}, ${v})`).join(", ")}]`;
        return program(
          `Define \`best_value(capacity, items)\` that returns the most value a bag of \`capacity\` kilograms can carry, where \`items\` is a list of \`(weight, value)\` pairs, each item taken whole or not at all and weights whole numbers. Fill a table over items and capacities. Then print \`best_value(${cap}, ${shown})\`.`,
          {
            fileName: "bag.py",
            starterCode: `def best_value(capacity, items):
    total = 0
    for weight, value in sorted(items, key=lambda it: it[1] / it[0], reverse=True):
        if weight <= capacity:
            capacity -= weight
            total += value
    return total
`,
            tests: `import time


def test_examples():
    expect_equal(best_value(0, [(1, 5)]), 0)
    expect_equal(best_value(10, []), 0)
    expect_equal(best_value(50, [(10, 60), (20, 100), (30, 120)]), 220)
    expect_equal(best_value(10, [(5, 10), (4, 40), (6, 30), (3, 50)]), 90)
    expect_equal(best_value(7, [(3, 4), (4, 5)]), 9)


def test_large_is_quick():
    items = [(w, w * 3 + (w % 7)) for w in range(1, 101)]
    start = time.perf_counter()
    expect_equal(best_value(1000, items) >= 3000, True)
    expect_equal(best_value(5, [(6, 100)] * 100), 0)
    expect_equal(time.perf_counter() - start < 3.0, True, "took too long")


def test_program():
    expect_equal(output(), ${JSON.stringify(`${knap(cap, items)}\n`)})
`,
          },
          lines([
            "def best_value(capacity, items):",
            "    best = [0] * (capacity + 1)",
            "    for weight, value in items:",
            "        for room in range(capacity, weight - 1, -1):",
            "            best[room] = max(best[room], best[room - weight] + value)",
            "    return best[capacity]",
            "",
            "",
            `print(best_value(${cap}, ${shown}))`,
          ]),
          [
            "The starter code takes items by value per kilogram, which fails for whole items.",
            "best[c] is the most value for capacity c from the items so far.",
            "Run each item through the capacities from largest to smallest, so it is taken at most once.",
          ],
        );
      }
      const s = letters(rng, rng.int(6, 9), "ACGT");
      const t = letters(rng, rng.int(6, 9), "ACGT");
      return program(
        `Define \`lcs_length(s, t)\` that returns the length of the longest common subsequence of the strings \`s\` and \`t\`, by filling a table. It must handle two strings of 500 letters in a second or two. Then print \`lcs_length("${s}", "${t}")\`.`,
        {
          fileName: "lcs.py",
          starterCode: "def lcs_length(s, t):\n    return len(set(s) & set(t))\n",
          tests: `import time


def test_examples():
    expect_equal(lcs_length("", "abc"), 0)
    expect_equal(lcs_length("abc", "abc"), 3)
    expect_equal(lcs_length("ABCBDAB", "BDCABA"), 4)
    expect_equal(lcs_length("aaaa", "aa"), 2)
    expect_equal(lcs_length("abc", "cba"), 1)


def test_long_strings_are_quick():
    start = time.perf_counter()
    expect_equal(lcs_length("ab" * 250, "ba" * 250), 499)
    expect_equal(lcs_length("a" * 500, "b" * 500), 0)
    expect_equal(time.perf_counter() - start < 3.0, True, "took too long")


def test_program():
    expect_equal(output(), ${JSON.stringify(`${lcs(s, t)}\n`)})
`,
        },
        lines([
          "def lcs_length(s, t):",
          "    above = [0] * (len(t) + 1)",
          "    for x in s:",
          "        here = [0]",
          "        for k, y in enumerate(t, start=1):",
          "            here.append(above[k - 1] + 1 if x == y else max(above[k], here[k - 1]))",
          "        above = here",
          "    return above[-1]",
          "",
          "",
          `print(lcs_length("${s}", "${t}"))`,
        ]),
        [
          "The starter code counts shared letters, ignoring their order and how often they come.",
          "A cell is 1 more than the diagonal cell when the letters match, and otherwise the larger of the cells above and to the left.",
          "Each row needs only the row above it.",
        ],
      );
    },
  }),

  // Reconstruction and saving space.
  quick({
    id: "ds.dp-reconstruction.diff",
    concept: "ds.dp-reconstruction",
    slot: "rc-walk",
    seconds: 90,
    make(rng) {
      const old = [..."ABCDEFGH".slice(0, rng.int(5, 7))];
      const fresh = rng.shuffle(old).slice(0, old.length - rng.int(0, 1));
      if (rng.int(0, 1)) fresh.splice(rng.int(0, fresh.length), 0, "X");
      const a = old.join("");
      const b = fresh.join("");
      const common = lcs(a, b);
      const value = a.length + b.length - 2 * common;
      const item = number(
        `A diff keeps a longest common subsequence of two files' lines and marks every other line as removed or added. The old file's lines are ${old.join(", ")} and the new file's are ${fresh.join(", ")}. How many lines does the diff mark as removed or added, counting both?`,
        value,
        {
          check: `${a.length + b.length} - 2 * ${LCS(a, b)}`,
          explanation: `A longest common subsequence has ${common} lines. The old file has ${a.length - common} lines outside it and the new file ${b.length - common}: ${value} marked.`,
          hints: [
            "Find the longest common subsequence of the two lists of lines.",
            "Each file's lines outside it are marked.",
          ],
        },
      );
      return {
        ...item,
        wrong: mistakes(
          String(value),
          [value / 2, value + 2, value - 2, common].filter((x) => Number.isInteger(x) && x >= 0).map(String),
        ),
      };
    },
  }),
  quick({
    id: "ds.dp-reconstruction.rows",
    concept: "ds.dp-reconstruction",
    slot: "rc-space",
    seconds: 45,
    make(rng) {
      const m = rng.int(2, 60) * 50;
      let n = rng.int(2, 60) * 50;
      while (n === m) n = rng.int(2, 60) * 50;
      const value = 2 * (Math.min(m, n) + 1);
      const item = number(
        `The edit distance between strings of ${m.toLocaleString("en-IN")} and ${n.toLocaleString("en-IN")} letters is worked out keeping only two rows, each with one cell for every prefix of the shorter string, the empty one included. How many numbers are kept at once?`,
        value,
        {
          check: `2 * (min(${m}, ${n}) + 1)`,
          explanation: `The shorter string, of ${Math.min(m, n)} letters, has ${Math.min(m, n) + 1} prefixes, so two rows hold ${value} numbers.`,
          hints: ["Count the prefixes of the shorter string.", "Two rows are kept."],
        },
      );
      return {
        ...item,
        wrong: mistakes(
          String(value),
          [2 * Math.min(m, n), 2 * (Math.max(m, n) + 1), (m + 1) * (n + 1), Math.min(m, n) + 1].map(String),
        ),
      };
    },
  }),
  slow({
    id: "ds.dp-reconstruction.write",
    concept: "ds.dp-reconstruction",
    slot: "rc-walk",
    make(rng) {
      const items: Item[] = Array.from({ length: rng.int(4, 6) }, () => [rng.int(1, 9), rng.int(1, 30)]);
      const cap = rng.int(8, 20);
      const shown = `[${items.map(([w, v]) => `(${w}, ${v})`).join(", ")}]`;
      return program(
        `Define \`best_items(capacity, items)\` that returns a list of the positions in \`items\`, in increasing order, of a load of greatest value for a bag of \`capacity\` kilograms, where \`items\` is a list of \`(weight, value)\` pairs taken whole or not at all. Any best load will do. Fill the full table, then walk back through it. Then print \`best_items(${cap}, ${shown})\` and the total value of that load on one line.`,
        {
          fileName: "load.py",
          starterCode: "def best_items(capacity, items):\n    return []\n",
          tests: `import random


def check(capacity, items, best):
    chosen = best_items(capacity, items)
    expect_equal(chosen, sorted(set(chosen)), "positions once each, in increasing order")
    expect_equal(sum(items[k][0] for k in chosen) <= capacity, True, "the load is too heavy")
    expect_equal(sum(items[k][1] for k in chosen), best)


def test_examples():
    check(10, [(5, 10), (4, 40), (6, 30), (3, 50)], 90)
    check(50, [(10, 60), (20, 100), (30, 120)], 220)
    check(3, [(4, 10)], 0)
    check(5, [], 0)


def test_random_bags():
    rng = random.Random(8)
    for _ in range(20):
        items = [(rng.randint(1, 10), rng.randint(1, 50)) for _ in range(12)]
        capacity = rng.randint(5, 40)
        best = [0] * (capacity + 1)
        for w, v in items:
            for c in range(capacity, w - 1, -1):
                best[c] = max(best[c], best[c - w] + v)
        check(capacity, items, best[capacity])


def test_program():
    first = output().split("]")[0] + "]"
    chosen = eval(first)
    expect_equal(sum(${shown}[k][1] for k in chosen), ${knap(cap, items)})
    expect_equal(output().strip().endswith(" ${knap(cap, items)}"), True)
`,
        },
        lines([
          "def best_items(capacity, items):",
          "    K = [[0] * (capacity + 1)]",
          "    for weight, value in items:",
          "        last = K[-1]",
          "        K.append([max(last[c], value + last[c - weight]) if weight <= c else last[c] for c in range(capacity + 1)])",
          "    chosen, room = [], capacity",
          "    for k in range(len(items), 0, -1):",
          "        if K[k][room] != K[k - 1][room]:",
          "            chosen.append(k - 1)",
          "            room -= items[k - 1][0]",
          "    return chosen[::-1]",
          "",
          "",
          `items = ${shown}`,
          `load = best_items(${cap}, items)`,
          "print(load, sum(items[k][1] for k in load))",
        ]),
        [
          "Keep every row of the table: the walk back needs them.",
          "Item k was taken exactly when row k changed the best at the capacity the walk has reached.",
          "Walk from the last item to the first, then reverse the list.",
        ],
      );
    },
  }),
];

export const generators = generated(templates);
