import "server-only";
import { proof } from "@/content/make";
import { written } from "@/engine/learn/items";

const MATH = "__import__('math')";

/** The questions written for Running time and big O, each served as written. */
export const questions = [
  // Running time.
  written({
    id: "rt-grid",
    concept: "ds.running-time",
    mode: "fluency",
    difficulty: -1,
    seconds: 30,
    slot: "cx-steps",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `count = 0
for i in range(6):
    for j in range(4):
        count += 1
print(count)
`,
    },
    key: { kind: "output", expected: "24" },
    wrong: ["10", "30", "20"],
    explanation: "The inner loop runs 4 times for each of the 6 values of i, so count goes up 6 × 4 = 24 times.",
    hints: ["How many times does the inner loop run for one value of i?", "How many values does i take?"],
  }),
  written({
    id: "rt-triangle",
    concept: "ds.running-time",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 40,
    slot: "cx-steps",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `count = 0
for i in range(8):
    for j in range(i):
        count += 1
print(count)
`,
    },
    key: { kind: "output", expected: "28" },
    wrong: ["36", "64", "56"],
    explanation:
      "For i = 0, 1, …, 7 the inner loop runs i times, so count goes up 0 + 1 + ⋯ + 7 = 8 × 7 / 2 = 28 times.",
    hints: ["How many times does the inner loop run when i is 0? When i is 7?", "Add 0 + 1 + ⋯ + 7."],
  }),
  written({
    id: "rt-halving",
    concept: "ds.running-time",
    mode: "fluency",
    difficulty: 0,
    seconds: 40,
    slot: "cx-steps",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `n = 100
steps = 0
while n > 1:
    n = n // 2
    steps += 1
print(steps)
`,
    },
    key: { kind: "output", expected: "6" },
    wrong: ["7", "50", "5"],
    explanation: "n runs 100, 50, 25, 12, 6, 3, 1: six halvings, rounding down each time, to reach 1.",
    hints: ["Write down n after each pass.", "// rounds down: what is 25 // 2?"],
  }),
  written({
    id: "rt-pop-front",
    concept: "ds.running-time",
    mode: "fluency",
    difficulty: 0,
    seconds: 50,
    slot: "cx-costs",
    prompt:
      "A list holds 2,000 items. A loop takes them off one at a time with `xs.pop(0)`, and each `pop(0)` moves every item behind the first one place to the left. In all, how many times is an item moved one place?",
    question: { kind: "number" },
    key: { kind: "number", value: 1999000 },
    wrong: ["2000", "4000000", "2001000"],
    explanation:
      "The first pop moves 1,999 items, the next 1,998, and so on down to 0 for the last, so the moves add to 1999 + 1998 + ⋯ + 0 = 2000 × 1999 / 2 = 1,999,000.",
    hints: ["How many items are behind the first one at the first pop? At the last?", "Add an arithmetic series."],
    check: "sum(range(2000))",
  }),
  written({
    id: "rt-calls",
    concept: "ds.running-time",
    mode: "fluency",
    difficulty: 0,
    seconds: 50,
    slot: "cx-write",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `calls = 0

def split(n):
    global calls
    calls += 1
    if n > 1:
        split(n // 2)
        split(n // 2)

split(16)
print(calls)
`,
    },
    key: { kind: "output", expected: "31" },
    wrong: ["16", "32", "5"],
    explanation:
      "The calls form a tree: 1 call on 16, 2 on 8, 4 on 4, 8 on 2 and 16 on 1, which make no more calls. That is 1 + 2 + 4 + 8 + 16 = 31.",
    hints: ["How many calls are made on 8? On 4?", "Add the calls level by level."],
  }),
  written({
    id: "rt-doubling-outer",
    concept: "ds.running-time",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 75,
    slot: "cx-steps",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `n = 64
count = 0
i = 1
while i < n:
    for j in range(n):
        count += 1
    i = i * 2
print(count)
`,
    },
    key: { kind: "output", expected: "384" },
    explanation:
      "i takes the values 1, 2, 4, 8, 16 and 32, six passes of the while loop, and each pass runs the inner loop 64 times: 6 × 64 = 384.",
    hints: ["Which values does i take before it reaches 64?", "Each pass of the outer loop adds 64."],
  }),
  written({
    id: "rt-three",
    concept: "ds.running-time",
    mode: "reasoning",
    difficulty: 1,
    seconds: 90,
    slot: "cx-steps",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `n = 12
count = 0
for i in range(n):
    for j in range(i + 1, n):
        for k in range(j + 1, n):
            count += 1
print(count)
`,
    },
    key: { kind: "output", expected: "220" },
    explanation:
      "Each run of the body is one choice of three positions i < j < k from 12, and every such choice is met once: 12 choose 3 = 12 × 11 × 10 / 6 = 220.",
    hints: ["What do i, j and k always satisfy?", "Count the ways to choose three different numbers from 0 to 11."],
  }),
  written({
    id: "rt-copies",
    concept: "ds.running-time",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 90,
    slot: "cx-costs",
    prompt:
      "A list starts with room for 1 item. Whenever an append finds it full, it moves to a block with twice the room, copying every item it holds first. How many item copies are made in appending 1,000 items, one at a time, to the empty list?",
    question: { kind: "number" },
    key: { kind: "number", value: 1023 },
    explanation:
      "The list is full when it holds 1, 2, 4, …, 512 items, and each time it copies them all: 1 + 2 + 4 + ⋯ + 512 = 1023. At 1,000 items it has room for 1,024, so no more copies. About one copy for each append: amortised constant time.",
    hints: ["At which sizes is the list full?", "Add the copies at each of those sizes."],
    check: "sum(c for c in [2 ** k for k in range(20)] if c < 1000)",
  }),
  written({
    id: "rt-write-pairs",
    concept: "ds.running-time",
    mode: "reasoning",
    difficulty: 1,
    slot: "cx-write",
    prompt:
      "Define `count_pairs(xs, target)` that returns how many pairs of positions `i < j` have `xs[i] + xs[j] == target`. Go through `xs` once, keeping a dictionary of how many times each value has been met so far: each new value pairs with every earlier one that adds up with it to `target`. Then print `count_pairs([1, 5, 3, 3, 5, 1], 6)`.",
    question: {
      kind: "code",
      fileName: "pairs.py",
      starterCode: `def count_pairs(xs, target):
    return 0
`,
      tests: `def test_examples():
    expect_equal(count_pairs([1, 2, 3, 4], 5), 2)
    expect_equal(count_pairs([2, 2, 2], 4), 3)
    expect_equal(count_pairs([], 0), 0)
    expect_equal(count_pairs([5], 10), 0)


def test_a_long_list():
    expect_equal(count_pairs(list(range(2000)), 1999), 1000)


def test_program():
    expect_equal(output(), "5\\n")
`,
    },
    solution: `def count_pairs(xs, target):
    met = {}
    pairs = 0
    for v in xs:
        pairs += met.get(target - v, 0)
        met[v] = met.get(v, 0) + 1
    return pairs


print(count_pairs([1, 5, 3, 3, 5, 1], 6))
`,
    hints: [
      "For each value v, how many earlier values w have v + w == target?",
      "Look target - v up in the dictionary before counting v itself.",
    ],
  }),

  // Big O.
  written({
    id: "bo-n0",
    concept: "ds.big-o",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 40,
    slot: "cx-big-o",
    prompt: "What is the smallest whole number $n_0$ for which $3n + 40 \\le 4n$ for every $n \\ge n_0$?",
    question: { kind: "number" },
    key: { kind: "number", value: 40 },
    wrong: ["41", "10", "13"],
    explanation: "3n + 40 ≤ 4n is the same as 40 ≤ n, so it holds exactly from n = 40 on.",
    hints: ["Take 3n from both sides.", "Is the inequality allowed to be an equality?"],
    check: "min(m for m in range(1, 500) if all(3 * n + 40 <= 4 * n for n in range(m, 1000)))",
  }),
  written({
    id: "bo-degree",
    concept: "ds.big-o",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 40,
    slot: "cx-big-o",
    prompt: "A running time is $T(n) = \\frac{n(n - 1)(n - 2)}{6} + 50n$. It is $\\Theta(n^k)$ for which $k$?",
    question: { kind: "number" },
    key: { kind: "number", value: 3 },
    wrong: ["1", "2", "6"],
    explanation:
      "Multiplied out, n(n − 1)(n − 2)/6 is n³/6 − n²/2 + n/3, so T(n) is a polynomial of degree 3 with a positive leading term: Θ(n³).",
    hints: ["What is the highest power of n once the brackets are multiplied out?", "The 50n is a lower term."],
    check: `round(${MATH}.log2((lambda n: n * (n - 1) * (n - 2) / 6 + 50 * n)(2 * 10 ** 6) / (lambda n: n * (n - 1) * (n - 2) / 6 + 50 * n)(10 ** 6)))`,
  }),
  written({
    id: "bo-doubling",
    concept: "ds.big-o",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "cx-ladder",
    prompt:
      "A program's running time is $\\Theta(n^2)$. It takes 3 seconds on 10,000 items. About how many seconds does it take on 40,000 items?",
    question: { kind: "number" },
    key: { kind: "number", value: 48 },
    wrong: ["12", "6", "24"],
    explanation: "Four times as many items, squared, is 4² = 16 times as long: 3 × 16 = 48 seconds.",
    hints: ["By what factor does n grow?", "For n², time grows by that factor squared."],
    check: "3 * (40000 / 10000) ** 2",
  }),
  written({
    id: "bo-ladder-count",
    concept: "ds.big-o",
    mode: "fluency",
    difficulty: 0,
    seconds: 50,
    slot: "cx-ladder",
    prompt: "How many of $n \\log n$, $1000n^2$, $n^{2.5}$, $2^n$ and $n\\sqrt{n}$ are $O(n^2)$?",
    question: { kind: "number" },
    key: { kind: "number", value: 3 },
    wrong: ["2", "4", "1"],
    explanation:
      "n log n and n√n = n^1.5 grow more slowly than n², and 1000n² is n² times a constant, so those three are O(n²). n^2.5 and 2ⁿ outgrow any constant times n².",
    hints: ["A constant in front does not matter.", "Compare each power of n with 2."],
    check: `(lambda m: sum(1 for lf in [lambda n: m.log(n) + m.log(m.log(n)), lambda n: m.log(1000) + 2 * m.log(n), lambda n: 2.5 * m.log(n), lambda n: n * m.log(2), lambda n: 1.5 * m.log(n)] if lf(10 ** 6) - 2 * m.log(10 ** 6) <= lf(10 ** 3) - 2 * m.log(10 ** 3) + 1e-9))(${MATH})`,
  }),
  written({
    id: "bo-log-base",
    concept: "ds.big-o",
    mode: "fluency",
    difficulty: 0.5,
    seconds: 50,
    slot: "cx-ladder",
    prompt: "For every $n > 1$, $\\log_2 n = c \\cdot \\log_8 n$. What is $c$?",
    question: { kind: "number" },
    key: { kind: "number", value: 3 },
    wrong: ["4", "8", "2"],
    explanation:
      "8 = 2³, so if 8 to the power y is n, then 2 to the power 3y is n: log₂ n is 3 times log₈ n. Logarithms in different bases differ by a constant factor, which is why big O leaves the base out.",
    hints: ["Write 8 as a power of 2.", "If 8^y = n, what power of 2 is n?"],
    check: `round(${MATH}.log2(1000) / ${MATH}.log(1000, 8), 9)`,
  }),
  written({
    id: "bo-crossover",
    concept: "ds.big-o",
    mode: "reasoning",
    difficulty: 1,
    seconds: 90,
    slot: "cx-ladder",
    prompt:
      "Algorithm A takes $100 \\, n \\log_2 n$ steps and algorithm B takes $n^2$ steps. Among the powers of 2, what is the smallest $n$ for which A takes fewer steps than B?",
    question: { kind: "number" },
    key: { kind: "number", value: 1024 },
    explanation:
      "100 n log₂ n < n² is the same as 100 log₂ n < n. At n = 512 that is 900 < 512, false; at n = 1024 it is 1000 < 1024, true. Below a thousand or so, the n² algorithm is the quicker one.",
    hints: ["Divide both sides by n.", "Try n = 512 and n = 1024."],
    check: "next(2 ** k for k in range(1, 40) if 100 * 2 ** k * k < (2 ** k) ** 2)",
  }),
  written({
    id: "bo-write-n0",
    concept: "ds.big-o",
    mode: "reasoning",
    difficulty: 1,
    slot: "cx-big-o",
    prompt:
      "Define `smallest_n0(f, g, c, top)`, where `f` and `g` are functions of a whole number. It returns the smallest whole number `n0` from 1 to `top` for which `f(n) <= c * g(n)` holds for every `n` from `n0` to `top`, or `None` when it fails even at `n = top`. Then print `smallest_n0(lambda n: 3 * n * n + 10 * n + 5, lambda n: n * n, 4, 1000)`.",
    question: {
      kind: "code",
      fileName: "big_o.py",
      starterCode: `def smallest_n0(f, g, c, top):
    return 1
`,
      tests: `def test_a_line():
    expect_equal(smallest_n0(lambda n: n + 10, lambda n: n, 2, 100), 10)
    expect_equal(smallest_n0(lambda n: 2 * n, lambda n: n, 2, 50), 1)


def test_none_when_the_last_fails():
    expect_equal(smallest_n0(lambda n: n * n, lambda n: n, 5, 100), None)


def test_only_up_to_top():
    expect_equal(smallest_n0(lambda n: n * n, lambda n: n, 5, 5), 1)
    expect_equal(smallest_n0(lambda n: 7 - n, lambda n: 1, 2, 10), 5)


def test_program():
    expect_equal(output(), "11\\n")
`,
    },
    solution: `def smallest_n0(f, g, c, top):
    n0 = None
    for n in range(top, 0, -1):
        if f(n) <= c * g(n):
            n0 = n
        else:
            break
    return n0


print(smallest_n0(lambda n: 3 * n * n + 10 * n + 5, lambda n: n * n, 4, 1000))
`,
    hints: [
      "Work down from top: n0 can go no lower than the first n, counting down, at which the inequality fails.",
      "Stop at the first failure, and answer the n just above it.",
    ],
  }),
  written({
    id: "bo-prove",
    concept: "ds.big-o",
    mode: "reasoning",
    difficulty: 1,
    slot: "cx-prove",
    ...proof("Prove from the definition of big O that $4n^2 + 6n + 9 = O(n^2)$, and that $n^3$ is not $O(n^2)$.", {
      rubric: [
        {
          criterion: "definitions",
          guide:
            "For the first part, names a c and an n₀ and shows 4n² + 6n + 9 ≤ c·n² for every n ≥ n₀. For the second, negates the definition correctly: for every c > 0 and every n₀ there is an n ≥ n₀ with n³ > c·n².",
          concepts: ["ds.big-o", "logic.quantifiers"],
        },
        {
          criterion: "justified",
          guide: "Justifies each inequality used, such as 6n ≤ 6n² and 9 ≤ 9n² once n ≥ 1, at the c and n₀ chosen.",
          concepts: ["ds.big-o"],
        },
        {
          criterion: "strategy",
          guide:
            "For the second part, deals with every c at once, for instance by supposing a c and n₀ exist and finding an n beyond both that breaks the inequality; one c, or one n, is not enough.",
          concepts: ["logic.quantifiers"],
        },
        {
          criterion: "conclusion",
          guide: "Concludes both claims: the first bound holds, and n³ is not O(n²).",
        },
      ],
      solution: [
        "Take $c = 19$ and $n_0 = 1$. For $n \\ge 1$, $6n \\le 6n^2$ and $9 \\le 9n^2$.",
        "So $4n^2 + 6n + 9 \\le 4n^2 + 6n^2 + 9n^2 = 19n^2$ for every $n \\ge 1$, and $4n^2 + 6n + 9 = O(n^2)$.",
        "Now suppose $n^3 = O(n^2)$: there are $c > 0$ and $n_0$ with $n^3 \\le c n^2$ for every $n \\ge n_0$.",
        "For $n \\ge 1$, dividing by $n^2 > 0$ gives $n \\le c$ for every $n \\ge \\max(n_0, 1)$.",
        "But $n = \\max(n_0, 1) + \\lceil c \\rceil$ is at least $n_0$ and greater than $c$, a contradiction.",
        "So $n^3$ is not $O(n^2)$.",
      ].join("\n"),
      anchors: [
        {
          label: "complete",
          answer: [
            "For n ≥ 1, 6n ≤ 6n² and 9 ≤ 9n², so 4n² + 6n + 9 ≤ 19n². So c = 19, n₀ = 1 work and it is O(n²).",
            "Suppose n³ ≤ c·n² for all n ≥ n₀, for some c > 0 and n₀.",
            "Dividing by n², n ≤ c for every n ≥ n₀ (taking n₀ ≥ 1).",
            "But n = n₀ + ⌈c⌉ + 1 is at least n₀ and larger than c. Contradiction.",
            "So n³ is not O(n²).",
          ].join("\n"),
          scores: { definitions: 2, justified: 2, strategy: 2, conclusion: 2 },
          failsAt: null,
        },
        {
          label: "one c only",
          answer: [
            "4n² + 6n + 9 ≤ 4n² + 6n² + 9n² = 19n² when n ≥ 1, so it is O(n²) with c = 19 and n₀ = 1.",
            "For n³, take c = 1: n³ ≤ n² fails at n = 2, since 8 > 4.",
            "So n³ is not O(n²).",
          ].join("\n"),
          scores: { definitions: 1, justified: 2, strategy: 0, conclusion: 1 },
          failsAt: 3,
          failure: "quantifier-slip",
        },
        {
          label: "a c that does not work",
          answer: [
            "Take c = 5 and n₀ = 1: then 4n² + 6n + 9 ≤ 5n² for all n ≥ 1, so it is O(n²).",
            "If n³ ≤ c·n² for all n ≥ n₀, then n ≤ c for all n ≥ n₀, which is false for n larger than both c and n₀.",
            "So n³ is not O(n²).",
          ].join("\n"),
          scores: { definitions: 2, justified: 0, strategy: 2, conclusion: 1 },
          failsAt: 1,
          failure: "unjustified-step",
        },
        {
          label: "lower terms waved away",
          answer: [
            "The lower terms 6n and 9 do not matter, so 4n² + 6n + 9 is O(n²).",
            "n³ grows faster than n², so it is not O(n²).",
          ].join("\n"),
          scores: { definitions: 0, justified: 0, strategy: 0, conclusion: 0 },
          failsAt: 1,
          failure: "unjustified-step",
        },
      ],
      hints: [
        "For the first part, make every term a multiple of n², which works once n ≥ 1.",
        "For the second, suppose some c and n₀ work, divide by n², and find an n that breaks it.",
      ],
    }),
  }),
];
