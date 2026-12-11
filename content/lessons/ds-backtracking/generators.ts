import "server-only";
import { mistakes } from "@/content/algebra";
import { number, output, program, quick, short, slow } from "@/content/make";
import { generated, type Generator } from "@/engine/learn/items";

const lines = (xs: string[]) => xs.join("\n") + "\n";
const list = (xs: readonly (number | string)[]) =>
  `[${xs.map((x) => (typeof x === "string" ? `'${x}'` : x)).join(", ")}]`;

const fall = (n: number, k: number) => Array.from({ length: k }, (_, i) => n - i).reduce((a, b) => a * b, 1);
const choose = (n: number, k: number) => fall(n, k) / fall(k, k);

/** Subsets in the order a keep-first search finds them. */
function keepFirst<T>(items: readonly T[]): T[][] {
  const out: T[][] = [];
  const go = (i: number, picked: T[]) => {
    if (i === items.length) {
      out.push([...picked]);
      return;
    }
    go(i + 1, [...picked, items[i]]);
    go(i + 1, picked);
  };
  go(0, []);
  return out;
}

function countTotalling(nums: readonly number[], target: number): number {
  return keepFirst(nums).filter((s) => s.reduce((a, b) => a + b, 0) === target).length;
}

const templates: Generator[] = [
  // Backtracking.
  quick({
    id: "ds.backtracking.leaves",
    concept: "ds.backtracking",
    slot: "bk-subsets",
    seconds: 60,
    make(rng) {
      const n = rng.int(5, 10);
      const k = rng.int(2, 4);
      const ordered = rng.int(0, 1) === 1;
      const value = ordered ? fall(n, k) : choose(n, k);
      const item = number(
        ordered
          ? `A backtracking search lists every way to fill ${k} places in order with different items chosen from ${n}, choosing the item for each place from those not yet used. How many full lists does it produce?`
          : `A backtracking search lists every way to choose ${k} of ${n} different items, taking the items only in increasing position so that each selection comes once. How many selections does it produce?`,
        value,
        {
          check: ordered ? `__import__('math').perm(${n}, ${k})` : `__import__('math').comb(${n}, ${k})`,
          explanation: ordered
            ? `The first place has ${n} choices, the next ${n - 1}, and so on for ${k} places: ${value}.`
            : `Each selection is found once, in increasing order of position: ${n} choose ${k} = ${value}.`,
          hints: ordered
            ? ["How many choices has the first place, and the second?", "Multiply the choices at each level."]
            : [
                "Taking items only in increasing position finds each selection once.",
                "Count selections, not orderings.",
              ],
        },
      );
      return {
        ...item,
        wrong: mistakes(String(value), [ordered ? choose(n, k) : fall(n, k), n ** k, value + 1, 2 ** n].map(String)),
      };
    },
  }),
  quick({
    id: "ds.backtracking.order-out",
    concept: "ds.backtracking",
    slot: "bk-subsets",
    seconds: 75,
    make(rng) {
      const letters = rng.shuffle(["p", "q", "r", "s", "t"]).slice(0, rng.int(3, 4));
      const all = keepFirst(letters);
      const k = rng.int(1, all.length - 2);
      const expected = `${all.length} ${list(all[k])}`;
      return {
        ...output(
          lines([
            "out = []",
            "picked = []",
            "",
            "",
            "def choose(i):",
            `    if i == ${letters.length}:`,
            "        out.append(picked[:])",
            "        return",
            `    picked.append("${letters.join("")}"[i])`,
            "    choose(i + 1)",
            "    picked.pop()",
            "    choose(i + 1)",
            "",
            "",
            "choose(0)",
            `print(len(out), out[${k}])`,
          ]),
          expected,
          {
            explanation: `The search keeps each letter before leaving it out, so the subsets come in the order ${all
              .slice(0, k + 2)
              .map((s) => list(s))
              .join(
                ", ",
              )}, …; out[${k}] is ${list(all[k])}, and there are 2 ** ${letters.length} = ${all.length} subsets.`,
            hints: [
              "The keep branch is explored before the leave branch.",
              "List the first few subsets in the order they are found.",
            ],
          },
        ),
        wrong: mistakes(expected, [
          `${all.length} ${list(all[k + 1])}`,
          `${all.length} ${list(all[k - 1] ?? [])}`,
          `${all.length} ${list(all[all.length - 1 - k])}`,
          `${letters.length} ${list(all[k])}`,
        ]),
      };
    },
  }),
  slow({
    id: "ds.backtracking.write",
    concept: "ds.backtracking",
    slot: "bk-subsets",
    make(rng) {
      const items = rng.shuffle(["a", "b", "c", "d", "e", "f"]).slice(0, rng.int(4, 5));
      const k = rng.int(2, 3);
      const picks: string[][] = [];
      const go = (start: number, picked: string[]) => {
        if (picked.length === k) {
          picks.push([...picked]);
          return;
        }
        for (let i = start; i < items.length; i++) go(i + 1, [...picked, items[i]]);
      };
      go(0, []);
      return program(
        `Define \`selections(items, k)\` that returns every way to choose \`k\` of the list's items, each as a list in the order the items come in \`items\`, by backtracking: choose the next item only from those after the last one chosen. The selections come in the order that search finds them. Do not use \`itertools\`. Then print \`selections(${list(items)}, ${k})\`.`,
        {
          fileName: "pick.py",
          starterCode: "def selections(items, k):\n    return [items[:k]]\n",
          tests: `import itertools


def test_examples():
    expect_equal(selections([1, 2, 3], 0), [[]])
    expect_equal(selections([1, 2, 3], 2), [[1, 2], [1, 3], [2, 3]])
    expect_equal(selections([1, 2], 3), [])


def test_matches_combinations():
    items = list(range(10))
    expect_equal(selections(items, 4), [list(c) for c in itertools.combinations(items, 4)])


def test_program():
    expect_equal(output(), ${JSON.stringify(`[${picks.map((p) => list(p)).join(", ")}]\n`)})
`,
        },
        lines([
          "def selections(items, k):",
          "    picks = []",
          "    sel = []",
          "",
          "    def extend(start):",
          "        if len(sel) == k:",
          "            picks.append(sel[:])",
          "            return",
          "        for i in range(start, len(items)):",
          "            sel.append(items[i])",
          "            extend(i + 1)",
          "            sel.pop()",
          "",
          "    extend(0)",
          "    return picks",
          "",
          "",
          `print(selections(${list(items)}, ${k}))`,
        ]),
        [
          "Keep the selection being built, and the position from which the next item may come.",
          "When it has k items, store a copy.",
          "After exploring a choice, pop it before trying the next item.",
        ],
      );
    },
  }),

  // Pruning.
  quick({
    id: "ds.pruning.bound",
    concept: "ds.pruning",
    slot: "pn-cut",
    seconds: 90,
    make(rng) {
      for (;;) {
        const ratios = rng.shuffle([9, 7, 5, 4, 3, 2]).slice(0, 3);
        const items = ratios.map((r) => {
          const w = rng.int(2, 6);
          return [w, r * w] as [number, number];
        });
        const held = rng.int(10, 40);
        const room = rng.int(3, 9);
        const total = items.reduce((t, [w]) => t + w, 0);
        if (room >= total) continue;
        let left = room;
        let bound = held;
        for (const [w, v] of [...items].sort((a, b) => b[1] / b[0] - a[1] / a[0])) {
          const take = Math.min(w, left);
          bound += (v / w) * take;
          left -= take;
        }
        const wholeOnly = held + items.filter(([w]) => w <= room).reduce((best, [, v]) => Math.max(best, v), 0);
        const item = number(
          `In branch and bound for a knapsack, a branch holds value ${held} with ${room} kg of room left. The items still to decide are ${items
            .map(([w, v], i) => `${i === items.length - 1 ? "and " : ""}${w} kg worth ${v}`)
            .join(
              ", ",
            )}. Filling the room greedily by value per kilogram, with fractions allowed, what upper bound does the branch get?`,
          bound,
          {
            check: `(lambda held, room, items: held + __import__('functools').reduce(lambda acc, it: (acc[0] + it[1] * min(it[0], acc[1]) / it[0], acc[1] - min(it[0], acc[1])), sorted(items, key=lambda it: -it[1] / it[0]), (0, room))[0])(${held}, ${room}, ${JSON.stringify(items)})`,
            explanation: `By value per kilogram the items come ${[...items]
              .sort((a, b) => b[1] / b[0] - a[1] / a[0])
              .map(([w, v]) => `${v / w} for the ${w} kg item`)
              .join(
                ", ",
              )}. Filling ${room} kg in that order, the last part as a fraction, adds ${bound - held}, for a bound of ${bound}.`,
            hints: ["Take the items in order of value per kilogram.", "Only the last item taken may be a fraction."],
          },
        );
        return {
          ...item,
          wrong: mistakes(
            String(bound),
            [wholeOnly, bound - held, held + items.reduce((t, [, v]) => t + v, 0), bound + 1].map(String),
          ),
        };
      }
    },
  }),
  quick({
    id: "ds.pruning.columns",
    concept: "ds.pruning",
    slot: "pn-cut",
    seconds: 60,
    make(rng) {
      const n = rng.int(5, 9);
      const k = rng.int(3, n);
      const value = fall(n, k);
      const item = number(
        `A search puts queens in the first ${k} rows of a ${n} by ${n} board, one in each row, and prunes only a column already used, ignoring diagonals. How many ways of filling those ${k} rows does it reach?`,
        value,
        {
          check: `__import__('math').perm(${n}, ${k})`,
          explanation: `Row 0 has ${n} columns to choose from, row 1 has ${n - 1}, and so on for ${k} rows: ${value}, against ${n} ** ${k} = ${n ** k} with no pruning.`,
          hints: ["How many columns are still free in each row?", "Multiply the choices row by row."],
        },
      );
      return { ...item, wrong: mistakes(String(value), [n ** k, choose(n, k), value / n, value * n].map(String)) };
    },
  }),
  short({
    id: "ds.pruning.sums",
    concept: "ds.pruning",
    slot: "pn-cut",
    seconds: 180,
    make(rng) {
      for (;;) {
        const nums = rng.shuffle([2, 3, 4, 5, 6, 7, 8, 9, 11, 12]).slice(0, rng.int(6, 7));
        const target = rng.int(12, 20);
        const value = countTotalling(nums, target);
        if (value < 2) continue;
        return number(`How many subsets of the numbers ${nums.join(", ")} total exactly ${target}?`, value, {
          check: `sum(1 for k in range(${nums.length + 1}) for c in __import__('itertools').combinations(${list(nums)}, k) if sum(c) == ${target})`,
          explanation: `A search that keeps or leaves each number, cutting a branch once its total passes ${target}, finds ${value}: ${keepFirst(
            nums,
          )
            .filter((s) => s.reduce((a, b) => a + b, 0) === target)
            .map((s) => s.join(" + "))
            .join(", ")}.`,
          hints: [
            "Sort the numbers, then try the largest in a subset first.",
            `Cut a branch as soon as its total passes ${target}.`,
          ],
        });
      }
    },
  }),
  slow({
    id: "ds.pruning.write",
    concept: "ds.pruning",
    slot: "pn-cut",
    make(rng) {
      const nums = rng.shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]).slice(0, rng.int(6, 8));
      const target = rng.int(10, 18);
      return program(
        `Define \`count_totalling(nums, target)\` that returns how many subsets of the list \`nums\` of positive whole numbers total exactly \`target\`, counting subsets by position, so [5, 5] has two subsets totalling 5. Decide each number in turn and cut a branch as soon as its total passes \`target\`. Then print \`count_totalling(${list(nums)}, ${target})\`.`,
        {
          fileName: "count.py",
          starterCode: "def count_totalling(nums, target):\n    return 0\n",
          tests: `import time


def test_examples():
    expect_equal(count_totalling([], 0), 1)
    expect_equal(count_totalling([1, 2, 3], 3), 2)
    expect_equal(count_totalling([5, 5], 5), 2)
    expect_equal(count_totalling([4, 6], 3), 0)


def test_cutting_makes_it_quick():
    nums = [1000 + k for k in range(60)] + [1, 2, 3]
    start = time.perf_counter()
    expect_equal(count_totalling(nums, 3), 2)
    expect_equal(time.perf_counter() - start < 2.0, True, "took too long: cut a branch once its total passes the target")


def test_program():
    expect_equal(output(), ${JSON.stringify(`${countTotalling(nums, target)}\n`)})
`,
        },
        lines([
          "def count_totalling(nums, target):",
          "    def ways(k, room):",
          "        if room < 0:",
          "            return 0",
          "        if k == len(nums):",
          "            return 1 if room == 0 else 0",
          "        return ways(k + 1, room - nums[k]) + ways(k + 1, room)",
          "",
          "    return ways(0, target)",
          "",
          "",
          `print(count_totalling(${list(nums)}, ${target}))`,
        ]),
        [
          "Track how much of the target is still to be made.",
          "If that falls below 0, no completion can succeed: return 0 at once.",
          "Count a subset only when every number has been decided.",
        ],
      );
    },
  }),
];

export const generators = generated(templates);
