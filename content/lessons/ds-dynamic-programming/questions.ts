import "server-only";
import { proof } from "@/content/make";
import { written } from "@/engine/learn/items";

/** The questions written for Dynamic programming, each served as written. */
export const questions = [
  // Dynamic programming.
  written({
    id: "dp-calls-out",
    concept: "ds.dp",
    mode: "fluency",
    difficulty: 0.3,
    seconds: 75,
    slot: "dp-memo",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `calls = [0]


def fib(n):
    calls[0] += 1
    if n < 2:
        return n
    return fib(n - 1) + fib(n - 2)


print(fib(10), calls[0])
`,
    },
    key: { kind: "output", expected: "55 177" },
    wrong: ["55 11", "55 89", "55 55"],
    explanation:
      "fib(10) is 55. The calls C(n) satisfy C(0) = C(1) = 1 and C(n) = 1 + C(n − 1) + C(n − 2), which gives 1, 1, 3, 5, 9, 15, 25, 41, 67, 109, 177: the same small arguments are worked out again and again.",
    hints: [
      "Count the calls for small n first: fib(2) makes 3.",
      "Each call adds itself to the calls of its two children.",
    ],
  }),
  written({
    id: "dp-memo-calls",
    concept: "ds.dp",
    mode: "fluency",
    difficulty: 0.5,
    seconds: 75,
    slot: "dp-memo",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `memo = {}
calls = [0]


def fib(n):
    calls[0] += 1
    if n in memo:
        return memo[n]
    memo[n] = n if n < 2 else fib(n - 1) + fib(n - 2)
    return memo[n]


print(fib(30), calls[0])
`,
    },
    key: { kind: "output", expected: "832040 59" },
    wrong: ["832040 31", "832040 30", "832040 1664079"],
    explanation:
      "Each n from 30 down to 2 is worked out once, calling fib(n − 1), which is new, and fib(n − 2), which is then in the memo. That is the first call, 29 calls that go deeper, and 29 that are lookups: 1 + 29 + 29 = 59.",
    hints: [
      "Which calls find their answer already in memo?",
      "fib(n − 1) is worked out first, so fib(n − 2) is always waiting.",
    ],
  }),
  written({
    id: "dp-table-out",
    concept: "ds.dp",
    mode: "fluency",
    difficulty: 0.3,
    seconds: 60,
    slot: "dp-table",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `ways = [1, 1, 2]
for n in range(3, 8):
    ways.append(ways[n - 1] + ways[n - 2] + ways[n - 3])
print(ways[-1], len(ways))
`,
    },
    key: { kind: "output", expected: "44 8" },
    wrong: ["24 8", "44 7", "81 8"],
    explanation:
      "Each entry is the sum of the three before it: 1, 1, 2, 4, 7, 13, 24, 44. The list then has 8 entries, the last 44: the ways to climb 7 stairs taking 1, 2 or 3 at a time.",
    hints: ["Write the list out entry by entry.", "range(3, 8) appends five entries to the three there."],
  }),
  written({
    id: "dp-subproblems",
    concept: "ds.dp",
    mode: "fluency",
    difficulty: 0.3,
    seconds: 45,
    slot: "dp-memo",
    prompt:
      "A memoised `fewest(amount)` works out the fewest coins for an amount from the fewest for the amount less each coin, with coins of 1, 3 and 4. How many different amounts does `fewest(100)` work out an answer for, 100 and 0 included?",
    question: { kind: "number" },
    key: { kind: "number", value: 101 },
    wrong: ["100", "300", "34"],
    explanation:
      "Taking off coins of 1 again and again reaches every amount from 100 down to 0, and the memo works each out once: 101 subproblems.",
    hints: ["Which amounts can be reached from 100 by taking coins off?", "Count 0 as well."],
  }),
  written({
    id: "dp-time",
    concept: "ds.dp",
    mode: "fluency",
    difficulty: 0.5,
    seconds: 45,
    slot: "dp-table",
    prompt:
      "A table of the fewest coins is filled for every amount from 1 to 1,000, with 8 kinds of coin. Each cell looks at the cell a coin smaller once for each coin that fits, and every coin fits from amount 50 up. Roughly how many looks is that, to the nearest thousand?",
    question: { kind: "number" },
    key: { kind: "number", value: 8000 },
    wrong: ["1000", "1008", "125"],
    explanation:
      "The time is the number of subproblems times the work for each: about 1,000 amounts times 8 coins, 8,000 looks. A few small amounts look at fewer coins, which does not change the nearest thousand.",
    hints: ["How many cells are there?", "How much work does each cell take?"],
  }),
  written({
    id: "dp-calls-calc",
    concept: "ds.dp",
    mode: "reasoning",
    difficulty: 1,
    seconds: 120,
    slot: "dp-memo",
    prompt:
      "The plain recursive `fib(n)`, which returns `n` when `n < 2` and otherwise `fib(n - 1) + fib(n - 2)`, is called as `fib(15)`. How many calls does it make in all, the first one included?",
    question: { kind: "number" },
    key: { kind: "number", value: 1973 },
    explanation:
      "The calls C(n) satisfy C(0) = C(1) = 1 and C(n) = 1 + C(n − 1) + C(n − 2). Running it up gives 1, 1, 3, 5, 9, 15, 25, 41, 67, 109, 177, 287, 465, 753, 1219, 1973: in fact C(n) = 2F(n + 1) − 1, and F(16) = 987.",
    hints: ["Write the number of calls as a recurrence.", "C(n) = 1 + C(n − 1) + C(n − 2), with C(0) = C(1) = 1."],
    check: "(lambda c: [c.append(1 + c[-1] + c[-2]) for _ in range(14)] and c[15])([1, 1])",
  }),
  written({
    id: "dp-stairs-calc",
    concept: "ds.dp",
    mode: "reasoning",
    difficulty: 1,
    seconds: 120,
    slot: "dp-table",
    prompt:
      "A staircase has 12 steps, and each stride climbs 1, 3 or 5 of them. How many different sequences of strides climb exactly to the top?",
    question: { kind: "number" },
    key: { kind: "number", value: 116 },
    explanation:
      "Let w(n) count the ways to climb n steps: the last stride is 1, 3 or 5, so w(n) = w(n − 1) + w(n − 3) + w(n − 5), with w(0) = 1 and nothing for negative n. For n from 0 to 12 the table runs 1, 1, 1, 2, 3, 5, 8, 12, 19, 30, 47, 74, 116, so w(12) = 116.",
    hints: ["Split the ways by the last stride.", "w(n) = w(n − 1) + w(n − 3) + w(n − 5), with w(0) = 1."],
    check: "(lambda w: [w.append(sum(w[i - s] for s in (1, 3, 5) if s <= i)) for i in range(1, 13)] and w[12])([1])",
  }),
  written({
    id: "dp-memo-count",
    concept: "ds.dp",
    mode: "reasoning",
    difficulty: 0.8,
    seconds: 90,
    slot: "dp-memo",
    prompt:
      "A memoised `fib(n)` checks its dictionary at the start of every call, returns the stored answer if there is one, and otherwise works out `fib(n - 1)` and then `fib(n - 2)` and stores the result. How many calls, the first included, does `fib(40)` make on an empty dictionary?",
    question: { kind: "number" },
    key: { kind: "number", value: 79 },
    explanation:
      "fib(40) down to fib(2) each make two calls, one that goes deeper and one that finds its answer stored, and fib(1) and fib(0) make none. That is 1 + 2 × 39 = 79.",
    hints: ["Which arguments are worked out, and which looked up?", "Every n from 40 to 2 makes exactly two calls."],
    check:
      "(lambda memo, calls: (lambda f: (f(f, 40), calls[0])[1])(lambda f, n: (calls.__setitem__(0, calls[0] + 1), memo[n] if n in memo else memo.setdefault(n, n if n < 2 else f(f, n - 1) + f(f, n - 2)))[1]))({}, [0])",
  }),
  written({
    id: "dp-paths-dag",
    concept: "ds.dp",
    mode: "reasoning",
    difficulty: 1,
    seconds: 150,
    slot: "dp-table",
    prompt:
      "A graph has vertices 0 to 7 and edges, each with a direction, 0 → 1, 0 → 2, 1 → 3, 2 → 3, 1 → 4, 3 → 5, 4 → 5, 3 → 6, 2 → 6, 5 → 7, 6 → 7 and 4 → 7. How many different paths lead from 0 to 7?",
    question: { kind: "number" },
    key: { kind: "number", value: 7 },
    explanation:
      "The paths into a vertex are the paths into each vertex with an edge to it, added up. In topological order: 0 has 1, 1 has 1, 2 has 1, 3 has 2, 4 has 1, 5 has 2 + 1 = 3, 6 has 2 + 1 = 3, and 7 has 3 + 3 + 1 = 7.",
    hints: [
      "Count the paths to each vertex, taking the vertices in an order where every edge points forward.",
      "The paths to a vertex add up the paths to the vertices with an edge into it.",
    ],
    check:
      "(lambda edges: (lambda p: [p.__setitem__(v, sum(p[a] for a, b in edges if b == v)) for v in range(1, 8)] and p[7])([1] + [0] * 7))([(0, 1), (0, 2), (1, 3), (2, 3), (1, 4), (3, 5), (4, 5), (3, 6), (2, 6), (5, 7), (6, 7), (4, 7)])",
  }),
  written({
    id: "dp-write-ways",
    concept: "ds.dp",
    mode: "reasoning",
    difficulty: 1.2,
    slot: "dp-table",
    prompt:
      "Define `count_ways(n, strides)` that returns how many different sequences of strides, each a length from the list `strides`, climb exactly `n` steps (1 way for `n = 0`). It must be quick for `n` in the hundreds, so remember answers or fill a table. Then print `count_ways(10, [1, 2, 3])` and `count_ways(7, [2, 4])` on one line.",
    question: {
      kind: "code",
      fileName: "stairs.py",
      starterCode: `def count_ways(n, strides):
    if n == 0:
        return 1
    return sum(count_ways(n - s, strides) for s in strides if s <= n)
`,
      tests: `import time


def test_examples():
    expect_equal(count_ways(0, [1, 2]), 1)
    expect_equal(count_ways(4, [1, 2]), 5)
    expect_equal(count_ways(5, [2]), 0)
    expect_equal(count_ways(6, [3, 2]), 2)


def test_large_is_quick():
    start = time.perf_counter()
    expect_equal(count_ways(300, [1, 2]), 359579325206583560961765665172189099052367214309267232255589801)
    expect_equal(count_ways(200, [1, 2, 3]) > 10 ** 50, True)
    expect_equal(time.perf_counter() - start < 1.0, True, "took too long: work out each n only once")


def test_program():
    expect_equal(output(), "274 0\\n")
`,
    },
    solution: `def count_ways(n, strides):
    counts = [1]
    for height in range(1, n + 1):
        counts.append(sum(counts[height - s] for s in strides if s <= height))
    return counts[n]


print(count_ways(10, [1, 2, 3]), count_ways(7, [2, 4]))
`,
    hints: [
      "The starter code is right but works out the same n again and again.",
      "Fill a list counts where counts[h] is the ways to climb h steps.",
      "counts[h] adds counts[h − s] for every stride s that fits.",
    ],
  }),
  written({
    id: "dp-prove",
    concept: "ds.dp",
    mode: "reasoning",
    difficulty: 1.5,
    slot: "dp-prove",
    ...proof(
      "The plain recursive Fibonacci function returns $n$ for $n < 2$ and otherwise calls itself on $n - 1$ and on $n - 2$. Let $C(n)$ be the number of calls that working out its value for $n$ makes, the first call included, and let $F$ be the Fibonacci numbers, $F(0) = 0$, $F(1) = 1$, $F(n) = F(n - 1) + F(n - 2)$. Prove that $C(n) = 2F(n + 1) - 1$ for every $n \\ge 0$.",
      {
        rubric: [
          {
            criterion: "definitions",
            guide:
              "Writes the recurrence for the calls: C(0) = C(1) = 1, since those calls make no others, and C(n) = 1 + C(n − 1) + C(n − 2) for n ≥ 2, the call itself and the calls its two children make.",
            concepts: ["ds.dp"],
          },
          {
            criterion: "strategy",
            guide:
              "Uses strong induction, or ordinary induction on a pair of consecutive values, since each case rests on the two before it; checks both base cases, n = 0 and n = 1.",
            concepts: ["dm.strong-induction"],
          },
          {
            criterion: "justified",
            guide:
              "Carries out the step: 1 + (2F(n) − 1) + (2F(n − 1) − 1) = 2(F(n) + F(n − 1)) − 1 = 2F(n + 1) − 1, naming the Fibonacci recurrence at the last equality.",
            concepts: ["ds.dp"],
          },
          {
            criterion: "conclusion",
            guide: "Concludes that the formula holds for every n ≥ 0 by strong induction.",
            concepts: ["dm.strong-induction"],
          },
        ],
        solution: [
          "A call with $n < 2$ makes no further calls, so $C(0) = C(1) = 1$. A call with $n \\ge 2$ is one call plus all the calls made for $n - 1$ and for $n - 2$, so $C(n) = 1 + C(n - 1) + C(n - 2)$.",
          "Base cases: $2F(1) - 1 = 1 = C(0)$ and $2F(2) - 1 = 1 = C(1)$.",
          "Step: let $n \\ge 2$ and suppose the formula holds for every smaller value. Then $C(n) = 1 + (2F(n) - 1) + (2F(n - 1) - 1) = 2\\big(F(n) + F(n - 1)\\big) - 1$.",
          "By the Fibonacci recurrence $F(n) + F(n - 1) = F(n + 1)$, so $C(n) = 2F(n + 1) - 1$.",
          "By strong induction the formula holds for every $n \\ge 0$. $\\blacksquare$",
        ].join("\n"),
        anchors: [
          {
            label: "complete",
            answer: [
              "C(0) = C(1) = 1, and for n ≥ 2, C(n) = 1 + C(n − 1) + C(n − 2).",
              "Base: 2F(1) − 1 = 1 and 2F(2) − 1 = 1.",
              "Assume it for all values below n ≥ 2. C(n) = 1 + 2F(n) − 1 + 2F(n − 1) − 1 = 2(F(n) + F(n − 1)) − 1 = 2F(n + 1) − 1.",
              "So it holds for all n by strong induction.",
            ].join("\n"),
            scores: { definitions: 2, strategy: 2, justified: 2, conclusion: 2 },
            failsAt: null,
          },
          {
            label: "one base case only",
            answer: [
              "C(n) = 1 + C(n − 1) + C(n − 2), and C(0) = 1 = 2F(1) − 1.",
              "If it holds below n then C(n) = 1 + 2F(n) − 1 + 2F(n − 1) − 1 = 2F(n + 1) − 1.",
              "So it holds for every n.",
            ].join("\n"),
            scores: { definitions: 1, strategy: 1, justified: 2, conclusion: 1 },
            failsAt: 2,
            failure: "missing-case",
          },
          {
            label: "checks values",
            answer: [
              "C(0) = 1, C(1) = 1, C(2) = 3, C(3) = 5, C(4) = 9, and 2F(n + 1) − 1 gives 1, 1, 3, 5, 9.",
              "The pattern continues, so C(n) = 2F(n + 1) − 1.",
            ].join("\n"),
            scores: { definitions: 1, strategy: 0, justified: 0, conclusion: 0 },
            failsAt: 2,
            failure: "unjustified-step",
          },
          {
            label: "algebra slip",
            answer: [
              "C(0) = C(1) = 1 and C(n) = 1 + C(n − 1) + C(n − 2) for n ≥ 2. Both base cases match 2F(n + 1) − 1.",
              "Assuming the formula below n, C(n) = 1 + 2F(n) + 2F(n − 1) − 1 = 2F(n + 1).",
              "So C(n) = 2F(n + 1) − 1 for all n by strong induction.",
            ].join("\n"),
            scores: { definitions: 2, strategy: 2, justified: 0, conclusion: 1 },
            failsAt: 2,
            failure: "non-sequitur",
          },
        ],
        hints: [
          "Write C(n) in terms of C(n − 1) and C(n − 2).",
          "Each case rests on the two before it, so check two base cases.",
          "Substitute the formula for the two smaller cases and use F(n) + F(n − 1) = F(n + 1).",
        ],
      },
    ),
  }),

  // Dynamic programming on sequences.
  written({
    id: "seq-coins-out",
    concept: "ds.dp-sequences",
    mode: "fluency",
    difficulty: 0.5,
    seconds: 75,
    slot: "seq-coins",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `coins = [1, 5, 6, 9]
best = [0]
for a in range(1, 14):
    best.append(1 + min(best[a - c] for c in coins if c <= a))
print(best[11], best[13])
`,
    },
    key: { kind: "output", expected: "2 3" },
    wrong: ["3 3", "2 2", "3 5"],
    explanation:
      "11 is 5 + 6, two coins, where greedy would take 9 + 1 + 1. 13 cannot be made with two (13 − 9 = 4, 13 − 6 = 7, 13 − 5 = 8 and 13 − 1 = 12 are not coins), but 6 + 6 + 1 makes it with three.",
    hints: ["Which pairs of coins make 11?", "Can any two coins make 13?"],
  }),
  written({
    id: "seq-ways-out",
    concept: "ds.dp-sequences",
    mode: "fluency",
    difficulty: 0.5,
    seconds: 75,
    slot: "seq-coins",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `ways = [1] + [0] * 5
for a in range(1, 6):
    for c in [1, 2]:
        if c <= a:
            ways[a] += ways[a - c]
print(ways[5])
`,
    },
    key: { kind: "output", expected: "8" },
    wrong: ["3", "5", "13"],
    explanation:
      "With the amounts in the outer loop, ways[a] adds the ways for a − 1 and a − 2 whatever came before, so it counts orders: 1, 1, 2, 3, 5, 8. The 3 collections of 1s and 2s that make 5 are counted as 8 sequences.",
    hints: ["Write ways out for a = 1 to 5.", "Does this count 1 + 2 and 2 + 1 once or twice?"],
  }),
  written({
    id: "seq-lis-len",
    concept: "ds.dp-sequences",
    mode: "fluency",
    difficulty: 0.5,
    seconds: 60,
    slot: "seq-lis",
    prompt:
      "How many items has the longest increasing subsequence of 3, 1, 4, 1, 5, 9, 2, 6, 5, 3, 5? Each item must be larger than the one before it.",
    question: { kind: "number" },
    key: { kind: "number", value: 4 },
    wrong: ["5", "3", "6"],
    explanation:
      "1, 4, 5, 9 and 1, 2, 3, 5 have four items. Five would need an increasing run through five of the values, and working out L[i] for each position shows no position ends one longer than 4.",
    hints: [
      "Work out, for each position, the longest increasing subsequence ending there.",
      "Each is 1 more than the best at an earlier, smaller item.",
    ],
    check:
      "(lambda xs: (lambda L: [L.append(1 + max([L[j] for j in range(i) if xs[j] < xs[i]], default=0)) for i in range(len(xs))] and max(L))([]))([3, 1, 4, 1, 5, 9, 2, 6, 5, 3, 5])",
  }),
  written({
    id: "seq-lis-out",
    concept: "ds.dp-sequences",
    mode: "fluency",
    difficulty: 0.8,
    seconds: 90,
    slot: "seq-lis",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `xs = [5, 2, 8, 6, 3, 6, 9, 7]
L = []
for i in range(len(xs)):
    L.append(1 + max([L[j] for j in range(i) if xs[j] < xs[i]], default=0))
print(L)
`,
    },
    key: { kind: "output", expected: "[1, 1, 2, 2, 2, 3, 4, 4]" },
    wrong: ["[1, 1, 2, 2, 2, 3, 4, 5]", "[1, 1, 2, 3, 2, 3, 4, 4]", "[1, 2, 3, 3, 3, 4, 5, 5]"],
    explanation:
      "5 and 2 start alone. 8, 6 and 3 each follow one smaller item, 2. The second 6 follows 2, 3, so 3. 9 follows 2, 3, 6, so 4, and 7 follows 2, 3, 6 too, so 4.",
    hints: [
      "L[i] is the longest increasing subsequence that ends at xs[i].",
      "Look only at earlier items smaller than xs[i].",
    ],
  }),
  written({
    id: "seq-bst-count",
    concept: "ds.dp-sequences",
    mode: "fluency",
    difficulty: 0.5,
    seconds: 60,
    slot: "seq-lis",
    prompt: "How many different binary search trees hold the keys 1, 2, 3, 4 and 5?",
    question: { kind: "number" },
    key: { kind: "number", value: 42 },
    wrong: ["120", "32", "14"],
    explanation:
      "With T(0) = 1, T(1) = 1, T(2) = 2, T(3) = 5 and T(4) = 14, choosing each root in turn gives T(5) = T(0)T(4) + T(1)T(3) + T(2)T(2) + T(3)T(1) + T(4)T(0) = 14 + 5 + 4 + 5 + 14 = 42.",
    hints: ["Choose the root, then a search tree on each side.", "T(n) adds T(k − 1) T(n − k) over the roots k."],
  }),
  written({
    id: "seq-house-out",
    concept: "ds.dp-sequences",
    mode: "fluency",
    difficulty: 0.8,
    seconds: 75,
    slot: "seq-lis",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `money = [6, 7, 1, 30, 8, 2, 4]
skip, take = 0, 0
for m in money:
    skip, take = max(skip, take), skip + m
print(max(skip, take))
`,
    },
    key: { kind: "output", expected: "41" },
    wrong: ["40", "45", "58"],
    explanation:
      "skip is the best so far leaving the last house, take the best taking it, which must have left the one before. The best with no two neighbours is 7 + 30 + 4 = 41.",
    hints: [
      "take can only build on skip, never on take.",
      "Try a few choices with no two neighbours: which is largest?",
    ],
  }),
  written({
    id: "seq-coins-calc",
    concept: "ds.dp-sequences",
    mode: "reasoning",
    difficulty: 1,
    seconds: 90,
    slot: "seq-coins",
    prompt: "With coins of 1, 5, 10, 21 and 25, what is the fewest coins that make 63?",
    question: { kind: "number" },
    key: { kind: "number", value: 3 },
    explanation:
      "Three coins of 21 make 63. Two coins make at most 50, so three is the fewest. Greedy change would take 25 + 25 + 10 + 1 + 1 + 1, six coins.",
    hints: ["Greedy change is not safe with these coins.", "Is there a coin that divides 63?"],
    check:
      "(lambda a, cs: (lambda best: [best.append(1 + min(best[x - c] for c in cs if c <= x)) for x in range(1, a + 1)] and best[a])([0]))(63, [1, 5, 10, 21, 25])",
  }),
  written({
    id: "seq-ways-calc",
    concept: "ds.dp-sequences",
    mode: "reasoning",
    difficulty: 1,
    seconds: 150,
    slot: "seq-coins",
    prompt:
      "In how many ways can coins of 1, 2, 5 and 10 make 20, counting two ways as the same when they use the same number of each coin?",
    question: { kind: "number" },
    key: { kind: "number", value: 40 },
    explanation:
      "Take the coins one at a time: with 1s only there is 1 way for each amount; adding 2s, ways[a] += ways[a − 2] gives 11 ways for 20; adding 5s gives 29; adding 10s gives 40.",
    hints: [
      "Count with the coins in the outer loop, so each collection is counted once.",
      "After each coin, ways[a] counts the ways using only coins up to it.",
    ],
    check:
      "(lambda a, cs: (lambda w: [[w.__setitem__(x, w[x] + w[x - c]) for x in range(c, a + 1)] for c in cs] and w[a])([1] + [0] * a))(20, [1, 2, 5, 10])",
  }),
  written({
    id: "seq-lis-calc",
    concept: "ds.dp-sequences",
    mode: "reasoning",
    difficulty: 1,
    seconds: 120,
    slot: "seq-lis",
    prompt:
      "How many items has the longest increasing subsequence of 10, 9, 2, 5, 3, 7, 101, 18, 4, 8, 6, 12? Each item must be larger than the one before it.",
    question: { kind: "number" },
    key: { kind: "number", value: 5 },
    explanation:
      "2, 3, 4, 8, 12 and 2, 3, 4, 6, 12 have five items. The lengths ending at each position run 1, 1, 1, 2, 2, 3, 4, 4, 3, 4, 4, 5, so none is longer.",
    hints: ["Work out L[i] for each position in turn.", "Starting at 101 or 18 looks good but leaves little after it."],
    check:
      "(lambda xs: (lambda L: [L.append(1 + max([L[j] for j in range(i) if xs[j] < xs[i]], default=0)) for i in range(len(xs))] and max(L))([]))([10, 9, 2, 5, 3, 7, 101, 18, 4, 8, 6, 12])",
  }),
  written({
    id: "seq-trees-calc",
    concept: "ds.dp-sequences",
    mode: "reasoning",
    difficulty: 1,
    seconds: 120,
    slot: "seq-lis",
    prompt: "How many different binary search trees hold the keys 1 to 6?",
    question: { kind: "number" },
    key: { kind: "number", value: 132 },
    explanation:
      "T(n) adds T(k − 1) T(n − k) over the roots k, from T(0) = 1: 1, 1, 2, 5, 14, 42, and then T(6) = 42 + 14 + 10 + 10 + 14 + 42 = 132.",
    hints: [
      "Choose the root k: the keys below it make the left subtree.",
      "T(6) = T(0)T(5) + T(1)T(4) + … + T(5)T(0).",
    ],
    check:
      "(lambda n: (lambda T: [T.append(sum(T[k] * T[m - 1 - k] for k in range(m))) for m in range(1, n + 1)] and T[n])([1]))(6)",
  }),
  written({
    id: "seq-write-coins",
    concept: "ds.dp-sequences",
    mode: "reasoning",
    difficulty: 1.3,
    slot: "seq-coins",
    prompt:
      "Define `fewest_coins(amount, coins)` that returns the fewest coins from the list `coins` that make `amount` exactly, using each kind as often as you like, or `-1` when no choice of coins makes it. Fill a table of every amount up to `amount`. Then print `fewest_coins(6, [1, 3, 4])` and `fewest_coins(7, [2, 4])` on one line.",
    question: {
      kind: "code",
      fileName: "coins.py",
      starterCode: `def fewest_coins(amount, coins):
    used = 0
    for c in sorted(coins, reverse=True):
        used += amount // c
        amount %= c
    return used if amount == 0 else -1
`,
      tests: `import time


def test_examples():
    expect_equal(fewest_coins(0, [1, 2]), 0)
    expect_equal(fewest_coins(11, [1, 5, 6, 9]), 2)
    expect_equal(fewest_coins(3, [2]), -1)
    expect_equal(fewest_coins(13, [5, 4]), 3)


def test_large_is_quick():
    start = time.perf_counter()
    expect_equal(fewest_coins(10_000, [7, 11, 13]), 770)
    expect_equal(fewest_coins(9_999, [2, 4, 6]), -1)
    expect_equal(time.perf_counter() - start < 2.0, True, "took too long: fill one table")


def test_program():
    expect_equal(output(), "2 -1\\n")
`,
    },
    solution: `def fewest_coins(amount, coins):
    unreachable = amount + 1
    table = [0] + [unreachable] * amount
    for total in range(1, amount + 1):
        for c in coins:
            if c <= total and table[total - c] + 1 < table[total]:
                table[total] = table[total - c] + 1
    return table[amount] if table[amount] <= amount else -1


print(fewest_coins(6, [1, 3, 4]), fewest_coins(7, [2, 4]))
`,
    hints: [
      "The starter code is greedy, and greedy is wrong for coins such as 1, 3 and 4, and for 5 and 4 at 13.",
      "Use a number larger than any real answer, such as amount + 1, for amounts that cannot be made yet.",
      "table[total] is 1 more than the smallest table[total − c] over the coins that fit.",
    ],
  }),
  written({
    id: "seq-write-lis",
    concept: "ds.dp-sequences",
    mode: "reasoning",
    difficulty: 1.3,
    slot: "seq-lis",
    prompt:
      "Define `longest_rise(xs)` that returns the number of items in the longest increasing subsequence of the list `xs`, each item larger than the one before (0 for an empty list). It must handle a list of 2,000 numbers in a second or two. Then print `longest_rise([3, 1, 4, 1, 5, 9, 2, 6])` and `longest_rise([5, 4, 3])` on one line.",
    question: {
      kind: "code",
      fileName: "rise.py",
      starterCode: `def longest_rise(xs):
    count = 1 if xs else 0
    for i in range(1, len(xs)):
        if xs[i] > xs[i - 1]:
            count += 1
    return count
`,
      tests: `import random
import time


def test_examples():
    expect_equal(longest_rise([]), 0)
    expect_equal(longest_rise([7]), 1)
    expect_equal(longest_rise([2, 2, 2]), 1)
    expect_equal(longest_rise([10, 9, 2, 5, 3, 7, 101, 18]), 4)
    expect_equal(longest_rise([0, 8, 4, 12, 2, 10, 6, 14, 1, 9]), 4)


def test_large_is_quick():
    rng = random.Random(4)
    xs = list(range(2000))
    rng.shuffle(xs)
    start = time.perf_counter()
    expect_equal(longest_rise(list(range(1500)) + [0] * 500), 1500)
    expect_equal(80 <= longest_rise(xs) <= 100, True)
    expect_equal(time.perf_counter() - start < 3.0, True, "took too long")


def test_program():
    expect_equal(output(), "4 1\\n")
`,
    },
    solution: `def longest_rise(xs):
    ending = []
    for i, x in enumerate(xs):
        before = [ending[j] for j in range(i) if xs[j] < x]
        ending.append(1 + max(before, default=0))
    return max(ending, default=0)


print(longest_rise([3, 1, 4, 1, 5, 9, 2, 6]), longest_rise([5, 4, 3]))
`,
    hints: [
      "The starter code counts rises between neighbours, but a subsequence may skip items.",
      "Work out, for each position, the longest increasing subsequence that ends there.",
      "The answer is the largest of those, not the last.",
    ],
  }),
];
