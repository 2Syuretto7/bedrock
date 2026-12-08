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

/** A list after `passes` passes of insertion sort, as the lesson writes it. */
function insertionAfter(input: readonly number[], passes: number): number[] {
  const xs = [...input];
  for (let i = 1; i <= passes && i < xs.length; i++) {
    let j = i;
    while (j > 0 && xs[j - 1] > xs[j]) {
      [xs[j - 1], xs[j]] = [xs[j], xs[j - 1]];
      j--;
    }
  }
  return xs;
}

/** A list after `passes` passes of selection sort, as the lesson writes it. */
function selectionAfter(input: readonly number[], passes: number): number[] {
  const xs = [...input];
  for (let i = 0; i < passes && i < xs.length - 1; i++) {
    let smallest = i;
    for (let j = i + 1; j < xs.length; j++) if (xs[j] < xs[smallest]) smallest = j;
    [xs[i], xs[smallest]] = [xs[smallest], xs[i]];
  }
  return xs;
}

const inversions = (xs: readonly number[]) =>
  xs.reduce((sum, x, i) => sum + xs.slice(i + 1).filter((y) => y < x).length, 0);

/** The comparisons the lesson's merge makes on two sorted lists. */
function mergeComparisons(a: readonly number[], b: readonly number[]): number {
  let i = 0;
  let j = 0;
  let made = 0;
  while (i < a.length && j < b.length) {
    made++;
    if (a[i] <= b[j]) i++;
    else j++;
  }
  return made;
}

/** Numbers that count every comparison made between them, so a test can hold a merge to its comparisons. */
const COUNTED = `class Counted:
    made = 0

    def __init__(self, v):
        self.v = v

    def _seen(self, other):
        Counted.made += 1
        return other.v if isinstance(other, Counted) else other

    def __lt__(self, other):
        return self.v < self._seen(other)

    def __le__(self, other):
        return self.v <= self._seen(other)

    def __gt__(self, other):
        return self.v > self._seen(other)

    def __ge__(self, other):
        return self.v >= self._seen(other)
`;

