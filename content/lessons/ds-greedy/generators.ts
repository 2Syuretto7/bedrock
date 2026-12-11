import "server-only";
import { mistakes } from "@/content/algebra";
import { number, output, program, quick, short, slow } from "@/content/make";
import { generated, type Generator } from "@/engine/learn/items";
import type { Rng } from "@/engine/review/random";

const lines = (xs: string[]) => xs.join("\n") + "\n";

type Meeting = [number, number];

const RUPEES = [1, 2, 5, 10, 20, 50, 100, 200, 500];

/** Meetings kept by taking them in the order of `key`, keeping each that clashes with none kept. */
function keep(meetings: readonly Meeting[], key: (m: Meeting) => number): Meeting[] {
  const kept: Meeting[] = [];
  for (const m of [...meetings].sort((x, y) => key(x) - key(y) || x[0] - y[0]))
    if (kept.every(([s, e]) => m[1] <= s || m[0] >= e)) kept.push(m);
  return kept;
}

const shownMeetings = (ms: readonly Meeting[]) => ms.map(([s, e]) => `${s} to ${e}`).join(", ");
const pyMeetings = (ms: readonly Meeting[]) => `[${ms.map(([s, e]) => `(${s}, ${e})`).join(", ")}]`;

function greedyChange(amount: number, coins: readonly number[]): number[] {
  const out: number[] = [];
  for (const c of [...coins].sort((a, b) => b - a))
    while (amount >= c) {
      amount -= c;
      out.push(c);
    }
  return out;
}

function fewestCoins(amount: number, coins: readonly number[]): number {
  const best = [0];
  for (let a = 1; a <= amount; a++) best.push(Math.min(...coins.filter((c) => c <= a).map((c) => best[a - c] + 1)));
  return best[amount];
}

const completion = (lengths: readonly number[]) =>
  lengths.reduce<[number, number]>(([clock, total], t) => [clock + t, total + clock + t], [0, 0])[1];

const totalCheck = (lengths: readonly number[]) =>
  `sum(sum(${JSON.stringify(lengths)}[: k + 1]) for k in range(${lengths.length}))`;

const greedyCheck = (amount: number, coins: readonly number[]) =>
  `__import__("functools").reduce(lambda acc, c: (acc[0] + acc[1] // c, acc[1] % c), sorted(${JSON.stringify(coins)}, reverse=True), (0, ${amount}))[0]`;

