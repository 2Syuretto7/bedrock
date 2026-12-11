import "server-only";
import { mistakes } from "@/content/algebra";
import { nth, number, output, program, quick, short, slow } from "@/content/make";
import { generated, type Generator } from "@/engine/learn/items";
import type { Rng } from "@/engine/review/random";
import { listText } from "@/lib/viz/collections";

const lines = (xs: string[]) => xs.join("\n") + "\n";

/** n different whole numbers from 1 to `top`, in a random order. */
const distinct = (rng: Rng, n: number, top: number) =>
  rng.shuffle(Array.from({ length: top }, (_, i) => i + 1)).slice(0, n);

const PARTITION = [
  "def partition(xs, lo, hi):",
  "    pivot = xs[hi]",
  "    i = lo",
  "    for j in range(lo, hi):",
  "        if xs[j] < pivot:",
  "            xs[i], xs[j] = xs[j], xs[i]",
  "            i += 1",
  "    xs[i], xs[hi] = xs[hi], xs[i]",
  "    return i",
];

/** Lomuto's partition of xs[lo..hi] in place, as the lesson writes it: where the pivot lands, and the comparisons. */
function partition(xs: number[], lo: number, hi: number): number {
  const pivot = xs[hi];
  let i = lo;
  for (let j = lo; j < hi; j++) {
    if (xs[j] < pivot) {
      [xs[i], xs[j]] = [xs[j], xs[i]];
      i++;
    }
  }
  [xs[i], xs[hi]] = [xs[hi], xs[i]];
  return i;
}

/** Quicksort as the lesson writes it, with the pivots in the order they are placed and the comparisons made. */
function quicksort(input: readonly number[]): { pivots: number[]; comparisons: number } {
  const xs = [...input];
  const pivots: number[] = [];
  let comparisons = 0;
  const sort = (lo: number, hi: number) => {
    if (lo >= hi) return;
    comparisons += hi - lo;
    const p = partition(xs, lo, hi);
    pivots.push(xs[p]);
    sort(lo, p - 1);
    sort(p + 1, hi);
  };
  sort(0, xs.length - 1);
  return { pivots, comparisons };
}

/** Quickselect as the lesson writes it: the pivot positions it lands on, and the answer. */
function select(input: readonly number[], k: number): { positions: number[]; found: number } {
  const xs = [...input];
  const positions: number[] = [];
  let lo = 0;
  let hi = xs.length - 1;
  for (;;) {
    const p = partition(xs, lo, hi);
    positions.push(p);
    if (p === k) return { positions, found: xs[p] };
    if (k < p) hi = p - 1;
    else lo = p + 1;
  }
}

const factorial = (n: number) => Array.from({ length: n }, (_, i) => i + 1).reduce((a, b) => a * b, 1);
/** The smallest h with 2 to the h at least m. */
const ceilLog2 = (m: number) => Math.ceil(Math.log2(m) - 1e-12);

