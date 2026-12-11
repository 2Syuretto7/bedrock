import "server-only";
import { proof } from "@/content/make";
import { written } from "@/engine/learn/items";

/** Python for checks: greedy change, the fewest coins worked out amount by amount, and a total of completion times. */
const GREEDY_COINS = (amount: number, coins: number[]) =>
  `__import__("functools").reduce(lambda acc, c: (acc[0] + acc[1] // c, acc[1] % c), sorted(${JSON.stringify(coins)}, reverse=True), (0, ${amount}))[0]`;
const FEWEST_COINS = (amount: number, coins: number[]) =>
  `(lambda a, cs: (lambda best: [best.append(min((best[x - c] + 1 for c in cs if c <= x), default=10 ** 9)) for x in range(1, a + 1)] and best[a])([0]))(${amount}, ${JSON.stringify(coins)})`;
const TOTAL = (lengths: number[]) => `sum(sum(${JSON.stringify(lengths)}[: k + 1]) for k in range(${lengths.length}))`;

/** The questions written for Greedy algorithms, each served as written. */
export const questions = [
  // Greedy algorithms.
  written({
    id: "gr-intervals-out",
    concept: "ds.greedy",
    mode: "fluency",
    difficulty: 0,
    seconds: 75,
    slot: "gr-intervals",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `meetings = [(9, 11), (8, 10), (10, 13), (12, 14), (13, 15), (9, 12), (14, 17), (11, 12)]
kept = []
free_from = 0
for start, end in sorted(meetings, key=lambda m: m[1]):
    if start >= free_from:
        kept.append((start, end))
        free_from = end
print(len(kept), kept[-1])
`,
    },
    key: { kind: "output", expected: "4 (14, 17)" },
    wrong: ["3 (13, 15)", "5 (14, 17)", "4 (13, 15)"],
    explanation:
      "By end time the meetings run (8, 10), (9, 11), (11, 12), (9, 12), (10, 13), (12, 14), (13, 15), (14, 17). It keeps (8, 10), then (11, 12), then (12, 14), which starts as (11, 12) ends, then (14, 17): four, the last ending at 17.",
    hints: ["Sort the meetings by their end.", "Keep a meeting only if it starts once the last kept one has ended."],
  }),
  written({
    id: "gr-meetings-count",
    concept: "ds.greedy",
    mode: "fluency",
    difficulty: 0.5,
    seconds: 75,
    slot: "gr-intervals",
    prompt:
      "One room is wanted for meetings from 1 to 4, 3 to 5, 0 to 6, 5 to 7, 3 to 9, 5 to 9, 6 to 10, 8 to 11, 8 to 12, 2 to 14 and 12 to 16. A meeting may start the moment another ends. What is the most meetings the room can hold?",
    question: { kind: "number" },
    key: { kind: "number", value: 4 },
    wrong: ["3", "5", "11"],
    explanation:
      "Taking the earliest finish each time keeps 1 to 4, then 5 to 7, then 8 to 11, then 12 to 16: four. Earliest finish keeps the most that fit, so no choice holds five.",
    hints: ["Take the meeting that ends first.", "Then the one ending first among those that start after it."],
    check:
      "(lambda ms: (lambda kept: [kept.append(m) for m in sorted(ms, key=lambda m: m[1]) if m[0] >= kept[-1][1]] and len(kept) - 1)([(0, float('-inf'))]))([(1, 4), (3, 5), (0, 6), (5, 7), (3, 9), (5, 9), (6, 10), (8, 11), (8, 12), (2, 14), (12, 16)])",
  }),
  written({
    id: "gr-rule-word",
    concept: "ds.greedy",
    mode: "fluency",
    difficulty: -1,
    seconds: 25,
    slot: "gr-intervals",
    prompt:
      "To keep as many meetings as possible in one room, a greedy algorithm takes meetings one at a time by some rule, keeping each that clashes with none kept. Which rule always keeps the most?",
    question: { kind: "word" },
    key: {
      kind: "word",
      expected: "earliest finish",
      accept: ["earliest end", "ends first", "finishes first", "earliest finish first"],
    },
    wrong: ["earliest start", "shortest", "fewest clashes"],
    explanation:
      "Taking the meeting that ends first leaves the room free as early as possible, and an exchange argument shows some best choice starts with it. Earliest start and shortest first both fail on small examples.",
    hints: ["Which choice leaves the room free soonest?", "A long early meeting defeats one of the other rules."],
  }),
  written({
    id: "gr-coins-greedy",
    concept: "ds.greedy",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 40,
    slot: "gr-more",
    prompt:
      "With coins and notes of 1, 2, 5, 10, 20, 50, 100, 200 and 500 rupees, a shopkeeper gives 388 rupees by handing over the largest that fits, again and again. How many coins and notes is that?",
    question: { kind: "number" },
    key: { kind: "number", value: 8 },
    wrong: ["7", "9", "6"],
    explanation:
      "388 is 200 + 100 + 50 + 20 + 10 + 5 + 2 + 1: eight, one of each but the 500. For these values the largest first always gives the fewest.",
    hints: ["Take 200 first, then see what is left.", "Count every coin and note handed over."],
    check: GREEDY_COINS(388, [1, 2, 5, 10, 20, 50, 100, 200, 500]),
  }),
  written({
    id: "gr-coins-fail",
    concept: "ds.greedy",
    mode: "fluency",
    difficulty: 0,
    seconds: 35,
    slot: "gr-more",
    prompt:
      "A country has coins of 1, 7 and 10. How many coins does greedy change, the largest coin that fits again and again, give for 14?",
    question: { kind: "number" },
    key: { kind: "number", value: 5 },
    wrong: ["2", "4", "3"],
    explanation:
      "Greedy takes 10, leaving 4, which only four 1s can make: five coins. Two 7s would do it with two, so greedy change is not safe with these coins.",
    hints: ["What is left after the largest coin?", "How is the rest made?"],
    check: GREEDY_COINS(14, [1, 7, 10]),
  }),
  written({
    id: "gr-fractional-out",
    concept: "ds.greedy",
    mode: "fluency",
    difficulty: 0.5,
    seconds: 75,
    slot: "gr-more",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `items = [("gold", 4, 80), ("silver", 6, 60), ("bronze", 5, 25)]  # name, kilograms, value
room = 12
value = 0
for name, kilos, worth in sorted(items, key=lambda t: t[2] / t[1], reverse=True):
    take = min(kilos, room)
    value += worth * take / kilos
    room -= take
print(value)
`,
    },
    key: { kind: "output", expected: "150.0" },
    wrong: ["140.0", "165.0", "160.0"],
    explanation:
      "By value per kilogram: gold 20, silver 10, bronze 5. All 4 kg of gold (80) and all 6 kg of silver (60) fit, leaving 2 kg for 2 of bronze's 5 kg, worth 25 × 2 / 5 = 10: 150.0, a float, since / always gives one.",
    hints: ["Work out each item's value per kilogram.", "The last item taken may only partly fit."],
  }),
  written({
    id: "gr-rooms",
    concept: "ds.greedy",
    mode: "reasoning",
    difficulty: 1,
    seconds: 100,
    slot: "gr-more",
    prompt:
      "Meetings run from 9 to 11, 9 to 10, 10 to 12, 11 to 13, 10 to 11, 12 to 14 and 11 to 12, and every one must happen. A meeting may start in a room the moment another ends there. What is the fewest rooms that can hold them all?",
    question: { kind: "number" },
    key: { kind: "number", value: 3 },
    explanation:
      "From 10 to 11 three meetings run at once, 9 to 11, 10 to 12 and 10 to 11, and the same happens from 11 to 12, so at least 3 rooms are needed. Taking meetings by start time and reusing any room that has come free fits them all in 3.",
    hints: ["What is the most meetings going on at one moment?", "No plan can use fewer rooms than that."],
    check:
      "max(sum(1 for s, e in [(9, 11), (9, 10), (10, 12), (11, 13), (10, 11), (12, 14), (11, 12)] if s <= t < e) for t in range(9, 14))",
  }),
  written({
    id: "gr-coins-best",
    concept: "ds.greedy",
    mode: "reasoning",
    difficulty: 1.5,
    seconds: 120,
    slot: "gr-more",
    prompt: "With coins of 1, 6 and 9, what is the fewest coins that make 30?",
    question: { kind: "number" },
    key: { kind: "number", value: 4 },
    explanation:
      "Greedy gives 9, 9, 9, 1, 1 and 1: six coins. But 9 + 9 + 6 + 6 = 30 uses four, and three coins make at most 27, so four is the fewest.",
    hints: ["Greedy change is not safe with these coins.", "What is the most three coins can make?"],
    check: FEWEST_COINS(30, [1, 6, 9]),
  }),
  written({
    id: "gr-shortest-fails",
    concept: "ds.greedy",
    mode: "reasoning",
    difficulty: 1,
    seconds: 100,
    slot: "gr-intervals",
    prompt:
      "Meetings run from 0 to 5, 4 to 7, 6 to 11, 10 to 13 and 12 to 17, and one room is wanted. A greedy rule takes the shortest meeting first, keeping each that clashes with none kept. How many meetings does it keep?",
    question: { kind: "number" },
    key: { kind: "number", value: 2 },
    explanation:
      "The shortest meetings are 4 to 7 and 10 to 13, three hours each, and keeping them blocks 0 to 5, 6 to 11 and 12 to 17, which each clash with one of them: two meetings. Earliest finish keeps 0 to 5, 6 to 11 and 12 to 17: three.",
    hints: ["Which meetings are shortest?", "Which meetings clash with them?"],
    check:
      "(lambda ms: (lambda kept: [kept.append(m) for m in sorted(ms, key=lambda m: (m[1] - m[0], m[0])) if all(m[1] <= a or m[0] >= b for a, b in kept)] and len(kept))([]))([(0, 5), (4, 7), (6, 11), (10, 13), (12, 17)])",
  }),
  written({
    id: "gr-write-rooms",
    concept: "ds.greedy",
    mode: "reasoning",
    difficulty: 1.5,
    slot: "gr-more",
    prompt:
      "Define `rooms_needed(meetings)` that returns the fewest rooms that can hold every meeting in a list of `(start, end)` pairs, where a meeting may start in a room the moment another ends. Take the meetings by start time and keep the end times of the rooms in use in a heap from `heapq`, reusing the room that frees first whenever it is free. Then print `rooms_needed([(9, 11), (9, 10), (10, 12), (11, 13), (10, 11)])` and `rooms_needed([])` on one line.",
    question: {
      kind: "code",
      fileName: "rooms.py",
      starterCode: `import heapq


def rooms_needed(meetings):
    return len(meetings)
`,
      tests: `import random
import time


def test_examples():
    expect_equal(rooms_needed([(1, 2)]), 1)
    expect_equal(rooms_needed([(1, 3), (3, 5)]), 1)
    expect_equal(rooms_needed([(1, 4), (2, 3), (3, 5)]), 2)
    expect_equal(rooms_needed([(0, 10), (1, 9), (2, 8)]), 3)


def test_many_meetings_is_quick():
    rng = random.Random(5)
    meetings = []
    for _ in range(50_000):
        s = rng.randrange(1_000_000)
        meetings.append((s, s + rng.randint(1, 50)))
    start = time.perf_counter()
    rooms = rooms_needed(meetings)
    expect_equal(1 <= rooms <= 10, True)
    expect_equal(time.perf_counter() - start < 2.0, True, "took too long: use a heap")


def test_program():
    expect_equal(output(), "3 0\\n")
`,
    },
    solution: `import heapq


def rooms_needed(meetings):
    frees_at = []
    for begin, finish in sorted(meetings):
        if frees_at and frees_at[0] <= begin:
            heapq.heapreplace(frees_at, finish)
        else:
            heapq.heappush(frees_at, finish)
    return len(frees_at)


print(rooms_needed([(9, 11), (9, 10), (10, 12), (11, 13), (10, 11)]), rooms_needed([]))
`,
    hints: [
      "Sort the meetings by start time.",
      "The heap's smallest end time is the room that frees first.",
      "Reuse it if it is free by the meeting's start; otherwise open a room.",
    ],
  }),

  // Exchange arguments.
  written({
    id: "ex-swap-change",
    concept: "ds.exchange-argument",
    mode: "fluency",
    difficulty: 0.5,
    seconds: 50,
    slot: "ex-swap",
    prompt:
      "Jobs run one after another on one machine, and a job's completion time is when it finishes. Two neighbouring jobs, of 7 minutes and then 3 minutes, swap places; nothing else moves. By how many minutes does the total of all the completion times fall?",
    question: { kind: "number" },
    key: { kind: "number", value: 4 },
    wrong: ["10", "3", "7"],
    explanation:
      "If the pair starts at time s, the first job used to finish at s + 7 and now finishes at s + 3; the second finishes at s + 10 either way. Every other job finishes when it did. So the total falls by 7 − 3 = 4.",
    hints: ["Which completion times change?", "The second of the two finishes at the same time either way."],
    check: "(7 + 10) - (3 + 10)",
  }),
  written({
    id: "ex-total-wait",
    concept: "ds.exchange-argument",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 40,
    slot: "ex-swap",
    prompt:
      "Jobs whose lengths in minutes are 4, 1 and 3 run one after another, in that order, starting at time 0. What is the total of their completion times?",
    question: { kind: "number" },
    key: { kind: "number", value: 17 },
    wrong: ["8", "13", "12"],
    explanation:
      "They finish at 4, 4 + 1 = 5 and 5 + 3 = 8: 4 + 5 + 8 = 17. Running the shortest first, 1, 3, 4, would give 1 + 4 + 8 = 13.",
    hints: ["When does each job finish?", "Add the three finishing times."],
    check: TOTAL([4, 1, 3]),
  }),
  written({
    id: "ex-best-total",
    concept: "ds.exchange-argument",
    mode: "fluency",
    difficulty: 0.5,
    seconds: 60,
    slot: "ex-swap",
    prompt:
      "Jobs whose lengths in minutes are 6, 2, 9, 3 and 1 are to run one after another on one machine, in any order. What is the smallest total of their completion times any order can give?",
    question: { kind: "number" },
    key: { kind: "number", value: 43 },
    wrong: ["72", "21", "61"],
    explanation:
      "Shortest first is best: 1, 2, 3, 6, 9 finish at 1, 3, 6, 12 and 21, which add to 43. In the order given they would add to 72; 21 is only when the last one finishes.",
    hints: ["Which order makes the total smallest?", "List the finishing times in that order and add them."],
    check: TOTAL([1, 2, 3, 6, 9]),
  }),
  written({
    id: "ex-counter-word",
    concept: "ds.exchange-argument",
    mode: "fluency",
    difficulty: -1,
    seconds: 20,
    slot: "ex-counter",
    prompt: "To show that a greedy rule does not always give a best answer, what is enough?",
    question: { kind: "word" },
    key: {
      kind: "word",
      expected: "counterexample",
      accept: ["a counterexample", "counter-example", "one counterexample"],
    },
    wrong: ["exchange argument", "proof by induction", "loop invariant"],
    explanation:
      "One input on which the rule's answer is beaten shows the rule is wrong. An exchange argument or an induction is how a rule is proved right, which needs every input.",
    hints: ["How many inputs must the rule fail on?", "What is one input that breaks a claim called?"],
  }),
  written({
    id: "ex-ratio-first",
    concept: "ds.exchange-argument",
    mode: "fluency",
    difficulty: 0,
    seconds: 40,
    slot: "ex-swap",
    prompt:
      "A bag that takes fractions of items is filled greedily by value per kilogram. The items are tea, 2 kg worth 30; rice, 5 kg worth 40; saffron, 1 kg worth 25; and lentils, 4 kg worth 20. Which item goes in first?",
    question: { kind: "word" },
    key: { kind: "word", expected: "saffron" },
    wrong: ["tea", "rice", "lentils"],
    explanation:
      "Value per kilogram is 25 for saffron, 15 for tea, 8 for rice and 5 for lentils. Saffron is worth the most for each kilogram of room, though rice is worth the most in all.",
    hints: ["Divide each item's value by its weight.", "The largest value in all is not the point."],
    check:
      "max([('tea', 2, 30), ('rice', 5, 40), ('saffron', 1, 25), ('lentils', 4, 20)], key=lambda t: t[2] / t[1])[0]",
  }),
  written({
    id: "ex-knapsack-fail",
    concept: "ds.exchange-argument",
    mode: "reasoning",
    difficulty: 1,
    seconds: 100,
    slot: "ex-counter",
    prompt:
      "A bag holds 10 kg, and items go in whole or not at all: one of 6 kg worth 30, and two of 5 kg worth 20 each. Taking items by value per kilogram, highest first, while they fit, gives some total value. How much more is the best total that fits?",
    question: { kind: "number" },
    key: { kind: "number", value: 10 },
    explanation:
      "The 6 kg item is worth 5 a kilogram, the others 4, so the greedy rule takes it first, and then neither 5 kg item fits: 30. The two 5 kg items fill the bag exactly for 40, which is 10 more. Value per kilogram is safe only when fractions are allowed.",
    hints: ["What does the greedy rule take, and what still fits after it?", "Which items fill the bag best?"],
    check:
      "max(sum(v for w, v in c) for k in range(4) for c in __import__('itertools').combinations([(6, 30), (5, 20), (5, 20)], k) if sum(w for w, v in c) <= 10) - 30",
  }),
  written({
    id: "ex-coin-counter",
    concept: "ds.exchange-argument",
    mode: "reasoning",
    difficulty: 1.5,
    seconds: 150,
    slot: "ex-counter",
    prompt:
      "A country has coins of 1, 5 and 12. What is the smallest amount for which greedy change, the largest coin that fits again and again, uses more coins than it needs to?",
    question: { kind: "number" },
    key: { kind: "number", value: 15 },
    explanation:
      "Below 12, greedy uses 5s and 1s, which is best. 12, 13 and 14 are 12 and some 1s, also best. At 15 greedy gives 12, 1, 1 and 1, four coins, where three 5s make it with three: 15 is the smallest counterexample.",
    hints: ["Check amounts from 12 upwards.", "When could several 5s beat one 12 and some 1s?"],
    check:
      "next(a for a in range(1, 100) if __import__('functools').reduce(lambda acc, c: (acc[0] + acc[1] // c, acc[1] % c), [12, 5, 1], (0, a))[0] > min(i + j + (a - 12 * i - 5 * j) for i in range(a // 12 + 1) for j in range((a - 12 * i) // 5 + 1)))",
  }),
  written({
    id: "ex-weighted",
    concept: "ds.exchange-argument",
    mode: "reasoning",
    difficulty: 1.5,
    seconds: 150,
    slot: "ex-counter",
    prompt:
      "Each meeting now has a value, and the room should hold meetings worth as much as possible in all: 0 to 3 worth 2, 2 to 9 worth 10, 4 to 6 worth 3, 8 to 11 worth 4, and 10 to 12 worth 1. Earliest finish, which ignores value, keeps meetings worth 9. What is the most total value the room can hold?",
    question: { kind: "number" },
    key: { kind: "number", value: 11 },
    explanation:
      "Earliest finish keeps 0 to 3, 4 to 6 and 8 to 11, worth 2 + 3 + 4 = 9. But 2 to 9, worth 10, with 10 to 12, worth 1, makes 11, and no other choice beats it. The exchange argument for earliest finish swaps one meeting for another of possibly lower value, so it no longer holds.",
    hints: ["Try keeping the most valuable meeting.", "What else fits around it?"],
    check:
      "(lambda ms: max(sum(v for s, e, v in c) for k in range(len(ms) + 1) for c in __import__('itertools').combinations(ms, k) if all(a[1] <= b[0] for a, b in zip(sorted(c), sorted(c)[1:]))))([(0, 3, 2), (2, 9, 10), (4, 6, 3), (8, 11, 4), (10, 12, 1)])",
  }),
  written({
    id: "ex-write-swap",
    concept: "ds.exchange-argument",
    mode: "reasoning",
    difficulty: 1,
    slot: "ex-swap",
    prompt:
      "Jobs with the lengths in a list run one after another from time 0. Define `total_completion(lengths)` that returns the total of their completion times, and `improving_swap(lengths)` that returns the first position `i` such that swapping the jobs at `i` and `i + 1` makes that total smaller, or `None` if no such swap exists. Then print `improving_swap([3, 8, 2, 5])` and `improving_swap([1, 2, 2, 7])` on one line.",
    question: {
      kind: "code",
      fileName: "swaps.py",
      starterCode: `def total_completion(lengths):
    return 0


def improving_swap(lengths):
    return None
`,
      tests: `def test_totals():
    expect_equal(total_completion([]), 0)
    expect_equal(total_completion([4, 1, 3]), 17)
    expect_equal(total_completion([1, 3, 4]), 13)


def test_swaps():
    expect_equal(improving_swap([4, 1, 3]), 0)
    expect_equal(improving_swap([1, 4, 3]), 1)
    expect_equal(improving_swap([2, 2]), None)
    expect_equal(improving_swap([5]), None)


def test_leaves_the_list_alone():
    jobs = [9, 1, 5]
    improving_swap(jobs)
    expect_equal(jobs, [9, 1, 5])


def test_program():
    expect_equal(output(), "1 None\\n")
`,
    },
    solution: `def total_completion(lengths):
    clock = 0
    total = 0
    for length in lengths:
        clock += length
        total += clock
    return total


def improving_swap(lengths):
    before = total_completion(lengths)
    for i in range(len(lengths) - 1):
        trial = lengths[:i] + [lengths[i + 1], lengths[i]] + lengths[i + 2 :]
        if total_completion(trial) < before:
            return i
    return None


print(improving_swap([3, 8, 2, 5]), improving_swap([1, 2, 2, 7]))
`,
    hints: [
      "Keep a running clock: each job finishes when the clock reaches the end of it.",
      "Try each neighbouring swap on a copy of the list.",
      "A swap helps exactly when the first of the two jobs is longer.",
    ],
  }),
  written({
    id: "gr-prove",
    concept: "ds.exchange-argument",
    mode: "reasoning",
    difficulty: 1.5,
    slot: "gr-prove",
    ...proof(
      "Jobs of lengths $t_1, \\dots, t_n$ run one after another on one machine from time 0, in some order, and a job's completion time is the time it finishes. Prove that running them in order of length, shortest first, makes the total of the completion times as small as any order can.",
      {
        rubric: [
          {
            criterion: "strategy",
            guide:
              "Uses an exchange of neighbours: takes an order with a longer job just before a shorter one and shows swapping them does not increase the total, or takes a best order and shows it can be made shortest first.",
            concepts: ["ds.exchange-argument"],
          },
          {
            criterion: "justified",
            guide:
              "Works out the effect of the swap: if the pair starts at s, with lengths a > b, the first's completion falls from s + a to s + b, the second's stays s + a + b, and every other job's is unchanged, so the total falls by a − b > 0.",
            concepts: ["ds.exchange-argument"],
          },
          {
            criterion: "cases",
            guide:
              "Deals with equal lengths: swapping two jobs of the same length changes nothing, so every shortest-first order gives the same total.",
            concepts: ["ds.exchange-argument"],
          },
          {
            criterion: "conclusion",
            guide:
              "Concludes properly: a best order exists (finitely many orders), it can have no longer job just before a shorter one, so it is shortest first, and shortest first, whatever the ties, gives that least total.",
            concepts: ["ds.greedy"],
          },
        ],
        solution: [
          "There are finitely many orders, so some order $O$ gives the least total.",
          "Suppose $O$ has a job of length $a$ just before a job of length $b$ with $a > b$, the pair starting at time $s$. Their completion times are $s + a$ and $s + a + b$.",
          "Swapping them makes those $s + b$ and $s + b + a$; every job before the pair and every job after it finishes when it did, since the pair takes $a + b$ either way.",
          "So the swap lowers the total by $a - b > 0$, which is impossible for a best order. Hence $O$ has no longer job just before a shorter one: it runs the jobs shortest first.",
          "Any two shortest-first orders differ only in the order of jobs of equal length, and swapping two neighbours of equal length changes no completion time but theirs, by $a - b = 0$. So every shortest-first order gives the same total as $O$, the least. $\\blacksquare$",
        ].join("\n"),
        anchors: [
          {
            label: "complete",
            answer: [
              "Take a best order. If a longer job a comes just before a shorter job b, starting at time s, they finish at s + a and s + a + b.",
              "Swapped, they finish at s + b and s + a + b, and nothing else changes, so the total drops by a − b > 0. Contradiction.",
              "So a best order has no such pair: it is shortest first.",
              "Jobs of equal length can be swapped without changing anything, so every shortest-first order has that least total.",
            ].join("\n"),
            scores: { strategy: 2, justified: 2, cases: 2, conclusion: 2 },
            failsAt: null,
          },
          {
            label: "right, with ties left out",
            answer: [
              "Suppose an order has a longer job a just before a shorter b. Swapping them changes the first completion time from s + a to s + b and leaves every other the same.",
              "So the total falls by a − b, and any order that is not shortest first can be improved.",
              "So shortest first is best.",
            ].join("\n"),
            scores: { strategy: 2, justified: 2, cases: 0, conclusion: 1 },
            failsAt: null,
          },
          {
            label: "claims the swap helps without working it out",
            answer: [
              "Putting a short job earlier is better because the jobs after it wait less.",
              "So any order can be improved by moving short jobs forward, and shortest first is best.",
            ].join("\n"),
            scores: { strategy: 1, justified: 0, cases: 0, conclusion: 1 },
            failsAt: 1,
            failure: "unjustified-step",
          },
          {
            label: "checks one example",
            answer: [
              "Jobs 4, 1, 3: in that order the total is 4 + 5 + 8 = 17, and shortest first, 1, 3, 4, it is 1 + 4 + 8 = 13.",
              "So shortest first gives the smallest total.",
            ].join("\n"),
            scores: { strategy: 0, justified: 0, cases: 0, conclusion: 0 },
            failsAt: 2,
            failure: "unjustified-step",
          },
        ],
        hints: [
          "Look at two neighbouring jobs, the longer one first.",
          "Which completion times change when they swap?",
          "What about two jobs of the same length?",
        ],
      },
    ),
  }),
];
