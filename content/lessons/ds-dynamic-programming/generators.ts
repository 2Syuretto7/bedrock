import "server-only";
import { mistakes } from "@/content/algebra";
import { number, output, program, quick, short, slow } from "@/content/make";
import { generated, type Generator } from "@/engine/learn/items";

const lines = (xs: string[]) => xs.join("\n") + "\n";
const list = (xs: readonly number[]) => `[${xs.join(", ")}]`;

/** Calls and value of the plain recursion f(n) = 1 for n < base, else the sum of f(n − s) over the strides. */
function plain(n: number, strides: readonly number[], base: number): { value: number; calls: number } {
  if (n < base) return { value: 1, calls: 1 };
  let value = 0;
  let calls = 1;
  for (const s of strides) {
    const r = plain(n - s, strides, base);
    value += r.value;
    calls += r.calls;
  }
  return { value, calls };
}

/** Sequences of strides that climb exactly n steps. */
function climbs(n: number, strides: readonly number[]): number {
  const w = [1];
  for (let h = 1; h <= n; h++) w.push(strides.filter((s) => s <= h).reduce((t, s) => t + w[h - s], 0));
  return w[n];
}

/** The fewest coins for an amount, or null when none make it. */
function fewest(amount: number, coins: readonly number[]): number | null {
  const best: (number | null)[] = [0];
  for (let a = 1; a <= amount; a++) {
    const options = coins.filter((c) => c <= a && best[a - c] !== null).map((c) => best[a - c]! + 1);
    best.push(options.length ? Math.min(...options) : null);
  }
  return best[amount];
}

function greedy(amount: number, coins: readonly number[]): number {
  let used = 0;
  for (const c of [...coins].sort((x, y) => y - x)) {
    used += Math.floor(amount / c);
    amount %= c;
  }
  return used;
}

/** Collections of coins that make an amount, each counted once. */
function collections(amount: number, coins: readonly number[]): number {
  const w = [1, ...Array<number>(amount).fill(0)];
  for (const c of coins) for (let a = c; a <= amount; a++) w[a] += w[a - c];
  return w[amount];
}

function lis(xs: readonly number[]): number[] {
  const L: number[] = [];
  xs.forEach((x, i) => L.push(1 + Math.max(0, ...xs.slice(0, i).flatMap((y, j) => (y < x ? [L[j]] : [])))));
  return L;
}

const fewestCheck = (amount: number, coins: readonly number[]) =>
  `(lambda a, cs: (lambda best: [best.append(min([best[x - c] + 1 for c in cs if c <= x and best[x - c] is not None], default=None)) for x in range(1, a + 1)] and best[a])([0]))(${amount}, ${list(coins)})`;
const lisCheck = (xs: readonly number[]) =>
  `(lambda xs: (lambda L: [L.append(1 + max([L[j] for j in range(i) if xs[j] < xs[i]], default=0)) for i in range(len(xs))] and max(L))([]))(${list(xs)})`;
const climbCheck = (n: number, strides: readonly number[]) =>
  `(lambda w: [w.append(sum(w[i - s] for s in ${list(strides)} if s <= i)) for i in range(1, ${n + 1})] and w[${n}])([1])`;
const waysCheck = (amount: number, coins: readonly number[]) =>
  `(lambda a, cs: (lambda w: [[w.__setitem__(x, w[x] + w[x - c]) for x in range(c, a + 1)] for c in cs] and w[a])([1] + [0] * a))(${amount}, ${list(coins)})`;

const SETS = [
  [1, 3, 4],
  [1, 5, 6, 9],
  [1, 7, 10],
  [1, 6, 10],
  [1, 4, 5],
  [2, 5],
  [3, 7],
];