const templates: Generator[] = [
  // Quicksort.
  quick({
    id: "ds.quicksort.partition",
    concept: "ds.quicksort",
    slot: "qk-partition",
    seconds: 60,
    make(rng) {
      const values = distinct(rng, rng.int(6, 7), 30);
      const xs = [...values];
      const p = partition(xs, 0, xs.length - 1);
      const pivot = values[values.length - 1];
      const shown = `${listText(xs)} ${p}`;
      const item = output(
        lines([...PARTITION, "", "", `xs = ${listText(values)}`, "p = partition(xs, 0, len(xs) - 1)", "print(xs, p)"]),
        shown,
        {
          explanation: `The pivot is ${pivot}, and ${p} ${p === 1 ? "item is" : "items are"} less than it. Each is swapped forward to position i as the loop meets it, and the last swap puts ${pivot} at position ${p}. The items either side are split, not sorted: ${listText(xs)}.`,
          hints: ["The pivot is the last item.", "Write the list and i after each pass of the loop."],
        },
      );
      const stable = [...values.filter((v) => v < pivot), pivot, ...values.slice(0, -1).filter((v) => v > pivot)];
      return {
        ...item,
        wrong: mistakes(shown, [
          `${listText(stable)} ${p}`,
          `${listText([...values].sort((a, b) => a - b))} ${p}`,
          `${listText(xs)} ${p + 1}`,
          `${listText(values)} ${p}`,
        ]),
      };
    },
  }),
  quick({
    id: "ds.quicksort.worst",
    concept: "ds.quicksort",
    slot: "qk-cost",
    seconds: 45,
    make(rng) {
      const n = rng.int(8, 60);
      const equal = rng.int(0, 1) === 0;
      const value = (n * (n - 1)) / 2;
      const item = number(
        equal
          ? `Quicksort as written in the lesson, with \`xs[j] < pivot\` in its partition, sorts a list of ${n} items that are all equal. How many comparisons does it make?`
          : `Quicksort, with each part's last item as its pivot, sorts a list of ${n} different items that is already sorted. How many comparisons does it make?`,
        value,
        {
          check: `sum(range(${n}))`,
          explanation: `${equal ? "No item is less than an equal pivot, so each pivot lands at the start of its part" : "Each pivot is the largest of its part, so it lands at the end"}, and the next part has one item fewer: ${n - 1} + ${n - 2} + ⋯ + 1 = ${n} × ${n - 1} / 2 = ${value} comparisons.`,
          hints: ["Where does each pivot land?", "Add up m − 1 for parts of every size from n down to 2."],
        },
      );
      return {
        ...item,
        wrong: mistakes(
          String(value),
          [n * n, (n * (n + 1)) / 2, Math.round(n * Math.log2(n)), n - 1, value - n].map(String),
        ),
      };
    },
  }),
  short({
    id: "ds.quicksort.pivots",
    concept: "ds.quicksort",
    slot: "qk-partition",
    seconds: 120,
    make(rng) {
      const values = distinct(rng, rng.int(6, 7), 20);
      const { pivots } = quicksort(values);
      return output(
        lines([
          ...PARTITION,
          "",
          "",
          "def quicksort(xs, lo, hi):",
          "    if lo < hi:",
          "        p = partition(xs, lo, hi)",
          '        print(xs[p], end=" ")',
          "        quicksort(xs, lo, p - 1)",
          "        quicksort(xs, p + 1, hi)",
          "",
          "",
          `xs = ${listText(values)}`,
          "quicksort(xs, 0, len(xs) - 1)",
          "print(xs)",
        ]),
        `${pivots.join(" ")} ${listText([...values].sort((a, b) => a - b))}`,
        {
          explanation: `The first pivot is the last item, ${pivots[0]}. Then the left part is sorted completely, its own pivots first, before the right part is started. Parts of one item are not partitioned, so their items are never printed as pivots: the pivots come out as ${pivots.join(", ")}.`,
          hints: [
            "After each partition, the left part is sorted completely before the right.",
            "Each pivot is the last item of its part as the part stands after the partitions before it.",
          ],
        },
      );
    },
  }),
  slow({
    id: "ds.quicksort.write",
    concept: "ds.quicksort",
    slot: "qk-cost",
    make(rng) {
      const values = distinct(rng, rng.int(7, 9), 40);
      const { comparisons } = quicksort(values);
      return program(
        `Define \`comparisons(xs)\` that sorts a copy of the list \`xs\` by quicksort, with each part's last item as its pivot as in the lesson, and returns how many times it compared an item with a pivot. Then print \`comparisons(${listText(values)})\`.`,
        {
          fileName: "count_quick.py",
          starterCode: "def comparisons(xs):\n    return 0\n",
          tests: `def test_examples():\n    expect_equal(comparisons([]), 0)\n    expect_equal(comparisons([4]), 0)\n    expect_equal(comparisons([2, 1]), 1)\n    expect_equal(comparisons([1, 3, 2]), 2)\n    expect_equal(comparisons(list(range(10))), 45)\n    expect_equal(comparisons([3, 1, 2, 7, 5, 6, 4]), 11)\n\n\ndef test_leaves_the_list_alone():\n    xs = [3, 1, 2]\n    comparisons(xs)\n    expect_equal(xs, [3, 1, 2])\n\n\ndef test_program():\n    expect_equal(output(), ${JSON.stringify(`${comparisons}\n`)})\n`,
        },
        `def comparisons(xs):\n    items = list(xs)\n    made = 0\n\n    def sort(left, right):\n        nonlocal made\n        if left >= right:\n            return\n        pivot_value = items[right]\n        store = left\n        for scan in range(left, right):\n            made += 1\n            if items[scan] < pivot_value:\n                items[store], items[scan] = items[scan], items[store]\n                store += 1\n        items[store], items[right] = items[right], items[store]\n        sort(left, store - 1)\n        sort(store + 1, right)\n\n    sort(0, len(items) - 1)\n    return made\n\n\nprint(comparisons(${listText(values)}))\n`,
        [
          "Partition as in the lesson, adding 1 for every pass of its loop.",
          "Sort a copy, so that the list passed in is left as it was.",
        ],
      );
    },
  }),

  // Selection.
  quick({
    id: "ds.selection.run",
    concept: "ds.selection",
    slot: "sel-select",
    seconds: 55,
    make(rng) {
      const values = distinct(rng, rng.int(7, 9), 40);
      const k = rng.int(1, values.length - 2);
      const sorted = [...values].sort((a, b) => a - b);
      const right = String(sorted[k]);
      const item = output(
        lines([
          ...PARTITION,
          "",
          "",
          "def select(xs, k):",
          "    lo, hi = 0, len(xs) - 1",
          "    while True:",
          "        p = partition(xs, lo, hi)",
          "        if p == k:",
          "            return xs[p]",
          "        if k < p:",
          "            hi = p - 1",
          "        else:",
          "            lo = p + 1",
          "",
          "",
          `print(select(${listText(values)}, ${k}))`,
        ]),
        right,
        {
          explanation: `select returns the item that would be at position ${k} of the sorted list, counting from 0: sorted, the list is ${listText(sorted)}, so ${sorted[k]}, the ${nth(k + 1)} smallest.`,
          hints: ["k is a position in the sorted list, counting from 0.", "Sort the numbers in your head."],
        },
      );
      return {
        ...item,
        wrong: mistakes(right, [sorted[k + 1], sorted[k - 1], values[k], sorted[sorted.length - 1 - k]].map(String)),
      };
    },
  }),
  quick({
    id: "ds.selection.k",
    concept: "ds.selection",
    slot: "sel-select",
    seconds: 45,
    make(rng) {
      const n = rng.int(3, 60) * 2 + 1;
      const kind = rng.pick(["median", "largest", "smallest"] as const);
      const j = rng.int(2, 6);
      const value = kind === "median" ? (n - 1) / 2 : kind === "largest" ? n - j : j - 1;
      const what =
        kind === "median" ? "the median" : kind === "largest" ? `the ${nth(j)} largest` : `the ${nth(j)} smallest`;
      const item = number(
        `Quickselect finds the item at position \`k\` of the sorted list, counting from 0 at the smallest. Which \`k\` finds ${what} of ${n} different numbers?`,
        value,
        {
          check: kind === "median" ? `${n} // 2` : kind === "largest" ? `${n} - ${j}` : `${j} - 1`,
          explanation:
            kind === "median"
              ? `The median has ${(n - 1) / 2} numbers below it and as many above, so it is at position ${value}, which is ${n} // 2.`
              : kind === "largest"
                ? `The largest is at position ${n - 1}, so the ${nth(j)} largest is ${j - 1} below it, at ${value}.`
                : `The smallest is at position 0, so the ${nth(j)} smallest is at ${value}.`,
          hints: ["Positions count from 0 at the smallest.", "Where is the largest of the numbers?"],
        },
      );
      return { ...item, wrong: mistakes(String(value), [value + 1, value - 1, j, n - value].map(String)) };
    },
  }),
  short({
    id: "ds.selection.trace",
    concept: "ds.selection",
    slot: "sel-select",
    seconds: 120,
    make(rng) {
      const values = distinct(rng, rng.int(7, 8), 30);
      const k = rng.int(1, values.length - 2);
      const { positions, found } = select(values, k);
      return output(
        lines([
          ...PARTITION,
          "",
          "",
          "def select(xs, k):",
          "    lo, hi = 0, len(xs) - 1",
          "    while True:",
          "        p = partition(xs, lo, hi)",
          '        print(p, end=" ")',
          "        if p == k:",
          "            return xs[p]",
          "        if k < p:",
          "            hi = p - 1",
          "        else:",
          "            lo = p + 1",
          "",
          "",
          `print(select(${listText(values)}, ${k}))`,
        ]),
        `${positions.join(" ")} ${found}`,
        {
          explanation: `Each partition puts its pivot in its sorted place within the part it splits, and quickselect keeps only the side that holds position ${k}. The pivots land at ${positions.join(", ")}, and the last lands on ${k}: ${found}.`,
          hints: [
            "Each pivot lands after the items of its part that are smaller than it.",
            "After each partition, only the side holding position k is searched.",
          ],
        },
      );
    },
  }),
  slow({
    id: "ds.selection.write",
    concept: "ds.selection",
    slot: "sel-select",
    make(rng) {
      const values = distinct(rng, rng.pick([7, 9, 11]), 60);
      const largest = rng.int(0, 1) === 0;
      const j = rng.int(2, 3);
      const sorted = [...values].sort((a, b) => a - b);
      const answer = largest ? sorted[sorted.length - j] : sorted[(sorted.length - 1) / 2];
      const name = largest ? "kth_largest" : "median";
      const call = largest ? `kth_largest(${listText(values)}, ${j})` : `median(${listText(values)})`;
      return program(
        largest
          ? `Define \`kth_largest(xs, j)\` that returns the \`j\`th largest item of the list \`xs\` (the largest when \`j\` is 1) by quickselect, without sorting. It may rearrange \`xs\`. Then print \`${call}\`.`
          : `Define \`median(xs)\` that returns the median of a list \`xs\` of odd length by quickselect, without sorting. It may rearrange \`xs\`. Then print \`${call}\`.`,
        {
          fileName: largest ? "largest.py" : "median.py",
          starterCode: largest
            ? "def kth_largest(xs, j):\n    return max(xs)\n"
            : "def median(xs):\n    return xs[len(xs) // 2]\n",
          tests: `import builtins
import random


def without_sorting(*args):
    real = builtins.sorted

    def refuse(*a, **k):
        raise AssertionError("${name} sorted the list")

    builtins.sorted = refuse
    try:
        return ${name}(*args)
    finally:
        builtins.sorted = real


def test_examples():
    ${largest ? "expect_equal(without_sorting([4, 9, 1, 7], 1), 9)\n    expect_equal(without_sorting([4, 9, 1, 7], 2), 7)\n    expect_equal(without_sorting([4, 9, 1, 7], 4), 1)\n    expect_equal(without_sorting([5], 1), 5)" : "expect_equal(without_sorting([3, 1, 2]), 2)\n    expect_equal(without_sorting([5]), 5)\n    expect_equal(without_sorting([9, 1, 8, 2, 7]), 7)\n    expect_equal(without_sorting([2, 2, 1]), 2)"}


def test_random():
    rng = random.Random(8)
    for _ in range(40):
        xs = [rng.randint(0, 99) for _ in range(rng.randrange(1, 60, 2))]
        ${largest ? "j = rng.randint(1, len(xs))\n        expect_equal(without_sorting(list(xs), j), sorted(xs)[-j])" : "expect_equal(without_sorting(list(xs)), sorted(xs)[len(xs) // 2])"}


def test_program():
    expect_equal(output(), ${JSON.stringify(`${answer}\n`)})
`,
        },
        `import random


def select(items, k):
    left = 0
    right = len(items) - 1
    while True:
        chosen = random.randint(left, right)
        items[chosen], items[right] = items[right], items[chosen]
        pivot_value = items[right]
        store = left
        for scan in range(left, right):
            if items[scan] < pivot_value:
                items[store], items[scan] = items[scan], items[store]
                store += 1
        items[store], items[right] = items[right], items[store]
        if store == k:
            return items[store]
        if k < store:
            right = store - 1
        else:
            left = store + 1


${largest ? "def kth_largest(xs, j):\n    return select(xs, len(xs) - j)" : "def median(xs):\n    return select(xs, len(xs) // 2)"}


print(${call})
`,
        [
          largest
            ? "The jth largest is at position len(xs) - j of the sorted list."
            : "The median of an odd number of items is at position len(xs) // 2.",
          "Write quickselect, then call it with that position.",
        ],
      );
    },
  }),

  // The lower bound.
  quick({
    id: "ds.sort-lower-bound.bound",
    concept: "ds.sort-lower-bound",
    slot: "lb-bound",
    seconds: 55,
    make(rng) {
      if (rng.int(0, 1) === 0) {
        const n = rng.int(3, 12);
        const f = factorial(n);
        const value = ceilLog2(f);
        const item = number(
          `At least how many comparisons must any comparison sort make on its worst input of ${n} different items? Use $\\lceil \\log_2 ${n}! \\rceil$.`,
          value,
          {
            check: `(__import__("math").factorial(${n}) - 1).bit_length()`,
            explanation: `${n}! = ${f.toLocaleString("en-GB")}, and the smallest power of 2 at least that is 2 to the ${value}, so at least ${value} comparisons.`,
            hints: [`Work out ${n}! first.`, "Find the smallest power of 2 that is at least it."],
          },
        );
        return {
          ...item,
          wrong: mistakes(String(value), [value - 1, value + 1, Math.round(n * Math.log2(n)), n - 1, n].map(String)),
        };
      }
      const k = rng.int(5, 45);
      let n = 1;
      while (ceilLog2(factorial(n + 1)) <= k) n++;
      const item = number(
        `A sort may make at most ${k} yes-or-no comparisons, whatever order its items arrive in. By the lower bound, what is the largest number of different items it could be sure to sort?`,
        n,
        {
          check: `max(m for m in range(1, 30) if (__import__("math").factorial(m) - 1).bit_length() <= ${k})`,
          explanation: `It needs 2 to the ${k} to be at least n!, so that every order can end at a leaf of its own. ${n}! = ${factorial(n).toLocaleString("en-GB")} fits within 2 to the ${k}, but ${n + 1}! = ${factorial(n + 1).toLocaleString("en-GB")} does not.`,
          hints: [
            "k comparisons tell apart at most 2 to the k orders.",
            "Find the largest n with n! at most 2 to the k.",
          ],
        },
      );
      return { ...item, wrong: mistakes(String(n), [n + 1, n - 1, Math.floor(k / 2), k].map(String)) };
    },
  }),
  quick({
    id: "ds.sort-lower-bound.leaves",
    concept: "ds.sort-lower-bound",
    slot: "lb-bound",
    seconds: 45,
    make(rng) {
      const form = rng.pick(["leaves", "orders", "height"] as const);
      if (form === "leaves") {
        const n = rng.int(3, 9);
        const value = factorial(n);
        const item = number(
          `A comparison sort is drawn as a tree of its comparisons, with a leaf wherever it stops. Sorting ${n} different items, at least how many leaves must the tree have?`,
          value,
          {
            check: `__import__("math").factorial(${n})`,
            explanation: `Each of the ${n}! = ${value.toLocaleString("en-GB")} orders the items can arrive in needs different moves to put right, so each must end at a leaf of its own.`,
            hints: [`In how many orders can ${n} different items arrive?`, "Can two orders end at the same leaf?"],
          },
        );
        return { ...item, wrong: mistakes(String(value), [2 ** n, n * n, n, factorial(n - 1)].map(String)) };
      }
      if (form === "orders") {
        const k = rng.int(4, 24);
        const value = 2 ** k;
        const item = number(
          `A sort makes at most ${k} yes-or-no comparisons on any input. At most how many different orders of its items can it tell apart?`,
          value,
          {
            check: `2 ** ${k}`,
            explanation: `Each comparison has two answers, so ${k} comparisons can come out at most 2 to the ${k} = ${value} ways, and orders that get the same answers get the same moves.`,
            hints: [
              "How many ways can one comparison come out? Two comparisons?",
              "Each comparison can double the count.",
            ],
          },
        );
        return { ...item, wrong: mistakes(String(value), [2 * k, value - 1, 2 ** (k + 1), k * k].map(String)) };
      }
      const leaves = rng.int(20, 5000);
      const value = ceilLog2(leaves);
      const item = number(
        `A tree of yes-or-no comparisons has ${leaves.toLocaleString("en-GB")} leaves. At least how many comparisons are on its longest path from the root to a leaf?`,
        value,
        {
          check: `(${leaves} - 1).bit_length()`,
          explanation: `A tree whose longest path has h comparisons has at most 2 to the h leaves, so 2 to the h must be at least ${leaves}. The smallest such h is ${value}.`,
          hints: [
            "h comparisons on every path give at most 2 to the h leaves.",
            `Find the smallest power of 2 that is at least ${leaves}.`,
          ],
        },
      );
      return { ...item, wrong: mistakes(String(value), [value - 1, value + 1, Math.floor(leaves / 2)].map(String)) };
    },
  }),
  short({
    id: "ds.sort-lower-bound.search",
    concept: "ds.sort-lower-bound",
    slot: "lb-bound",
    seconds: 90,
    make(rng) {
      const m = rng.int(20, 5000);
      const value = ceilLog2(m + 1);
      return number(
        `A new value is to go into a sorted list of ${m.toLocaleString("en-GB")} different items, and the only way to learn where is to compare it with items of the list, with a yes-or-no answer each time. By the argument of the lesson, at least how many comparisons must any method be prepared to make?`,
        value,
        {
          check: `(${m + 1} - 1).bit_length()`,
          explanation: `It could go in any of ${m + 1} places: before each item, or after the last. A tree of comparisons needs a leaf for each, and 2 to the ${value} is the smallest power of 2 at least ${m + 1}, so ${value}.`,
          hints: ["How many different places could it go?", "k comparisons can tell apart at most 2 to the k answers."],
        },
      );
    },
  }),
];

export const generators = generated(templates);
