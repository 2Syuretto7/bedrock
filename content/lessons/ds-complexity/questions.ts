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
    concept: "ds.amortised",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 90,
    slot: "am-doubling",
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
  // Amortised cost.
  written({
    id: "am-dear",
    concept: "ds.amortised",
    mode: "fluency",
    difficulty: 0,
    seconds: 50,
    slot: "am-doubling",
    prompt:
      "An array starts with room for 1 item and doubles its room whenever an append finds it full, copying every item it holds. Appends are numbered 1, 2, 3 and so on from an empty array. Which is the first append to copy more than 100 items?",
    question: { kind: "number" },
    key: { kind: "number", value: 129 },
    wrong: ["101", "128", "65"],
    explanation:
      "An append copies when it finds the array full, holding 1, 2, 4, 8, … items. The first power of 2 above 100 is 128, and the array holds 128 items just before append 129.",
    hints: ["At which sizes is the array full?", "The append that finds 128 items there is the 129th."],
    check: "next(k + 1 for k in range(1, 1000) if k & (k - 1) == 0 and k > 100)",
  }),
  written({
    id: "am-fixed",
    concept: "ds.amortised",
    mode: "fluency",
    difficulty: 0,
    seconds: 55,
    slot: "am-growth",
    prompt:
      "An array starts with room for 10 items and grows by 10 more places whenever an append finds it full, copying every item it holds. How many items are copied in appending 50 items to it, from empty?",
    question: { kind: "number" },
    key: { kind: "number", value: 100 },
    wrong: ["150", "50", "40"],
    explanation:
      "It is full when it holds 10, 20, 30 and 40 items, and copies them each time: 10 + 20 + 30 + 40 = 100. Room for 50 is enough for the last append, so there is no copy at 50.",
    hints: ["At which sizes does an append find it full?", "Is it full again before the 50th append?"],
    check: "sum(range(10, 50, 10))",
  }),
  written({
    id: "am-factor",
    concept: "ds.amortised",
    mode: "fluency",
    difficulty: 0.5,
    seconds: 50,
    slot: "am-growth",
    prompt:
      "An array triples its room whenever an append finds it full. By the bound in the lesson, at most how many items does it copy for each append, on average, however many appends are made?",
    question: { kind: "number" },
    key: { kind: "number", value: 1.5 },
    wrong: ["3", "2", "0.5"],
    explanation:
      "With growth by a factor r, the copies add up to less than r / (r − 1) times the number of appends. For r = 3 that is 3 / 2 = 1.5.",
    hints: ["The bound is r / (r − 1) copies an append.", "Put r = 3."],
    check: "3 / (3 - 1)",
  }),
  written({
    id: "am-flip",
    concept: "ds.amortised",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 40,
    slot: "am-counter",
    prompt: "A binary counter shows `10110111`. How many of its bits change when 1 is added to it?",
    question: { kind: "number" },
    key: { kind: "number", value: 4 },
    wrong: ["3", "1", "8"],
    explanation:
      "Adding 1 turns the three 1s at the right-hand end into 0s and the 0 before them into a 1: 10110111 becomes 10111000, four bits changed.",
    hints: ["Which 1s at the right-hand end become 0?", "Count the 0 that becomes 1 as well."],
    check: "bin(0b10110111 ^ (0b10110111 + 1)).count('1')",
  }),
  written({
    id: "am-thrash",
    concept: "ds.amortised",
    mode: "reasoning",
    difficulty: 1,
    seconds: 120,
    slot: "am-growth",
    prompt:
      "An array has room for 6 items and holds 6. It doubles its room when an append finds it full, and halves its room when a pop leaves it holding half its room or less, copying the items it keeps each time. Then come ten operations: append, pop, append, pop, and so on. How many items are copied in all?",
    question: { kind: "number" },
    key: { kind: "number", value: 60 },
    explanation:
      "The first append finds 6 of 6 and copies 6 into room for 12. The pop leaves 6 of 12, half, so the room halves to 6 and the 6 items are copied again. Every operation copies 6, so ten operations copy 60, however long it goes on. Halving only at a quarter full would copy none of them.",
    hints: [
      "Follow the room and the count through the first two operations.",
      "What state are you back in after them?",
    ],
    check:
      "(lambda: [s := {'room': 6, 'n': 6, 'copies': 0}, [(s.update(copies=s['copies'] + s['n'], room=s['room'] * 2) if s['n'] == s['room'] else None, s.update(n=s['n'] + 1)) if k % 2 == 0 else (s.update(n=s['n'] - 1), s.update(copies=s['copies'] + s['n'], room=s['room'] // 2) if s['n'] <= s['room'] // 2 else None) for k in range(10)], s['copies']][-1])()",
  }),
  written({
    id: "am-pop-all",
    concept: "ds.amortised",
    mode: "reasoning",
    difficulty: 1,
    seconds: 100,
    slot: "am-counter",
    prompt:
      "A stack starts empty. A program makes 300 operations on it, each either a push of one item or `pop_all`, which pops every item the stack holds, one at a time. At least one of the 300 is a `pop_all`. At most how many single pops can the 300 operations make in all?",
    question: { kind: "number" },
    key: { kind: "number", value: 299 },
    explanation:
      "An item can be popped only once, after it was pushed, so the pops are at most the pushes. With at least one pop_all, there are at most 299 pushes, and one pop_all at the end pops all 299. So although one pop_all can cost up to 299, the 300 operations cost at most about 600 steps: amortised 2 each.",
    hints: ["How many times can one item be popped?", "How many of the 300 can be pushes?"],
    check: "max(p for p in range(301) if 300 - p >= 1)",
  }),
  written({
    id: "am-write-array",
    concept: "ds.amortised",
    mode: "reasoning",
    difficulty: 1,
    slot: "am-doubling",
    prompt:
      'Write a class `Array` that keeps its items in a Python list of fixed length, its room, with `None` in the places not yet used, as a block of memory would. It starts with room for 1. `append(v)` puts `v` in the first unused place, first moving everything to a new list with twice the room when there is none, and adds the items it moved to `self.copies`, which starts at 0. `len(a)` is the number of items appended, `a[i]` is item `i` for `0 <= i < len(a)` and raises `IndexError` otherwise, and `a.room` is the length of the list it keeps. Then append the letters of `"amortised"` to an `Array` and print `len(a)`, `a.room`, `a.copies` and `a[8]` on one line.',
    question: {
      kind: "code",
      fileName: "array.py",
      starterCode: `class Array:
    def __init__(self):
        self.items = []
        self.copies = 0

    def append(self, v):
        self.items.append(v)
`,
      tests: `def test_starts_empty():
    a = Array()
    expect_equal(len(a), 0)
    expect_equal(a.room, 1)
    expect_equal(a.copies, 0)


def test_doubles():
    a = Array()
    rooms = []
    for v in range(9):
        a.append(v)
        rooms.append(a.room)
    expect_equal(rooms, [1, 2, 4, 4, 8, 8, 8, 8, 16])
    expect_equal(a.copies, 1 + 2 + 4 + 8)
    expect_equal([a[i] for i in range(9)], list(range(9)))


def test_index_error():
    a = Array()
    a.append("x")
    a.append("y")
    a.append("z")
    for bad in [3, 10]:
        try:
            a[bad]
        except IndexError:
            pass
        else:
            raise AssertionError(f"a[{bad}] gave no IndexError")


def test_many():
    a = Array()
    for v in range(100_000):
        a.append(v)
    expect_equal(a.copies < 2 * 100_000, True, f"{a.copies} copies")
    expect_equal(a.room, 131072)
    expect_equal(a[99_999], 99_999)


def test_program():
    expect_equal(output(), "9 16 15 d\\n")
`,
    },
    solution: `class Array:
    def __init__(self):
        self.room = 1
        self.block = [None]
        self.size = 0
        self.copies = 0

    def append(self, v):
        if self.size == self.room:
            bigger = [None] * (2 * self.room)
            for i in range(self.size):
                bigger[i] = self.block[i]
            self.copies += self.size
            self.block = bigger
            self.room *= 2
        self.block[self.size] = v
        self.size += 1

    def __len__(self):
        return self.size

    def __getitem__(self, i):
        if not 0 <= i < self.size:
            raise IndexError(i)
        return self.block[i]


a = Array()
for ch in "amortised":
    a.append(ch)
print(len(a), a.room, a.copies, a[8])
`,
    hints: [
      "Keep the size apart from the room: the list you keep is always as long as the room.",
      "In append, check for a full block first, then write the item at position size.",
    ],
  }),
  written({
    id: "am-write-flips",
    concept: "ds.amortised",
    mode: "reasoning",
    difficulty: 0.5,
    slot: "am-counter",
    prompt:
      "Define `flips(n)` that returns how many bits change, in all, when a binary counter counts from 0 up to `n` by adding 1 at a time. Adding 1 to `k` changes the 1s at the right-hand end of `k` and the 0 before them. It must answer for `n` up to 100,000 in well under a second. Then print `flips(16)` and `flips(1000)` on one line.",
    question: {
      kind: "code",
      fileName: "flips.py",
      starterCode: `def flips(n):
    return n
`,
      tests: `def test_small():
    expect_equal([flips(n) for n in range(9)], [0, 1, 3, 4, 7, 8, 10, 11, 15])


def test_fewer_than_twice():
    for n in [10, 100, 1000, 4096, 99_999]:
        expect_equal(flips(n) < 2 * n, True, f"flips({n}) = {flips(n)}")


def test_large():
    expect_equal(flips(100_000), 199_994)


def test_program():
    expect_equal(output(), "31 1994\\n")
`,
    },
    solution: `def flips(n):
    total = 0
    for k in range(n):
        changed = 1
        while k % 2 == 1:
            changed += 1
            k //= 2
        total += changed
    return total


print(flips(16), flips(1000))
`,
    hints: [
      "Adding 1 to k changes one bit for each 1 at its right-hand end, and one more.",
      "Count the 1s at the right-hand end by halving k while it is odd.",
    ],
  }),
];