const templates: Generator[] = [
  // Dynamic programming.
  quick({
    id: "ds.dp.calls",
    concept: "ds.dp",
    slot: "dp-memo",
    seconds: 90,
    make(rng) {
      const strides = rng.pick([
        [1, 2],
        [1, 3],
        [2, 3],
        [1, 2, 3],
      ]);
      const base = rng.int(1, 3);
      const n = rng.int(5, strides.length === 3 ? 9 : 12);
      const { value, calls } = plain(n, strides, base);
      const terms = strides.map((s) => `f(n - ${s})`).join(" + ");
      const expected = `${value} ${calls}`;
      const distinct = n - Math.min(...strides.map((s) => base - s)) + 1;
      return {
        ...output(
          lines([
            "calls = [0]",
            "",
            "",
            "def f(n):",
            "    calls[0] += 1",
            `    if n < ${base}:`,
            "        return 1",
            `    return ${terms}`,
            "",
            "",
            `print(f(${n}), calls[0])`,
          ]),
          expected,
          {
            explanation: `f(${n}) is ${value}. Every call adds itself to the calls its children make, so the calls follow their own recurrence, C(n) = 1 + ${strides.map((s) => `C(n − ${s})`).join(" + ")}, with C(n) = 1 below ${base}: ${calls} in all, though only ${distinct} different arguments ever come up.`,
            hints: [
              "Count the calls for the smallest arguments first.",
              "A call that does not return at once makes one call for each stride.",
            ],
          },
        ),
        wrong: mistakes(expected, [
          `${value} ${distinct}`,
          `${value} ${calls - 1}`,
          `${value} ${value}`,
          `${value} ${calls + 1}`,
        ]),
      };
    },
  }),
  quick({
    id: "ds.dp.stairs",
    concept: "ds.dp",
    slot: "dp-table",
    seconds: 75,
    make(rng) {
      const strides = rng.pick([
        [1, 2],
        [1, 3],
        [2, 3],
        [1, 2, 3],
        [1, 4],
        [1, 3, 5],
        [2, 5],
      ]);
      const n = rng.int(6, 12);
      const value = climbs(n, strides);
      const shown =
        strides.length === 2 ? `${strides[0]} or ${strides[1]}` : `${strides[0]}, ${strides[1]} or ${strides[2]}`;
      const item = number(
        `A staircase has ${n} steps, and each stride climbs ${shown} of them. How many different sequences of strides climb exactly to the top?`,
        value,
        {
          check: climbCheck(n, strides),
          explanation: `Split the ways by the last stride: w(n) = ${strides.map((s) => `w(n − ${s})`).join(" + ")}, with w(0) = 1 and nothing below 0. Filled from 0 up, the table reaches ${value} at ${n}.`,
          hints: ["Split the ways by the last stride.", "Fill a table from 0 steps up, with w(0) = 1."],
        },
      );
      return {
        ...item,
        wrong: mistakes(
          String(value),
          [climbs(n - 1, strides), climbs(n + 1, strides), value + 1, value * 2].filter((x) => x > 0).map(String),
        ),
      };
    },
  }),
  slow({
    id: "ds.dp.write",
    concept: "ds.dp",
    slot: "dp-table",
    make(rng) {
      if (rng.int(0, 1) === 0) {
        const costs = Array.from({ length: rng.int(6, 9) }, () => rng.int(1, 20));
        const best = [0, 0];
        for (let i = 2; i <= costs.length; i++)
          best.push(Math.min(best[i - 1] + costs[i - 1], best[i - 2] + costs[i - 2]));
        return program(
          `A staircase has a cost on each step: \`costs[i]\` for step \`i\`. You start on step 0 or step 1, pay the cost of each step you stand on, move up 1 or 2 steps at a time, and finish at the top, just past the last step. Define \`cheapest_climb(costs)\` that returns the least total cost, quickly even for 100,000 steps. Then print \`cheapest_climb(${list(costs)})\`.`,
          {
            fileName: "climb.py",
            starterCode: "def cheapest_climb(costs):\n    return min(costs)\n",
            tests: `import time


def test_examples():
    expect_equal(cheapest_climb([10, 15, 20]), 15)
    expect_equal(cheapest_climb([1, 100, 1, 1, 1, 100, 1, 1, 100, 1]), 6)
    expect_equal(cheapest_climb([5]), 0)


def test_large_is_quick():
    start = time.perf_counter()
    expect_equal(cheapest_climb([1, 2] * 50_000), 50_000)
    expect_equal(time.perf_counter() - start < 2.0, True, "took too long: fill a table")


def test_program():
    expect_equal(output(), ${JSON.stringify(`${best[costs.length]}\n`)})
`,
          },
          lines([
            "def cheapest_climb(costs):",
            "    two_back, one_back = 0, 0",
            "    for i in range(2, len(costs) + 1):",
            "        two_back, one_back = one_back, min(one_back + costs[i - 1], two_back + costs[i - 2])",
            "    return one_back",
            "",
            "",
            `print(cheapest_climb(${list(costs)}))`,
          ]),
          [
            "Let best[i] be the least cost to stand at position i without paying for it yet.",
            "best[0] and best[1] are 0; best[i] comes from best[i − 1] or best[i − 2] plus the step left.",
            "The top is position len(costs).",
          ],
        );
      }
      const n = rng.int(6, 9);
      const edges: [number, number][] = [];
      for (let a = 0; a < n - 1; a++) {
        edges.push([a, a + 1]);
        if (a + 2 < n && rng.int(0, 1)) edges.push([a, a + 2]);
        if (a + 3 < n && rng.int(0, 2) === 0) edges.push([a, a + 3]);
      }
      const paths = [1, ...Array<number>(n - 1).fill(0)];
      for (let v = 1; v < n; v++) paths[v] = edges.filter(([, b]) => b === v).reduce((t, [a]) => t + paths[a], 0);
      return program(
        `A graph has vertices \`0\` to \`n - 1\`, and every edge, a pair \`(a, b)\`, leads from \`a\` to a larger \`b\`. Define \`count_paths(n, edges)\` that returns how many different paths lead from \`0\` to \`n - 1\`, quickly even for 100,000 vertices. Then print \`count_paths(${n}, ${`[${edges.map(([a, b]) => `(${a}, ${b})`).join(", ")}]`})\`.`,
        {
          fileName: "paths.py",
          starterCode: "def count_paths(n, edges):\n    return len(edges)\n",
          tests: `import time


def test_examples():
    expect_equal(count_paths(1, []), 1)
    expect_equal(count_paths(2, []), 0)
    expect_equal(count_paths(4, [(0, 1), (0, 2), (1, 3), (2, 3), (0, 3)]), 3)
    expect_equal(count_paths(4, [(1, 3), (0, 1), (2, 3)]), 1)


def test_large_is_quick():
    n = 100_000
    edges = [(a, a + 1) for a in range(n - 1)] + [(a, a + 2) for a in range(n - 2)]
    start = time.perf_counter()
    expect_equal(count_paths(n, edges) % 10**9, 428746875)
    expect_equal(count_paths(40, edges[:39] + edges[n - 1 : n + 37]), 102334155)
    expect_equal(time.perf_counter() - start < 3.0, True, "took too long: count each vertex once")


def test_program():
    expect_equal(output(), ${JSON.stringify(`${paths[n - 1]}\n`)})
`,
        },
        lines([
          "def count_paths(n, edges):",
          "    into = [[] for _ in range(n)]",
          "    for a, b in edges:",
          "        into[b].append(a)",
          "    paths = [1] + [0] * (n - 1)",
          "    for v in range(1, n):",
          "        paths[v] = sum(paths[a] for a in into[v])",
          "    return paths[n - 1]",
          "",
          "",
          `print(count_paths(${n}, ${`[${edges.map(([a, b]) => `(${a}, ${b})`).join(", ")}]`}))`,
        ]),
        [
          "Every edge leads to a larger vertex, so 0, 1, 2, … is a topological order.",
          "The paths to v add up the paths to each vertex with an edge into v.",
          "Keep, for each vertex, the list of vertices with an edge into it.",
        ],
      );
    },
  }),

  // Dynamic programming on sequences.
  quick({
    id: "ds.dp-sequences.coins",
    concept: "ds.dp-sequences",
    slot: "seq-coins",
    seconds: 60,
    make(rng) {
      for (;;) {
        const coins = rng.pick(SETS);
        const amount = rng.int(8, 40);
        const value = fewest(amount, coins);
        if (value === null) continue;
        const g = greedy(amount, coins);
        const item = number(
          `With coins of ${coins.slice(0, -1).join(", ")} and ${coins.at(-1)}, as many of each as needed, what is the fewest coins that make ${amount} exactly?`,
          value,
          {
            check: fewestCheck(amount, coins),
            explanation: `The table of fewest coins, each amount 1 more than the best amount a coin smaller, reaches ${value} at ${amount}.${g !== value ? ` Greedy change, largest first, would not find it.` : ""}`,
            hints: [
              "Greedy change is not always right with these coins.",
              "Work out the fewest for smaller amounts first.",
            ],
          },
        );
        return {
          ...item,
          wrong: mistakes(String(value), [g, value + 1, value + 2, value - 1].filter((x) => x > 0).map(String)),
        };
      }
    },
  }),
  quick({
    id: "ds.dp-sequences.lis",
    concept: "ds.dp-sequences",
    slot: "seq-lis",
    seconds: 75,
    make(rng) {
      const xs = Array.from({ length: rng.int(9, 11) }, () => rng.int(1, 30));
      const L = lis(xs);
      const value = Math.max(...L);
      const item = number(
        `How many items has the longest increasing subsequence of ${xs.join(", ")}? Each item must be larger than the one before it.`,
        value,
        {
          check: lisCheck(xs),
          explanation: `The longest increasing subsequence ending at each position has ${L.join(", ")} items, so the longest has ${value}.`,
          hints: [
            "Work out, for each position, the longest increasing subsequence ending there.",
            "The answer is the largest of those, not necessarily the last.",
          ],
        },
      );
      return {
        ...item,
        wrong: mistakes(String(value), [L.at(-1)!, value + 1, value - 1, value + 2].filter((x) => x > 0).map(String)),
      };
    },
  }),
  short({
    id: "ds.dp-sequences.ways",
    concept: "ds.dp-sequences",
    slot: "seq-coins",
    seconds: 150,
    make(rng) {
      const coins = rng.pick([
        [1, 2, 5],
        [1, 2, 5, 10],
        [2, 3, 5],
        [1, 3, 4],
        [1, 5, 10],
        [2, 5, 10],
      ]);
      const amount = rng.int(8, 20);
      const value = collections(amount, coins);
      return number(
        `In how many ways can coins of ${coins.slice(0, -1).join(", ")} and ${coins.at(-1)} make ${amount}, counting two ways as the same when they use the same number of each coin?`,
        value,
        {
          check: waysCheck(amount, coins),
          explanation: `With the coins in the outer loop, ways[a] += ways[a − c] counts each collection once, in the order of its coins. After the last coin, ways[${amount}] is ${value}.`,
          hints: [
            "Take the coins one at a time, so each collection is counted once.",
            "After coin c, ways[a] counts the ways using only coins up to c.",
          ],
        },
      );
    },
  }),
  slow({
    id: "ds.dp-sequences.write",
    concept: "ds.dp-sequences",
    slot: "seq-lis",
    make(rng) {
      if (rng.int(0, 1) === 0) {
        const money = Array.from({ length: rng.int(6, 9) }, () => rng.int(1, 40));
        let skip = 0;
        let take = 0;
        for (const m of money) [skip, take] = [Math.max(skip, take), skip + m];
        return program(
          `Houses along a street hold sums of money, \`money[i]\` in house \`i\`, and no two neighbouring houses may both be taken. Define \`best_total(money)\` that returns the most money that can be taken (0 for no houses), quickly even for 100,000 houses. Then print \`best_total(${list(money)})\`.`,
          {
            fileName: "street.py",
            starterCode: "def best_total(money):\n    return sum(money[::2])\n",
            tests: `import time


def test_examples():
    expect_equal(best_total([]), 0)
    expect_equal(best_total([4]), 4)
    expect_equal(best_total([2, 7, 9, 3, 1]), 12)
    expect_equal(best_total([5, 1, 1, 5]), 10)
    expect_equal(best_total([1, 9, 1, 1, 9]), 18)


def test_large_is_quick():
    start = time.perf_counter()
    expect_equal(best_total([3, 1] * 50_000), 150_000)
    expect_equal(time.perf_counter() - start < 2.0, True, "took too long")


def test_program():
    expect_equal(output(), ${JSON.stringify(`${Math.max(skip, take)}\n`)})
`,
          },
          lines([
            "def best_total(money):",
            "    left, taken = 0, 0",
            "    for m in money:",
            "        left, taken = max(left, taken), left + m",
            "    return max(left, taken)",
            "",
            "",
            `print(best_total(${list(money)}))`,
          ]),
          [
            "Taking every other house is not always best.",
            "Keep two numbers: the best so far leaving the last house, and the best taking it.",
            "Taking a house can only build on the best that left the house before.",
          ],
        );
      }
      const coins = rng.pick([
        [1, 2, 5],
        [2, 3, 7],
        [1, 5, 10, 25],
        [3, 4, 5],
      ]);
      const amount = rng.int(10, 30);
      return program(
        `Define \`count_change(amount, coins)\` that returns the number of ways the coins in the list \`coins\` can make \`amount\`, as many of each as needed, counting two ways as the same when they use the same number of each coin (1 way for an amount of 0). It must be quick for amounts in the thousands. Then print \`count_change(${amount}, ${list(coins)})\`.`,
        {
          fileName: "change.py",
          starterCode: "def count_change(amount, coins):\n    return 0\n",
          tests: `import time


def test_examples():
    expect_equal(count_change(0, [1, 2]), 1)
    expect_equal(count_change(4, [1, 2]), 3)
    expect_equal(count_change(3, [2]), 0)
    expect_equal(count_change(10, [5, 2, 3]), 4)


def test_large_is_quick():
    start = time.perf_counter()
    expect_equal(count_change(1000, [1, 2, 5, 10, 20, 50, 100, 200]), 321335886)
    expect_equal(time.perf_counter() - start < 2.0, True, "took too long: fill one table")


def test_program():
    expect_equal(output(), ${JSON.stringify(`${collections(amount, coins)}\n`)})
`,
        },
        lines([
          "def count_change(amount, coins):",
          "    counts = [1] + [0] * amount",
          "    for coin in coins:",
          "        for total in range(coin, amount + 1):",
          "            counts[total] += counts[total - coin]",
          "    return counts[amount]",
          "",
          "",
          `print(count_change(${amount}, ${list(coins)}))`,
        ]),
        [
          "Counting orders counts 1 + 2 and 2 + 1 twice.",
          "Take the coins one at a time in the outer loop.",
          "After each coin, counts[t] holds the ways using only the coins so far.",
        ],
      );
    },
  }),
];

export const generators = generated(templates);
