import "server-only";
import { proof } from "@/content/make";
import { written } from "@/engine/learn/items";

/** A test helper for programs that must not compare too often: a number that counts its comparisons. */
const COUNTED = `class Counted:
    made = 0

    def __init__(self, v):
        self.v = v

    def _cmp(self, other):
        Counted.made += 1
        return other.v if isinstance(other, Counted) else other

    def __lt__(self, other):
        return self.v < self._cmp(other)

    def __le__(self, other):
        return self.v <= self._cmp(other)

    def __gt__(self, other):
        return self.v > self._cmp(other)

    def __ge__(self, other):
        return self.v >= self._cmp(other)

    def __eq__(self, other):
        return self.v == self._cmp(other)

    def __hash__(self):
        return hash(self.v)

    def __repr__(self):
        return repr(self.v)
`;

/** The questions written for Divide and conquer, each served as written. */
export const questions = [
  // Recursion trees.
  written({
    id: "rt-level-calls",
    concept: "ds.recursion-trees",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 30,
    slot: "rt-tree",
    prompt:
      "In the recursion tree of $T(n) = 3T(n/2) + n$, how many calls are there at level 4, counting the root as level 0?",
    question: { kind: "number" },
    key: { kind: "number", value: 81 },
    wrong: ["12", "27", "64"],
    explanation:
      "Every call makes 3 calls, so each level has three times as many as the level above: 1, 3, 9, 27, 81. Level i has 3 to the power i calls.",
    hints: ["How many calls does each call make?", "Level i has a to the power i calls."],
    check: "3 ** 4",
  }),
  written({
    id: "rt-depth",
    concept: "ds.recursion-trees",
    mode: "fluency",
    difficulty: 0,
    seconds: 40,
    slot: "rt-tree",
    prompt:
      "The recursion tree of $T(n) = 2T(n/4) + 1$ with $n = 4096$ goes down to calls on inputs of size 1. How many levels does it have, counting the root's level and the leaves' level?",
    question: { kind: "number" },
    key: { kind: "number", value: 7 },
    wrong: ["6", "12", "13"],
    explanation:
      "Each level divides the size by 4: 4096, 1024, 256, 64, 16, 4, 1. That is log base 4 of 4096, which is 6, levels below the root, so 7 levels in all. The 2 calls per call change how wide the tree is, not how deep.",
    hints: ["The depth depends on b, not on a.", "How many times can 4096 be divided by 4 before reaching 1?"],
    check: "sum(1 for i in range(20) if 4096 // 4 ** i >= 1)",
  }),
  written({
    id: "rt-level-work",
    concept: "ds.recursion-trees",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "rt-tree",
    prompt:
      "In the recursion tree of $T(n) = 4T(n/2) + n$ with $n = 1024$, how much work do the calls at level 3 do in all, counting the root as level 0?",
    question: { kind: "number" },
    key: { kind: "number", value: 8192 },
    wrong: ["1024", "128", "16384"],
    explanation:
      "Level 3 has 4 × 4 × 4 = 64 calls, each on an input of 1024 / 8 = 128 items and doing 128 work, so the level does 64 × 128 = 8192. Each level does twice the work of the one above it.",
    hints: ["How many calls are at level 3, and how big is each input?", "Multiply the calls by the work each does."],
    check: "4 ** 3 * (1024 // 2 ** 3)",
  }),
  written({
    id: "rt-thirds",
    concept: "ds.recursion-trees",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 75,
    slot: "rt-tree",
    prompt: "$T(1) = 1$ and $T(n) = 3T(n/3) + n$. What is $T(729)$?",
    question: { kind: "number" },
    key: { kind: "number", value: 5103 },
    explanation:
      "729 is 3 to the 6th, so the tree has 6 levels above the leaves. Level i has 3 to the i calls on inputs of 729 / 3 to the i, so every one of them does 729 work: 6 × 729 = 4374. The 729 leaves cost 1 each, so T(729) = 4374 + 729 = 5103.",
    hints: ["How much work does each level above the leaves do?", "Count the levels, then add the leaves."],
    check: "6 * 729 + 729",
  }),
  written({
    id: "rt-prints",
    concept: "ds.recursion-trees",
    mode: "fluency",
    difficulty: 0,
    seconds: 60,
    slot: "rt-shapes",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `calls = 0


def T(n):
    global calls
    calls += 1
    if n == 1:
        return 1
    return 2 * T(n // 2) + n


print(T(16), calls)
`,
    },
    key: { kind: "output", expected: "80 5" },
    wrong: ["80 31", "64 5", "80 16"],
    explanation:
      "`2 * T(n // 2)` calls T once and doubles what it returns, so the calls are on 16, 8, 4, 2 and 1: 5 of them, though the recursion tree whose total they work out has 31 nodes. That total is 4 levels doing 16 each and 16 leaves costing 1: T(16) = 64 + 16 = 80.",
    hints: ["How many times does `2 * T(n // 2)` call T?", "T(16) adds up a tree of 4 levels and 16 leaves."],
  }),
  written({
    id: "rt-quarter-sum",
    concept: "ds.recursion-trees",
    mode: "fluency",
    difficulty: 0.5,
    seconds: 60,
    slot: "rt-shapes",
    prompt: "$T(1) = 1$ and $T(n) = T(n/2) + n^2$. What is $T(64)$?",
    question: { kind: "number" },
    key: { kind: "number", value: 5461 },
    wrong: ["4096", "5460", "8192"],
    explanation:
      "The tree is a single path: 64², 32², 16², 8², 4², 2², then the leaf, 1. That is 4096 + 1024 + 256 + 64 + 16 + 4 + 1 = 5461. Each level is a quarter of the one above, so the root's 4096 is most of it.",
    hints: ["Each call makes one call, on half the input.", "Add the squares of 64, 32, 16 and so on, then the leaf."],
    check: "sum((64 // 2 ** i) ** 2 for i in range(6)) + 1",
  }),
  written({
    id: "rt-chain",
    concept: "ds.recursion-trees",
    mode: "reasoning",
    difficulty: 0,
    seconds: 60,
    slot: "rt-shapes",
    prompt: "$T(1) = 1$ and $T(n) = T(n - 1) + n$. What is $T(100)$?",
    question: { kind: "number" },
    key: { kind: "number", value: 5050 },
    explanation:
      "The tree is a path of 100 calls, doing 100, 99, 98, and so on down to 1 at the leaf. That is 1 + 2 + ⋯ + 100 = 100 × 101 / 2 = 5050: quadratic, because the input shrinks by one each time rather than by a factor.",
    hints: ["Each call makes one call, on an input one smaller.", "Add the work of every call."],
    check: "sum(range(1, 101))",
  }),
  written({
    id: "rt-square",
    concept: "ds.recursion-trees",
    mode: "reasoning",
    difficulty: 1,
    seconds: 120,
    slot: "rt-shapes",
    prompt: "$T(1) = 1$ and $T(n) = 2T(n/2) + n^2$. What is $T(1024)$?",
    question: { kind: "number" },
    key: { kind: "number", value: 2096128 },
    explanation:
      "Level i has 2 to the i calls on inputs of n / 2 to the i, so it does n² / 2 to the i: n², n²/2, n²/4 and so on for the 10 levels above the leaves, which add up to n²(2 − 2/n) = 2n² − 2n. The n leaves add n, so T(n) = 2n² − n = 2 × 1,048,576 − 1024 = 2,096,128.",
    hints: [
      "What does each level do, as a fraction of the root's n²?",
      "Sum the geometric series, and remember the leaves.",
    ],
    check: "2 * 1024 ** 2 - 1024",
  }),
  written({
    id: "rt-write-levels",
    concept: "ds.recursion-trees",
    mode: "reasoning",
    difficulty: 1,
    slot: "rt-shapes",
    prompt:
      "Define `level_work(a, b, d, n)` for the recurrence $T(n) = aT(n/b) + n^d$ with $T(1) = 1$, where `n` is a power of `b`. It returns a list of the work each level of the recursion tree does in all, the root's level first and the leaves last: level $i$ has $a^i$ calls on inputs of size $n/b^i$, each doing $(n/b^i)^d$ work, and each leaf costs 1. Use whole numbers only. Then print `level_work(2, 2, 1, 8)`, and on the next line the sum of `level_work(3, 2, 1, 8)`.",
    question: {
      kind: "code",
      fileName: "levels.py",
      starterCode: `def level_work(a, b, d, n):
    return []
`,
      tests: `def T(a, b, d, n):
    if n == 1:
        return 1
    return a * T(a, b, d, n // b) + n ** d


def test_merge_sort():
    expect_equal(level_work(2, 2, 1, 16), [16, 16, 16, 16, 16])


def test_one_item():
    expect_equal(level_work(5, 3, 2, 1), [1])


def test_shapes():
    expect_equal(level_work(1, 2, 1, 16), [16, 8, 4, 2, 1])
    expect_equal(level_work(4, 2, 1, 8), [8, 16, 32, 64])
    expect_equal(level_work(1, 2, 0, 8), [1, 1, 1, 1])


def test_adds_up_to_t():
    for a, b, d, n in [(3, 2, 1, 64), (2, 2, 2, 32), (9, 3, 1, 81), (2, 4, 0, 256), (7, 2, 2, 16)]:
        levels = level_work(a, b, d, n)
        expect_equal(sum(levels), T(a, b, d, n))
        expect_equal(all(isinstance(w, int) for w in levels), True, "use whole numbers only")


def test_program():
    expect_equal(output(), "[8, 8, 8, 8]\\n65\\n")
`,
    },
    solution: `def level_work(a, b, d, n):
    result = []
    calls, size = 1, n
    while size > 1:
        result.append(calls * size ** d)
        calls *= a
        size //= b
    result.append(calls)
    return result


print(level_work(2, 2, 1, 8))
print(sum(level_work(3, 2, 1, 8)))
`,
    hints: [
      "Keep the number of calls and the size of each input as you go down a level.",
      "Going down a level multiplies the calls by a and divides the size by b.",
      "The leaves are the calls left when the size reaches 1, each costing 1.",
    ],
  }),
  written({
    id: "rt-prove",
    concept: "ds.recursion-trees",
    mode: "reasoning",
    difficulty: 1,
    slot: "rt-prove",
    ...proof(
      "Let $T(1) = 1$ and $T(n) = 3T(n/2) + n$ for every $n$ that is a power of two greater than 1. Prove that $T(2^k) = 3^{k+1} - 2^{k+1}$ for every whole number $k \\ge 0$.",
      {
        rubric: [
          {
            criterion: "strategy",
            guide:
              "Uses induction on k: checks the claim at k = 0 and shows that the claim at k gives the claim at k + 1, using the recurrence for n = 2^(k+1).",
            concepts: ["dm.induction"],
          },
          {
            criterion: "justified",
            guide:
              "Writes T(2^(k+1)) = 3T(2^k) + 2^(k+1), substitutes the claim for T(2^k), and simplifies correctly: 3(3^(k+1) − 2^(k+1)) + 2^(k+1) = 3^(k+2) − 3 · 2^(k+1) + 2^(k+1) = 3^(k+2) − 2^(k+2).",
            concepts: ["ds.recursion-trees", "ex.laws"],
          },
          {
            criterion: "conclusion",
            guide:
              "Checks the base case, T(1) = 1 = 3 − 2, and concludes that the formula holds for every k ≥ 0 by induction.",
            concepts: ["dm.induction"],
          },
        ],
        solution: [
          "We use induction on $k$.",
          "Base case, $k = 0$: $T(2^0) = T(1) = 1$, and $3^1 - 2^1 = 1$.",
          "Inductive step: suppose $T(2^k) = 3^{k+1} - 2^{k+1}$ for some $k \\ge 0$.",
          "Since $2^{k+1} > 1$ is a power of two and $2^{k+1}/2 = 2^k$, the recurrence gives $T(2^{k+1}) = 3T(2^k) + 2^{k+1}$.",
          "By the hypothesis this is $3(3^{k+1} - 2^{k+1}) + 2^{k+1} = 3^{k+2} - 3 \\cdot 2^{k+1} + 2^{k+1} = 3^{k+2} - 2 \\cdot 2^{k+1} = 3^{k+2} - 2^{k+2}$.",
          "That is the formula at $k + 1$, so by induction it holds for every $k \\ge 0$. $\\blacksquare$",
        ].join("\n"),
        anchors: [
          {
            label: "complete",
            answer: [
              "Induction on k. For k = 0, T(1) = 1 and 3¹ − 2¹ = 1, so it holds.",
              "Suppose T(2^k) = 3^(k+1) − 2^(k+1).",
              "Then T(2^(k+1)) = 3T(2^k) + 2^(k+1) = 3 · 3^(k+1) − 3 · 2^(k+1) + 2^(k+1) = 3^(k+2) − 2 · 2^(k+1) = 3^(k+2) − 2^(k+2).",
              "So it holds for k + 1, and by induction for every k ≥ 0.",
            ].join("\n"),
            scores: { strategy: 2, justified: 2, conclusion: 2 },
            failsAt: null,
          },
          {
            label: "right, with the base case only asserted",
            answer: [
              "By induction. It is true for k = 0.",
              "If T(2^k) = 3^(k+1) − 2^(k+1), then T(2^(k+1)) = 3(3^(k+1) − 2^(k+1)) + 2^(k+1) = 3^(k+2) − 2^(k+2).",
              "So it is true for all k.",
            ].join("\n"),
            scores: { strategy: 2, justified: 1, conclusion: 1 },
            failsAt: null,
          },
          {
            label: "checks cases only",
            answer: [
              "T(1) = 1 = 3 − 2. T(2) = 3 + 2 = 5 = 9 − 4. T(4) = 15 + 4 = 19 = 27 − 8. T(8) = 57 + 8 = 65 = 81 − 16.",
              "The pattern holds every time, so T(2^k) = 3^(k+1) − 2^(k+1) for all k.",
            ].join("\n"),
            scores: { strategy: 0, justified: 1, conclusion: 0 },
            failsAt: 2,
            failure: "unjustified-step",
          },
          {
            label: "slips in the algebra",
            answer: [
              "Induction on k. For k = 0, T(1) = 1 = 3 − 2.",
              "Suppose T(2^k) = 3^(k+1) − 2^(k+1).",
              "Then T(2^(k+1)) = 3T(2^k) + 2^(k+1) = 3^(k+2) − 2^(k+1) + 2^(k+1) = 3^(k+2).",
              "So T(2^(k+1)) = 3^(k+2) − 2^(k+2).",
            ].join("\n"),
            scores: { strategy: 2, justified: 0, conclusion: 1 },
            failsAt: 3,
            failure: "unjustified-step",
          },
        ],
        hints: [
          "Induction on k: what does the recurrence say about T(2^(k+1))?",
          "Multiply out 3(3^(k+1) − 2^(k+1)) and collect the powers of 2.",
        ],
      },
    ),
  }),

  // The master theorem.
  written({
    id: "mt-nine",
    concept: "ds.master-theorem",
    mode: "fluency",
    difficulty: 0,
    seconds: 40,
    slot: "mt-case",
    prompt: "$T(n) = 9T(n/3) + n$. By the master theorem, $T(n) = \\Theta(n^p)$. What is $p$?",
    question: { kind: "number" },
    key: { kind: "number", value: 2 },
    wrong: ["1", "3", "9"],
    explanation:
      "Here a = 9 and b^d = 3¹ = 3, so a > b^d and the leaves carry the work: T(n) = Θ(n to the log base 3 of 9) = Θ(n²).",
    hints: ["Compare a with b to the power d.", "When the leaves win, the exponent is log base b of a."],
    check: "2",
  }),
  written({
    id: "mt-eight",
    concept: "ds.master-theorem",
    mode: "fluency",
    difficulty: 0,
    seconds: 40,
    slot: "mt-case",
    prompt: "$T(n) = 8T(n/2) + n^2$. By the master theorem, $T(n) = \\Theta(n^p)$. What is $p$?",
    question: { kind: "number" },
    key: { kind: "number", value: 3 },
    wrong: ["2", "4", "8"],
    explanation:
      "Here a = 8 and b^d = 2² = 4, so a > b^d: the leaves carry the work, and there are 8 to the log₂ n = n³ of them. T(n) = Θ(n³).",
    hints: ["Compare a with b to the power d.", "How many leaves does the tree have?"],
    check: "3",
  }),
  written({
    id: "mt-largest-a",
    concept: "ds.master-theorem",
    mode: "fluency",
    difficulty: 0.5,
    seconds: 45,
    slot: "mt-case",
    prompt:
      "$T(n) = aT(n/2) + n^2$. What is the largest whole number $a$ for which $T(n) = \\Theta(n^2)$, with the root's level carrying the work?",
    question: { kind: "number" },
    key: { kind: "number", value: 3 },
    wrong: ["4", "2", "8"],
    explanation:
      "The root carries the work when a < b^d = 2² = 4, so a can be at most 3. At a = 4 every level does the same work and T(n) = Θ(n² log n).",
    hints: ["The root wins when a is less than b to the power d.", "What is b to the power d here?"],
    check: "max(a for a in range(1, 10) if a < 2 ** 2)",
  }),
  written({
    id: "mt-ratio",
    concept: "ds.master-theorem",
    mode: "fluency",
    difficulty: 0,
    seconds: 40,
    slot: "mt-case",
    prompt:
      "In the recursion tree of $T(n) = 2T(n/4) + n$, each level does a fixed multiple of the work of the level above it. What is that multiple, as a decimal?",
    question: { kind: "number" },
    key: { kind: "number", value: 0.5 },
    wrong: ["2", "0.25", "4"],
    explanation:
      "The multiple is a / b^d = 2 / 4¹ = 0.5: twice as many calls, each on a quarter of the input. The levels halve, so the root's n is at least half of everything and T(n) = Θ(n).",
    hints: [
      "Each level has a times as many calls, each on an input b times smaller.",
      "Work out a divided by b to the d.",
    ],
    check: "2 / 4",
  }),
  written({
    id: "mt-root",
    concept: "ds.master-theorem",
    mode: "fluency",
    difficulty: 0.5,
    seconds: 45,
    slot: "mt-case",
    prompt: "$T(n) = 2T(n/2) + \\sqrt{n}$. By the master theorem, $T(n) = \\Theta(n^p)$. What is $p$?",
    question: { kind: "number" },
    key: { kind: "number", value: 1 },
    wrong: ["0.5", "1.5", "2"],
    explanation:
      "Here d = 0.5, so b^d = √2, which is less than a = 2. The leaves carry the work: T(n) = Θ(n to the log₂ 2) = Θ(n). The square root of n at the root is outweighed by the n leaves.",
    hints: ["The square root of n is n to the power one half.", "Compare a with b to the power d."],
    check: "1",
  }),
  written({
    id: "mt-equal-levels",
    concept: "ds.master-theorem",
    mode: "fluency",
    difficulty: 0.5,
    seconds: 60,
    slot: "mt-case",
    prompt: "$T(1) = 1$ and $T(n) = 4T(n/2) + n^2$, so every level of the tree does the same work. What is $T(256)$?",
    question: { kind: "number" },
    key: { kind: "number", value: 589824 },
    wrong: ["524288", "65536", "1048576"],
    explanation:
      "Each of the 8 levels above the leaves does 256² = 65,536, which is 524,288 in all, and the leaves are 4 to the 8th = 65,536 calls costing 1 each. T(256) = 524,288 + 65,536 = 589,824, which is 9 × 256²: one level's work times the 9 levels.",
    hints: ["How many levels are there above the leaves, and what does each do?", "Count the leaves too."],
    check: "8 * 256 ** 2 + 4 ** 8",
  }),
  written({
    id: "mt-doubling",
    concept: "ds.master-theorem",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 60,
    slot: "mt-case",
    prompt:
      "Strassen's method multiplies two $n$ by $n$ matrices with 7 multiplications of half-size matrices and about $n^2$ further work: $T(n) = 7T(n/2) + n^2$. For large $n$, by about what factor does its running time grow when $n$ doubles?",
    question: { kind: "number" },
    key: { kind: "number", value: 7 },
    explanation:
      "a = 7 is more than b^d = 4, so the leaves carry the work, and doubling n adds a level that multiplies the number of leaves by 7. The time grows about sevenfold, where the schoolbook method, n³, grows eightfold.",
    hints: ["Which end of the tree carries the work?", "What does doubling n do to the number of leaves?"],
    check: "7",
  }),
  written({
    id: "mt-write-case",
    concept: "ds.master-theorem",
    mode: "reasoning",
    difficulty: 1,
    slot: "mt-case",
    prompt:
      'Define `dominant(a, b, d)` for $T(n) = aT(n/b) + n^d$ with whole numbers $a \\ge 1$, $b \\ge 2$ and $d \\ge 0$. It returns `"top"` when the root\'s level carries the work, `"even"` when every level does the same work, and `"leaves"` when the leaves carry it. Compare whole numbers rather than logarithms, which round. Then print `dominant(3, 2, 1)`, `dominant(4, 2, 2)` and `dominant(1, 2, 1)` on one line, separated by spaces.',
    question: {
      kind: "code",
      fileName: "master.py",
      starterCode: `def dominant(a, b, d):
    return "even"
`,
      tests: `def test_examples():
    expect_equal(dominant(2, 2, 1), "even")
    expect_equal(dominant(1, 2, 0), "even")
    expect_equal(dominant(1, 2, 1), "top")
    expect_equal(dominant(4, 2, 1), "leaves")
    expect_equal(dominant(7, 2, 2), "leaves")
    expect_equal(dominant(8, 2, 3), "even")
    expect_equal(dominant(2, 4, 1), "top")


def test_exactly_equal():
    expect_equal(dominant(243, 3, 5), "even")
    expect_equal(dominant(125, 5, 3), "even")
    expect_equal(dominant(1000, 10, 3), "even")
    expect_equal(dominant(1001, 10, 3), "leaves")
    expect_equal(dominant(999, 10, 3), "top")


def test_program():
    expect_equal(output(), "leaves even top\\n")
`,
    },
    solution: `def dominant(a, b, d):
    shrink = b ** d
    if a < shrink:
        return "top"
    if a == shrink:
        return "even"
    return "leaves"


print(dominant(3, 2, 1), dominant(4, 2, 2), dominant(1, 2, 1))
`,
    hints: [
      "Each level does a / b^d times the work of the level above.",
      "Compare a with b ** d, which is a whole number.",
      "math.log(125, 5) is 3.0000000000000004, not 3.",
    ],
  }),
  written({
    id: "mt-read-leaves",
    concept: "ds.master-theorem",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 75,
    slot: "mt-case",
    prompt: "This function's running time is $\\Theta(n^p)$ or $\\Theta(n^p \\log n)$. What is $p$?",
    question: {
      kind: "number",
      code: `def work(n):
    if n <= 1:
        return 1
    steps = 0
    for _ in range(4):
        steps += work(n // 2)
    for i in range(n):
        steps += 1
    return steps
`,
    },
    key: { kind: "number", value: 2 },
    explanation:
      "The function makes 4 calls on n // 2 and does n steps of its own: T(n) = 4T(n/2) + n. Here a = 4 is more than b^d = 2, so the leaves carry the work: n to the log₂ 4, which is n². So p = 2.",
    hints: [
      "How many calls does it make, on inputs how much smaller?",
      "How much work does one call do besides its calls?",
    ],
    check: "2",
  }),
  written({
    id: "mt-read-even",
    concept: "ds.master-theorem",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 75,
    slot: "mt-case",
    prompt: "This function's running time is $\\Theta(n^p)$ or $\\Theta(n^p \\log n)$. What is $p$?",
    question: {
      kind: "number",
      code: `def work(n):
    if n <= 1:
        return 1
    steps = 0
    for _ in range(3):
        steps += work(n // 3)
    for i in range(n):
        steps += 1
    return steps
`,
    },
    key: { kind: "number", value: 1 },
    explanation:
      "The function makes 3 calls on n // 3 and does n steps of its own: T(n) = 3T(n/3) + n. Here a = 3 equals b^d = 3, so every level does n work, and there are log₃ n levels: Θ(n log n). So p = 1.",
    hints: ["How many calls does it make, on inputs how much smaller?", "Compare a with b to the power d."],
    check: "1",
  }),
  written({
    id: "mt-nlogn",
    concept: "ds.master-theorem",
    mode: "reasoning",
    difficulty: 1,
    seconds: 120,
    slot: "mt-limits",
    prompt: "The master theorem does not cover $T(n) = 2T(n/2) + n \\log_2 n$. With $T(1) = 1$, what is $T(16)$?",
    question: { kind: "number" },
    key: { kind: "number", value: 176 },
    explanation:
      "Work up from the leaf: T(2) = 2 × 1 + 2 × 1 = 4, T(4) = 2 × 4 + 4 × 2 = 16, T(8) = 2 × 16 + 8 × 3 = 56, T(16) = 2 × 56 + 16 × 4 = 176. Level i does n(log₂ n − i), so the levels shrink only slowly, and T(n) = Θ(n log² n).",
    hints: ["Work out T(2), T(4) and T(8) first.", "log₂ 16 is 4."],
    check: "176",
  }),
  written({
    id: "mt-hanoi",
    concept: "ds.master-theorem",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 75,
    slot: "mt-limits",
    prompt:
      "Moving a tower of $n$ discs in the Tower of Hanoi takes $T(n) = 2T(n - 1) + 1$ moves, with $T(0) = 0$. The master theorem does not apply. What is $T(20)$?",
    question: { kind: "number" },
    key: { kind: "number", value: 1048575 },
    explanation:
      "The tree has 20 levels, doubling each time: 1 + 2 + 4 + ⋯ + 2^19 = 2^20 − 1 = 1,048,575. A recurrence that subtracts and still makes two calls is exponential.",
    hints: ["Work out T(1), T(2) and T(3) and look for the pattern.", "Each level of the tree has twice the calls."],
    check: "2 ** 20 - 1",
  }),

  // Divide and conquer beyond sorting.
  written({
    id: "dc-products",
    concept: "ds.divide-conquer",
    mode: "fluency",
    difficulty: 0,
    seconds: 40,
    slot: "dc-karatsuba",
    prompt:
      "Karatsuba's method multiplies two numbers of 16 digits, recursing all the way down to single digits. Suppose every split gives halves of exactly half as many digits. How many one-digit products does it make?",
    question: { kind: "number" },
    key: { kind: "number", value: 81 },
    wrong: ["256", "64", "48"],
    explanation:
      "Each multiplication makes 3 of half the size: 16 digits, then 8, 4, 2 and 1, four halvings, so 3⁴ = 81 one-digit products, against 16² = 256 for the schoolbook method.",
    hints: ["How many halvings take 16 digits down to 1?", "Each halving triples the number of products."],
    check: "3 ** 4",
  }),
  written({
    id: "dc-four-way",
    concept: "ds.divide-conquer",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 40,
    slot: "dc-karatsuba",
    prompt:
      "Two numbers of 16 digits are multiplied by splitting each into halves and making all four half-size products, recursing down to single digits. How many one-digit products does it make?",
    question: { kind: "number" },
    key: { kind: "number", value: 256 },
    wrong: ["81", "64", "32"],
    explanation:
      "Four products at each of four halvings: 4⁴ = 256, exactly the 16² of the schoolbook method. Splitting alone saves nothing; Karatsuba's third product does.",
    hints: ["How many halvings take 16 digits down to 1?", "Each halving makes four times as many products."],
    check: "4 ** 4",
  }),
  written({
    id: "dc-middle",
    concept: "ds.divide-conquer",
    mode: "fluency",
    difficulty: 0.5,
    seconds: 90,
    slot: "dc-karatsuba",
    prompt:
      "Karatsuba's method multiplies 4321 by 8765, splitting each into two-digit halves: $x_1 = 43$, $x_0 = 21$, $y_1 = 87$, $y_0 = 65$. What is the middle term, $(x_1 + x_0)(y_1 + y_0) - x_1 y_1 - x_0 y_0$?",
    question: { kind: "number" },
    key: { kind: "number", value: 4622 },
    wrong: ["9728", "5987", "8363"],
    explanation:
      "(43 + 21)(87 + 65) = 64 × 152 = 9728. Take away 43 × 87 = 3741 and 21 × 65 = 1365: 9728 − 3741 − 1365 = 4622, which is 43 × 65 + 21 × 87 = 2795 + 1827, as it should be.",
    hints: ["Work out the three products first.", "The answer equals x₁y₀ + x₀y₁, a way to check it."],
    check: "(43 + 21) * (87 + 65) - 43 * 87 - 21 * 65",
  }),
  written({
    id: "dc-doubling",
    concept: "ds.divide-conquer",
    mode: "fluency",
    difficulty: 0,
    seconds: 30,
    slot: "dc-karatsuba",
    prompt:
      "For very long numbers, by about what factor does the time Karatsuba's method takes grow when the number of digits doubles?",
    question: { kind: "number" },
    key: { kind: "number", value: 3 },
    wrong: ["4", "2", "1.585"],
    explanation:
      "T(n) = 3T(n/2) + n, and the leaves carry the work: doubling the digits adds a level, and each multiplication becomes three, so the time grows about threefold. The schoolbook method's grows fourfold.",
    hints: ["Doubling the digits adds one level to the tree.", "How many products does each multiplication become?"],
    check: "3",
  }),
  written({
    id: "dc-crossover",
    concept: "ds.divide-conquer",
    mode: "reasoning",
    difficulty: 1,
    seconds: 120,
    slot: "dc-karatsuba",
    prompt:
      "Schoolbook multiplication of two numbers of $n = 2^k$ digits costs $4^k$ steps. Suppose Karatsuba's method costs $10 \\times 3^k$, its bookkeeping making each product ten times as dear. What is the smallest $k$ for which Karatsuba's method is cheaper?",
    question: { kind: "number" },
    key: { kind: "number", value: 9 },
    explanation:
      "Karatsuba's is cheaper when 10 × 3^k < 4^k, that is when (4/3)^k > 10. (4/3)^8 is about 9.99, just short, and (4/3)^9 is about 13.3. So k = 9: numbers of 512 digits. This is why real code multiplies short numbers the schoolbook way.",
    hints: ["Divide both sides by 3^k.", "Raise 4/3 to higher powers until it passes 10."],
    check: "min(k for k in range(1, 40) if 10 * 3 ** k < 4 ** k)",
  }),
  written({
    id: "dc-power-out",
    concept: "ds.divide-conquer",
    mode: "fluency",
    difficulty: 0.5,
    seconds: 75,
    slot: "dc-more",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `count = 0


def power(x, n):
    global count
    if n == 0:
        return 1
    half = power(x, n // 2)
    count += 1
    result = half * half
    if n % 2 == 1:
        count += 1
        result = result * x
    return result


power(3, 100)
print(count)
`,
    },
    key: { kind: "output", expected: "10" },
    wrong: ["7", "100", "9"],
    explanation:
      "The calls have n = 100, 50, 25, 12, 6, 3 and 1, one for each of the 7 binary digits of 100, each squaring once. The odd ones, 25, 3 and 1, multiply by x once more, one for each 1 in 1100100: 7 + 3 = 10.",
    hints: [
      "List the values of n in the calls, halving each time.",
      "Each call squares once; odd ones multiply once more.",
    ],
  }),
  written({
    id: "dc-power-64",
    concept: "ds.divide-conquer",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "dc-more",
    prompt:
      "The lesson's `power(x, n)` computes $x^{64}$. How many times does it multiply, counting each `*` as it runs?",
    question: { kind: "number" },
    key: { kind: "number", value: 8 },
    wrong: ["6", "63", "7"],
    explanation:
      "The calls with n = 64, 32, 16, 8, 4, 2 and 1 square once each, 7 multiplications, and the one odd n, 1, multiplies by x once more: 8. Multiplying x by itself again and again would take 63.",
    hints: ["Halve 64 until you reach 0.", "Which calls have an odd n?"],
    check: "len(bin(64)) - 2 + bin(64).count('1')",
  }),
  written({
    id: "dc-power-count",
    concept: "ds.divide-conquer",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 75,
    slot: "dc-more",
    prompt:
      "How many multiplications does the lesson's `power(x, n)` make for $n = 1000$, counting each `*` as it runs?",
    question: { kind: "number" },
    key: { kind: "number", value: 16 },
    explanation:
      "1000 is 1111101000 in binary: 10 digits, so 10 calls square once each, and 6 of the digits are 1, so 6 calls are odd and multiply by x once more. 10 + 6 = 16.",
    hints: ["Write 1000 in binary.", "A squaring for each binary digit, and one more for each 1."],
    check: "len(bin(1000)) - 2 + bin(1000).count('1')",
  }),
  written({
    id: "dc-cross-inversions",
    concept: "ds.divide-conquer",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 75,
    slot: "dc-more",
    prompt:
      "Merge sort, counting inversions, merges the sorted halves `[3, 4, 9]` and `[1, 2, 7]`. How many inversions across the two halves does the merge count?",
    question: { kind: "number" },
    key: { kind: "number", value: 7 },
    explanation:
      "The 1 is taken while 3, 4 and 9 wait: 3. The 2 likewise: 3. Then 3 and 4 are taken from the left, and the 7 while only 9 waits: 1. In all 3 + 3 + 1 = 7.",
    hints: [
      "Run the merge, and each time it takes from the right half, count what waits in the left.",
      "Each waiting item is larger and came first.",
    ],
    check: "sum(a > b for a in [3, 4, 9] for b in [1, 2, 7])",
  }),
  written({
    id: "dc-write-inversions",
    concept: "ds.divide-conquer",
    mode: "reasoning",
    difficulty: 1.5,
    slot: "dc-more",
    prompt:
      "Define `count_inversions(xs)` that returns how many pairs of positions $i < j$ have `xs[i] > xs[j]`, by divide and conquer: count within each half, then across the halves while merging them. It must not change `xs`. The tests count comparisons: on 2,000 items it must make fewer than 40,000, where checking every pair makes about 2,000,000. Then print `count_inversions([3, 1, 4, 1, 5, 9, 2, 6])`.",
    question: {
      kind: "code",
      fileName: "inversions.py",
      starterCode: `def count_inversions(xs):
    total = 0
    for i in range(len(xs)):
        for j in range(i + 1, len(xs)):
            if xs[i] > xs[j]:
                total += 1
    return total
`,
      tests: `import bisect
import random

${COUNTED}

def expected(values):
    seen, total = [], 0
    for v in values:
        total += len(seen) - bisect.bisect_right(seen, v)
        bisect.insort(seen, v)
    return total


def test_small():
    expect_equal(count_inversions([]), 0)
    expect_equal(count_inversions([1]), 0)
    expect_equal(count_inversions([2, 1]), 1)
    expect_equal(count_inversions([1, 2, 3]), 0)
    expect_equal(count_inversions([3, 2, 1]), 3)
    expect_equal(count_inversions([2, 2, 2]), 0)


def test_random():
    rng = random.Random(7)
    for _ in range(40):
        xs = [rng.randint(0, 20) for _ in range(rng.randint(0, 40))]
        before = list(xs)
        expect_equal(count_inversions(xs), expected(xs))
        expect_equal(xs, before, "count_inversions changed xs")


def test_few_comparisons():
    rng = random.Random(3)
    values = [rng.randint(0, 10**6) for _ in range(2000)]
    xs = [Counted(v) for v in values]
    Counted.made = 0
    expect_equal(count_inversions(xs), expected(values))
    expect_equal(Counted.made < 40_000, True, f"{Counted.made} comparisons")


def test_program():
    expect_equal(output(), "8\\n")
`,
    },
    solution: `def count_inversions(items):
    def sort_count(part):
        if len(part) <= 1:
            return list(part), 0
        half = len(part) // 2
        left, left_count = sort_count(part[:half])
        right, right_count = sort_count(part[half:])
        merged, across = [], 0
        a = b = 0
        while a < len(left) and b < len(right):
            if right[b] < left[a]:
                merged.append(right[b])
                across += len(left) - a
                b += 1
            else:
                merged.append(left[a])
                a += 1
        merged.extend(left[a:])
        merged.extend(right[b:])
        return merged, left_count + right_count + across

    return sort_count(items)[1]


print(count_inversions([3, 1, 4, 1, 5, 9, 2, 6]))
`,
    hints: [
      "Have a helper return the sorted list and its inversion count together.",
      "When the merge takes from the right half, every item still waiting on the left makes an inversion with it.",
      "Take from the left when the two are equal: equal items are not an inversion.",
    ],
  }),
];