const templates: Generator[] = [
  // Greedy algorithms.
  quick({
    id: "ds.greedy.intervals",
    concept: "ds.greedy",
    slot: "gr-intervals",
    seconds: 70,
    make(rng) {
      for (;;) {
        const meetings: Meeting[] = [];
        while (meetings.length < rng.int(6, 7)) {
          const s = rng.int(0, 12);
          const m: Meeting = [s, s + rng.int(1, 5)];
          if (!meetings.some(([a, b]) => a === m[0] && b === m[1])) meetings.push(m);
        }
        const kept = keep(meetings, (m) => m[1]);
        const byStart = keep(meetings, (m) => m[0]).length;
        const byLength = keep(meetings, (m) => m[1] - m[0]).length;
        if (kept.length < 3 || (byStart === kept.length && byLength === kept.length)) continue;
        const value = kept.length;
        const item = number(
          `One room is wanted for meetings from ${shownMeetings(meetings)}. A meeting may start the moment another ends. What is the most meetings the room can hold?`,
          value,
          {
            check: `(lambda ms: (lambda kept: [kept.append(m) for m in sorted(ms, key=lambda m: m[1]) if m[0] >= kept[-1][1]] and len(kept) - 1)([(0, float('-inf'))]))(${pyMeetings(meetings)})`,
            explanation: `Taking the meeting that ends first each time keeps ${shownMeetings(kept)}: ${value}. Earliest finish keeps the most that fit.`,
            hints: ["Take the meeting that ends first.", "Then the one ending first among those starting after it."],
          },
        );
        return {
          ...item,
          wrong: mistakes(String(value), [byStart, byLength, value + 1, value - 1, meetings.length].map(String)),
        };
      }
    },
  }),
  quick({
    id: "ds.greedy.coins",
    concept: "ds.greedy",
    slot: "gr-more",
    seconds: 45,
    make(rng) {
      const amount = rng.int(13, 999);
      const given = greedyChange(amount, RUPEES);
      const value = given.length;
      const item = number(
        `With coins and notes of 1, 2, 5, 10, 20, 50, 100, 200 and 500 rupees, a shopkeeper gives ${amount} rupees by handing over the largest that fits, again and again. How many coins and notes is that?`,
        value,
        {
          check: greedyCheck(amount, RUPEES),
          explanation: `${amount} is ${given.join(" + ")}: ${value}. For these values the largest first always gives the fewest.`,
          hints: ["Take the largest coin or note that fits, then see what is left.", "Count every one handed over."],
        },
      );
      return {
        ...item,
        wrong: mistakes(
          String(value),
          [value + 1, value - 1, new Set(given).size, value + 2].filter((x) => x > 0).map(String),
        ),
      };
    },
  }),
  quick({
    id: "ds.greedy.change-out",
    concept: "ds.greedy",
    slot: "gr-more",
    seconds: 75,
    make(rng) {
      const sets = [
        [1, 3, 4],
        [1, 5, 6, 9],
        [1, 7, 10],
        [1, 5, 10, 25],
        [1, 2, 5, 10],
      ];
      const coins = rng.pick(sets);
      const shuffled = rng.shuffle(coins);
      const amount = rng.int(6, 40);
      const given = greedyChange(amount, coins);
      const best = fewestCoins(amount, coins);
      const shownList = (xs: number[]) => `[${xs.join(", ")}]`;
      const expected = `${shownList(given)} ${given.length}`;
      const ascending = [...given].reverse();
      return {
        ...output(
          lines([
            `coins = ${shownList(shuffled)}`,
            `amount = ${amount}`,
            "given = []",
            "for coin in sorted(coins, reverse=True):",
            "    while amount >= coin:",
            "        given.append(coin)",
            "        amount -= coin",
            "print(given, len(given))",
          ]),
          expected,
          {
            explanation: `Largest first, ${amount} is ${given.join(" + ")}: ${given.length} coins.${best < given.length ? ` The fewest that make it is ${best}, so greedy change is not the best here.` : ""}`,
            hints: [
              "The coins are taken largest first, whatever order the list is in.",
              "Each coin is used as many times as it fits.",
            ],
          },
        ),
        wrong: mistakes(expected, [
          `${shownList(ascending)} ${given.length}`,
          `${shownList(given)} ${given.length + 1}`,
          `${shownList(given.slice(0, -1))} ${given.length - 1}`,
          `${shownList(given)} ${new Set(given).size}`,
        ]),
      };
    },
  }),
  slow({
    id: "ds.greedy.write",
    concept: "ds.greedy",
    slot: "gr-intervals",
    make(rng) {
      if (rng.int(0, 1) === 0) {
        const amount = rng.int(40, 999);
        const given = greedyChange(amount, RUPEES);
        return program(
          `Define \`make_change(amount, coins)\` that returns the list of coins greedy change gives, largest first: the largest coin that fits, again and again. Then print \`make_change(${amount}, [1, 2, 5, 10, 20, 50, 100, 200, 500])\`.`,
          {
            fileName: "change.py",
            starterCode: "def make_change(amount, coins):\n    return []\n",
            tests: `def test_examples():
    expect_equal(make_change(0, [1, 2, 5]), [])
    expect_equal(make_change(9, [5, 1, 2]), [5, 2, 2])
    expect_equal(make_change(6, [1, 3, 4]), [4, 1, 1])


def test_coins_in_any_order():
    expect_equal(make_change(37, [10, 1, 20, 5, 2]), [20, 10, 5, 2])
    expect_equal(len(make_change(10 ** 6, [1, 2, 5, 10])), 10 ** 5)


def test_program():
    expect_equal(output(), ${JSON.stringify(`[${given.join(", ")}]\n`)})
`,
          },
          lines([
            "def make_change(amount, coins):",
            "    given = []",
            "    for coin in sorted(coins, reverse=True):",
            "        given += [coin] * (amount // coin)",
            "        amount %= coin",
            "    return given",
            "",
            "",
            `print(make_change(${amount}, [1, 2, 5, 10, 20, 50, 100, 200, 500]))`,
          ]),
          [
            "Go through the coins from largest to smallest.",
            "amount // coin says how many of each fit, and amount % coin what is left.",
          ],
        );
      }
      const meetings: Meeting[] = [];
      while (meetings.length < 8) {
        const s = rng.int(0, 20);
        const m: Meeting = [s, s + rng.int(1, 6)];
        if (!meetings.some(([a, b]) => a === m[0] && b === m[1])) meetings.push(m);
      }
      const kept = keep(meetings, (m) => m[1]);
      return program(
        `Define \`max_meetings(meetings)\` that returns how many of a list of \`(start, end)\` meetings one room can hold, where a meeting may start the moment another ends, by taking the earliest finish each time. Then print \`max_meetings(${pyMeetings(meetings)})\`.`,
        {
          fileName: "room.py",
          starterCode: "def max_meetings(meetings):\n    return len(meetings)\n",
          tests: `import random
import time


def test_examples():
    expect_equal(max_meetings([]), 0)
    expect_equal(max_meetings([(0, 10), (1, 2), (3, 4)]), 2)
    expect_equal(max_meetings([(1, 3), (3, 5), (5, 7)]), 3)
    expect_equal(max_meetings([(0, 5), (4, 7), (6, 11), (10, 13), (12, 17)]), 3)


def test_many_meetings_is_quick():
    rng = random.Random(1)
    meetings = [(s, s + rng.randint(1, 9)) for s in (rng.randrange(10 ** 6) for _ in range(100_000))]
    start = time.perf_counter()
    expect_equal(max_meetings(meetings) > 0, True)
    expect_equal(time.perf_counter() - start < 2.0, True, "took too long: sort once and make one pass")


def test_program():
    expect_equal(output(), ${JSON.stringify(`${kept.length}\n`)})
`,
        },
        lines([
          "def max_meetings(meetings):",
          "    count = 0",
          "    room_free = float('-inf')",
          "    for begin, finish in sorted(meetings, key=lambda m: m[1]):",
          "        if begin >= room_free:",
          "            count += 1",
          "            room_free = finish",
          "    return count",
          "",
          "",
          `print(max_meetings(${pyMeetings(meetings)}))`,
        ]),
        [
          "Sort the meetings by their end.",
          "Keep a meeting if it starts once the room is free, and note when it frees again.",
        ],
      );
    },
  }),

  // Exchange arguments.
  quick({
    id: "ds.exchange-argument.total",
    concept: "ds.exchange-argument",
    slot: "ex-swap",
    seconds: 55,
    make(rng) {
      const lengths = Array.from({ length: rng.int(4, 5) }, () => rng.int(1, 9));
      const best = rng.int(0, 1) === 0;
      const order = best ? [...lengths].sort((a, b) => a - b) : lengths;
      const value = completion(order);
      const finishes = order.map((_, i) => order.slice(0, i + 1).reduce((a, b) => a + b, 0));
      const item = number(
        best
          ? `Jobs whose lengths in minutes are ${lengths.join(", ")} are to run one after another on one machine, in any order. What is the smallest total of their completion times any order can give?`
          : `Jobs whose lengths in minutes are ${lengths.join(", ")} run one after another, in that order, starting at time 0. What is the total of their completion times?`,
        value,
        {
          check: totalCheck(order),
          explanation: `${best ? "Shortest first is best: " : ""}${order.join(", ")} finish at ${finishes.join(", ")}, which add to ${value}.`,
          hints: [
            best ? "Which order makes the total smallest?" : "When does each job finish?",
            "Add the finishing times.",
          ],
        },
      );
      return {
        ...item,
        wrong: mistakes(
          String(value),
          [
            finishes[finishes.length - 1],
            completion(best ? lengths : [...lengths].sort((a, b) => a - b)),
            completion([...lengths].sort((a, b) => b - a)),
            value + order[0],
          ].map(String),
        ),
      };
    },
  }),
  quick({
    id: "ds.exchange-argument.order-out",
    concept: "ds.exchange-argument",
    slot: "ex-swap",
    seconds: 75,
    make(rng) {
      const names = ["a", "b", "c", "d", "e"].slice(0, rng.int(3, 5));
      const lengths = new Map<string, number>();
      while (lengths.size < names.length) {
        const t = rng.int(1, 12);
        if (![...lengths.values()].includes(t)) lengths.set(names[lengths.size], t);
      }
      const longFirst = rng.int(0, 1) === 1;
      const order = [...names].sort((x, y) => (lengths.get(x)! - lengths.get(y)!) * (longFirst ? -1 : 1));
      const total = completion(order.map((n) => lengths.get(n)!));
      const other = completion([...order].reverse().map((n) => lengths.get(n)!));
      const asGiven = completion(names.map((n) => lengths.get(n)!));
      const last = order[order.length - 1];
      const expected = `${total} ${last}`;
      return {
        ...output(
          lines([
            `jobs = {${names.map((n) => `"${n}": ${lengths.get(n)}`).join(", ")}}`,
            "clock = total = 0",
            `for name in sorted(jobs, key=jobs.get${longFirst ? ", reverse=True" : ""}):`,
            "    clock += jobs[name]",
            "    total += clock",
            "print(total, name)",
          ]),
          expected,
          {
            explanation: `The jobs run ${longFirst ? "longest" : "shortest"} first, ${order.join(", ")}, finishing at ${order
              .map((_, k) => order.slice(0, k + 1).reduce((sum, n) => sum + lengths.get(n)!, 0))
              .join(", ")}, which add up to ${total}; the loop ends on ${last}.`,
            hints: [
              "sorted with key=jobs.get orders the names by their lengths.",
              "total adds up the clock after each job.",
            ],
          },
        ),
        wrong: mistakes(expected, [
          `${other} ${order[0]}`,
          `${other} ${last}`,
          `${asGiven} ${names[names.length - 1]}`,
          `${total} ${order[0]}`,
          `${total + 1} ${last}`,
        ]),
      };
    },
  }),
  quick({
    id: "ds.exchange-argument.swap",
    concept: "ds.exchange-argument",
    slot: "ex-swap",
    seconds: 45,
    make(rng) {
      const a = rng.int(4, 20);
      const b = rng.int(1, a - 1);
      const before = Array.from({ length: rng.int(1, 3) }, () => rng.int(1, 9));
      const value = a - b;
      const item = number(
        `Jobs whose lengths in minutes are ${[...before, a, b].join(", ")} run one after another, in that order, and a job's completion time is when it finishes. The last two, of lengths ${a} and ${b}, swap places. By how many minutes does the total of the completion times fall?`,
        value,
        {
          check: `${totalCheck([...before, a, b])} - ${totalCheck([...before, b, a])}`,
          explanation: `Only the first of the pair finishes at a different time: ${b} ${b === 1 ? "minute" : "minutes"} after the jobs before it instead of ${a}. The second finishes at the same time either way, and the jobs before are untouched, so the total falls by ${a} − ${b} = ${value}.`,
          hints: ["Which completion times change?", "The second of the pair finishes at the same time either way."],
        },
      );
      return { ...item, wrong: mistakes(String(value), [a, b, a + b, value + before[0]].map(String)) };
    },
  }),
  short({
    id: "ds.exchange-argument.counter",
    concept: "ds.exchange-argument",
    slot: "ex-counter",
    seconds: 150,
    make(rng) {
      for (;;) {
        const x = rng.int(3, 9);
        const y = rng.int(x + 2, 25);
        const coins = [1, x, y];
        let first = 0;
        for (let a = 1; a < 80 && first === 0; a++)
          if (greedyChange(a, coins).length > fewestCoins(a, coins)) first = a;
        if (first === 0) continue;
        const best = fewestCoins(first, coins);
        return number(
          `A country has coins of 1, ${x} and ${y}. What is the smallest amount for which greedy change, the largest coin that fits again and again, uses more coins than it needs to?`,
          first,
          {
            check: `(lambda cs: next(a for a in range(1, 200) if __import__("functools").reduce(lambda acc, c: (acc[0] + acc[1] // c, acc[1] % c), sorted(cs, reverse=True), (0, a))[0] > (lambda best: [best.append(min(best[v - c] + 1 for c in cs if c <= v)) for v in range(1, a + 1)] and best[a])([0])))(${JSON.stringify(coins)})`,
            explanation: `For every smaller amount greedy is best. At ${first} it gives ${greedyChange(first, coins).join(", ")}, ${greedyChange(first, coins).length} coins, where ${best} will do: ${first} is the smallest counterexample.`,
            hints: [
              `Start checking from ${y}, where the largest coin first comes into play.`,
              `When could several ${x}s beat one ${y} and some 1s?`,
            ],
          },
        );
      }
    },
  }),
  slow({
    id: "ds.exchange-argument.write",
    concept: "ds.exchange-argument",
    slot: "ex-swap",
    make(rng) {
      if (rng.int(0, 1) === 0) {
        const lengths = Array.from({ length: 6 }, () => rng.int(1, 12));
        const order = lengths.map((_, i) => i).sort((i, j) => lengths[i] - lengths[j] || i - j);
        return program(
          `Jobs have the lengths in a list, numbered by their places in it. Define \`best_order(lengths)\` that returns a pair: the job numbers in the order that makes the total of the completion times smallest, shortest first and equal lengths by number, and that total. Then print \`best_order(${JSON.stringify(lengths).replace(/,/g, ", ")})\`.`,
          {
            fileName: "order.py",
            starterCode: "def best_order(lengths):\n    return (list(range(len(lengths))), 0)\n",
            tests: `def test_examples():
    expect_equal(best_order([]), ([], 0))
    expect_equal(best_order([4, 1, 3]), ([1, 2, 0], 13))
    expect_equal(best_order([2, 2, 1]), ([2, 0, 1], 9))


def test_program():
    expect_equal(output(), ${JSON.stringify(`([${order.join(", ")}], ${completion(order.map((i) => lengths[i]))})\n`)})
`,
          },
          lines([
            "def best_order(lengths):",
            "    order = sorted(range(len(lengths)), key=lambda i: (lengths[i], i))",
            "    clock = total = 0",
            "    for i in order:",
            "        clock += lengths[i]",
            "        total += clock",
            "    return (order, total)",
            "",
            "",
            `print(best_order(${JSON.stringify(lengths).replace(/,/g, ", ")}))`,
          ]),
          ["Sort the job numbers by length, then by number.", "Keep a running clock to add up the completion times."],
        );
      }
      const jobs = Array.from({ length: 5 }, () => [rng.int(1, 9), rng.int(1, 5)] as [number, number]);
      const order = [...jobs].sort((p, q) => p[0] * q[1] - q[0] * p[1]);
      let clock = 0;
      let total = 0;
      for (const [t, w] of order) {
        clock += t;
        total += w * clock;
      }
      const shownJobs = `[${jobs.map(([t, w]) => `(${t}, ${w})`).join(", ")}]`;
      return program(
        `Each job is a pair \`(length, weight)\`, and the cost of an order is the total, over the jobs, of weight times completion time. Swapping neighbours shows that the best order puts a job before the next whenever its length divided by its weight is smaller. Define \`least_weighted_total(jobs)\` that returns the least cost, and print \`least_weighted_total(${shownJobs})\`.`,
        {
          fileName: "weighted.py",
          starterCode: "def least_weighted_total(jobs):\n    return 0\n",
          tests: `from itertools import permutations


def cost(order):
    clock = total = 0
    for length, weight in order:
        clock += length
        total += weight * clock
    return total


def test_examples():
    expect_equal(least_weighted_total([]), 0)
    expect_equal(least_weighted_total([(3, 1), (1, 3)]), 3 + 4)
    expect_equal(least_weighted_total([(2, 2), (2, 1)]), 4 + 4)


def test_against_every_order():
    jobs = [(4, 1), (2, 5), (3, 3), (6, 2), (1, 1)]
    expect_equal(least_weighted_total(jobs), min(cost(p) for p in permutations(jobs)))


def test_program():
    expect_equal(output(), ${JSON.stringify(`${total}\n`)})
`,
        },
        lines([
          "def least_weighted_total(jobs):",
          "    clock = total = 0",
          "    for length, weight in sorted(jobs, key=lambda j: j[0] / j[1]):",
          "        clock += length",
          "        total += weight * clock",
          "    return total",
          "",
          "",
          `print(least_weighted_total(${shownJobs}))`,
        ]),
        [
          "Sort the jobs by length divided by weight.",
          "Keep a running clock, and add weight times the clock as each job finishes.",
        ],
      );
    },
  }),
];

export const generators = generated(templates);