const templates: Generator[] = [
  // Simple sorts.
  quick({
    id: "ds.quadratic-sorts.passes",
    concept: "ds.quadratic-sorts",
    slot: "qs-trace",
    seconds: 50,
    make(rng) {
      const xs = distinct(rng, 6, 20);
      const passes = rng.int(1, 3);
      const insertion = rng.int(0, 1) === 0;
      const after = insertion ? insertionAfter : selectionAfter;
      const right = after(xs, passes);
      const code = insertion
        ? [
            `xs = ${listText(xs)}`,
            `for i in range(1, ${passes + 1}):`,
            "    j = i",
            "    while j > 0 and xs[j - 1] > xs[j]:",
            "        xs[j - 1], xs[j] = xs[j], xs[j - 1]",
            "        j -= 1",
            "print(xs)",
          ]
        : [
            `xs = ${listText(xs)}`,
            `for i in range(${passes}):`,
            "    smallest = i",
            "    for j in range(i + 1, len(xs)):",
            "        if xs[j] < xs[smallest]:",
            "            smallest = j",
            "    xs[i], xs[smallest] = xs[smallest], xs[i]",
            "print(xs)",
          ];
      const item = output(lines(code), listText(right), {
        explanation: insertion
          ? `${passes === 1 ? "One pass runs" : `${passes} passes run`}, each moving the next item left past every larger item before it. Only the first ${passes + 1} items are put in order: ${listText(right)}.`
          : `${passes === 1 ? "One pass runs" : `${passes} passes run`}, each swapping the smallest of the rest to the front of the rest. The first ${passes} ${passes === 1 ? "position holds" : "positions hold"} the smallest ${passes === 1 ? "item" : "items"}: ${listText(right)}.`,
        hints: ["How many passes does the loop make?", "Write the list down after each pass."],
      });
      const other = insertion ? selectionAfter(xs, passes) : insertionAfter(xs, passes);
      const wrong = [other, after(xs, passes + 1), [...xs].sort((p, q) => p - q), after(xs, passes - 1)];
      return {
        ...item,
        wrong: mistakes(
          listText(right),
          wrong.map((w) => listText(w)),
        ),
      };
    },
  }),
  quick({
    id: "ds.quadratic-sorts.count",
    concept: "ds.quadratic-sorts",
    slot: "qs-cost",
    seconds: 50,
    make(rng) {
      const n = rng.int(8, 120);
      const kind = rng.pick(["selection", "sorted", "reversed"] as const);
      const all = (n * (n - 1)) / 2;
      const value = kind === "sorted" ? n - 1 : all;
      const words = {
        selection: `selection sort is run on a list of ${n} items in a random order`,
        sorted: `insertion sort is run on a list of ${n} items that is already sorted`,
        reversed: `insertion sort is run on a list of ${n} different items in reverse order`,
      }[kind];
      const item = number(`As in the lesson, ${words}. How many comparisons does it make?`, value, {
        check: kind === "sorted" ? `len(range(1, ${n}))` : `sum(range(${n}))`,
        explanation:
          kind === "sorted"
            ? `Each of the ${n - 1} items after the first is compared once with the smaller item before it and stays: ${n - 1} comparisons, the best case.`
            : kind === "selection"
              ? `Selection sort compares the same items whatever their order: ${n - 1} + ${n - 2} + ⋯ + 1 = ${n} × ${n - 1} / 2 = ${all}.`
              : `Every item must travel to the front, past every item before it: 1 + 2 + ⋯ + ${n - 1} = ${n} × ${n - 1} / 2 = ${all}, the worst case.`,
        hints: ["Does the order of the input change the count for this sort?", "Add up the comparisons pass by pass."],
      });
      const wrong = kind === "sorted" ? [all, n, n * n] : [n * n, (n * (n + 1)) / 2, n - 1];
      return { ...item, wrong: mistakes(String(value), wrong.map(String)) };
    },
  }),
  short({
    id: "ds.quadratic-sorts.inversions",
    concept: "ds.quadratic-sorts",
    slot: "qs-cost",
    seconds: 80,
    make(rng) {
      const xs = distinct(rng, rng.int(5, 7), 30);
      const count = inversions(xs);
      const swaps = rng.int(0, 1) === 0;
      return number(
        swaps
          ? `How many swaps does insertion sort, as in the lesson, make in sorting $${listText(xs)}$?`
          : `How many inversions, pairs of positions whose items are out of order, does $${listText(xs)}$ have?`,
        count,
        {
          check: `(lambda xs: sum(1 for i in range(len(xs)) for j in range(i + 1, len(xs)) if xs[i] > xs[j]))(${listText(xs)})`,
          explanation: `${xs
            .map((x, i) => [x, xs.slice(i + 1).filter((y) => y < x).length])
            .filter(([, k]) => k > 0)
            .map(([x, k]) => `${x} is before ${k} smaller ${k === 1 ? "item" : "items"}`)
            .join(
              ", ",
            )}: ${count} ${count === 1 ? "inversion" : "inversions"}${swaps ? `, and insertion sort makes one swap for each, so ${count}` : ""}.`,
          hints: swaps
            ? ["Each swap of neighbours fixes exactly one pair out of order.", "Count the pairs out of order."]
            : ["For each item, count the smaller items after it.", "Add the counts."],
        },
      );
    },
  }),

  // Merge sort.
  quick({
    id: "ds.merge-sort.merge",
    concept: "ds.merge-sort",
    slot: "ms-merge",
    seconds: 55,
    make(rng) {
      const pool = distinct(rng, rng.int(6, 9), 40);
      const cut = rng.int(3, pool.length - 3);
      const a = pool.slice(0, cut).sort((p, q) => p - q);
      const b = pool.slice(cut).sort((p, q) => p - q);
      const made = mergeComparisons(a, b);
      const item = output(
        lines([
          `a, b = ${listText(a)}, ${listText(b)}`,
          "i = j = comparisons = 0",
          "while i < len(a) and j < len(b):",
          "    comparisons += 1",
          "    if a[i] <= b[j]:",
          "        i += 1",
          "    else:",
          "        j += 1",
          "print(comparisons)",
        ]),
        String(made),
        {
          explanation: `Each comparison places one item. The merge stops comparing once ${a[a.length - 1] < b[b.length - 1] ? "a" : "b"} runs out, which happens after ${made} comparisons; the ${a.length + b.length - made} ${a.length + b.length - made === 1 ? "item" : "items"} left in the other list follow without any.`,
          hints: ["Which list runs out first?", "Count the items placed before it does."],
        },
      );
      return {
        ...item,
        wrong: mistakes(String(made), [a.length + b.length, a.length + b.length - 1, made + 1, made - 1].map(String)),
      };
    },
  }),
  quick({
    id: "ds.merge-sort.recurrence",
    concept: "ds.merge-sort",
    slot: "ms-time",
    seconds: 60,
    make(rng) {
      const k = rng.int(2, 6);
      const n = 2 ** k;
      const c = rng.pick([0, 1, 2]);
      const b = rng.pick([1, 2, 3]);
      const value = c * n + b * n * k;
      const step = b === 1 ? "n" : `${b}n`;
      const item = number(`$T(1) = ${c}$ and $T(n) = 2T(n/2) + ${step}$. What is $T(${n})$?`, value, {
        check: `(lambda T: T(T, ${n}))(lambda T, n: ${c} if n == 1 else 2 * T(T, n // 2) + ${b} * n)`,
        explanation: `There are ${k} levels of halving from ${n} down to 1, and each level adds ${b === 1 ? "" : `${b} × `}${n}; the ${n} calls on single items add ${c} each. So T(${n}) = ${c} × ${n} + ${b} × ${n} × ${k} = ${value}.`,
        hints: ["Work up from T(1), doubling n each time.", "Or count the levels and what each one adds."],
      });
      return {
        ...item,
        wrong: mistakes(String(value), [b * n * k, c * n + b * n * (k + 1), b * n * n, c + b * n * k].map(String)),
      };
    },
  }),
  short({
    id: "ds.merge-sort.doubling",
    concept: "ds.merge-sort",
    slot: "ms-time",
    seconds: 90,
    make(rng) {
      const a = rng.pick([10, 16, 20]);
      const d = rng.int(1, 3);
      const t = rng.int(1, 9);
      const b = a + d;
      const value = Number(((t * 2 ** d * b) / a).toFixed(6));
      return number(
        `Merge sort takes ${t} ${t === 1 ? "second" : "seconds"} to sort $2^{${a}}$ items. Taking its time as proportional to $n \\log_2 n$, how many seconds does it take for $2^{${b}}$ items?`,
        value,
        {
          check: `${t} * (2 ** ${b} * ${b}) / (2 ** ${a} * ${a})`,
          explanation: `n grows ${2 ** d} times and log₂ n from ${a} to ${b}, so n log₂ n grows ${2 ** d} × ${b}/${a} times: ${t} × ${2 ** d} × ${b}/${a} = ${value}.`,
          hints: ["How many times larger is n? And log₂ n?", "Multiply the two factors."],
        },
      );
    },
  }),
  slow({
    id: "ds.merge-sort.write",
    concept: "ds.merge-sort",
    slot: "ms-merge",
    make(rng) {
      if (rng.int(0, 1) === 0) {
        const xs = distinct(rng, rng.int(6, 9), 50);
        return program(
          `Define \`count_inversions(xs)\` that returns how many pairs of positions \`i < j\` have \`xs[i] > xs[j]\`. Checking every pair takes about n² steps, far too slow for a list of 20,000; instead, count while merge sorting: when an item of the right half is placed before the items left in the left half, it is out of order with each of them. Then print \`count_inversions(${listText(xs)})\`.`,
          {
            fileName: "inversions.py",
            starterCode: "def count_inversions(xs):\n    return 0\n",
            tests: `def test_examples():\n    expect_equal(count_inversions([]), 0)\n    expect_equal(count_inversions([1, 2, 3]), 0)\n    expect_equal(count_inversions([3, 1, 4, 2]), 3)\n    expect_equal(count_inversions([2, 2, 1]), 2)\n\n\ndef test_a_long_list():\n    expect_equal(count_inversions(list(range(20_000, 0, -1))), 199_990_000)\n\n\ndef test_program():\n    expect_equal(output(), ${JSON.stringify(`${inversions(xs)}\n`)})\n`,
          },
          `def count_inversions(xs):\n    def sort(ys):\n        if len(ys) <= 1:\n            return ys, 0\n        half = len(ys) // 2\n        left, before = sort(ys[:half])\n        right, after = sort(ys[half:])\n        joined, count = [], before + after\n        p = q = 0\n        while p < len(left) and q < len(right):\n            if left[p] <= right[q]:\n                joined.append(left[p])\n                p += 1\n            else:\n                joined.append(right[q])\n                q += 1\n                count += len(left) - p\n        joined.extend(left[p:])\n        joined.extend(right[q:])\n        return joined, count\n\n    return sort(list(xs))[1]\n\n\nprint(count_inversions(${listText(xs)}))\n`,
          [
            "Have the sort return the sorted list and the inversions it found.",
            "When the right half's front is smaller, every item left in the left half is out of order with it.",
          ],
        );
      }
      const pool = distinct(rng, rng.int(6, 9), 50);
      const cut = rng.int(2, pool.length - 2);
      const a = pool.slice(0, cut).sort((p, q) => q - p);
      const b = pool.slice(cut).sort((p, q) => q - p);
      const out = [...a, ...b].sort((p, q) => q - p);
      return program(
        `Define \`merge_desc(a, b)\` that merges two lists sorted largest first into one new list sorted largest first, in one pass comparing only their front items, so it makes at most \`len(a) + len(b) - 1\` comparisons. Then print \`merge_desc(${listText(a)}, ${listText(b)})\`.`,
        {
          fileName: "merge_desc.py",
          starterCode: "def merge_desc(a, b):\n    return a + b\n",
          tests: `${COUNTED}\n\ndef test_examples():\n    expect_equal(merge_desc([], []), [])\n    expect_equal(merge_desc([5, 1], []), [5, 1])\n    expect_equal(merge_desc([9, 4, 2], [8, 3]), [9, 8, 4, 3, 2])\n\n\ndef test_few_comparisons():\n    a = [Counted(x) for x in range(2000, 0, -2)]\n    b = [Counted(x) for x in range(1999, 0, -2)]\n    Counted.made = 0\n    out = merge_desc(a, b)\n    expect_equal([c.v for c in out], list(range(2000, 0, -1)))\n    expect_equal(Counted.made <= 1999, True, f"made {Counted.made} comparisons")\n\n\ndef test_program():\n    expect_equal(output(), ${JSON.stringify(`${listText(out)}\n`)})\n`,
        },
        `def merge_desc(a, b):\n    joined = []\n    p = q = 0\n    while p < len(a) and q < len(b):\n        if a[p] >= b[q]:\n            joined.append(a[p])\n            p += 1\n        else:\n            joined.append(b[q])\n            q += 1\n    joined.extend(a[p:])\n    joined.extend(b[q:])\n    return joined\n\n\nprint(merge_desc(${listText(a)}, ${listText(b)}))\n`,
        ["Compare the two front items and take the larger.", "When one list runs out, the rest of the other follows."],
      );
    },
  }),
];

export const generators = generated(templates);
