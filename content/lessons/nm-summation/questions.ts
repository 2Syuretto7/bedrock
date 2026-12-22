import "server-only";
import { proof } from "@/content/make";
import { nmpy } from "@/content/numerical";
import { written } from "@/engine/learn/items";

/** The questions written for Long sums. */
export const questions = [
  // Sums in a row.
  written({
    id: "lsum-bound",
    concept: "nm.summation",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 45,
    slot: "sm-row",
    prompt:
      "A loop adds 1,001 positive floats one after another. At most about how many units of roundoff $u$ is the relative error of the total?",
    question: { kind: "number" },
    key: { kind: "number", value: 1000 },
    wrong: ["1", "31", "2000"],
    explanation: "The first term meets 1,000 additions, each rounded once, so the bound is (n − 1)u = 1000u.",
    hints: ["How many additions does the first term meet?"],
    check: nmpy("1001 - 1"),
  }),
  written({
    id: "lsum-stall",
    concept: "nm.summation",
    mode: "fluency",
    difficulty: 0.5,
    seconds: 55,
    slot: "sm-row",
    prompt:
      "An fp16 number has 10 bits of fraction. A counter in fp16 starts at 0 and goes up by 1 again and again. At what number does it stop moving?",
    question: { kind: "number" },
    key: { kind: "number", value: 2048 },
    wrong: ["1024", "4096", "65504"],
    explanation: "At 2¹¹ = 2048 the gap to the next float becomes 2. Adding 1 gives a tie, which goes back to 2048.",
    hints: [
      "Where does the gap between neighbours become 2?",
      "With 11 significant bits, whole numbers are exact up to which power of 2?",
    ],
    check: nmpy("next(n for n in range(1, 70000) if f16(n + 1) == n)"),
  }),
  written({
    id: "lsum-typical",
    concept: "nm.summation",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "sm-row",
    prompt:
      "Rounding errors go up as often as down, so the error of a sum usually grows like a random walk. The list becomes 100 times as long. By what factor does the usual error grow, measured in units of $u$ times the total?",
    question: { kind: "number" },
    key: { kind: "number", value: 10 },
    wrong: ["100", "2", "20"],
    explanation: "It grows like √n, and √100 = 10. Only the worst case grows like n.",
    hints: ["How far does a random walk usually get in n steps?"],
    check: nmpy("math.isqrt(100)"),
  }),
  written({
    id: "lsum-order",
    concept: "nm.summation",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "sm-row",
    prompt:
      "The numbers $1, \\frac12, \\frac13, \\dots, \\frac{1}{10^6}$ are added in a row in fp32. Which order gives the smallest error?",
    question: {
      kind: "choice",
      options: [
        "Largest first",
        "Smallest first",
        "Any order, since the numbers are the same",
        "Large and small in turn",
      ],
    },
    key: { kind: "choice", correct: 1, options: 4 },
    explanation:
      "Smallest first keeps the total small while the small terms go in, so little of them is rounded away. Largest first adds them to a total far larger than they are.",
    hints: ["When is a small term rounded most: beside a small total or a large one?"],
  }),
  written({
    id: "lsum-absorb",
    concept: "nm.summation",
    mode: "fluency",
    difficulty: 0,
    seconds: 50,
    slot: "sm-row",
    prompt:
      "Near 4096, neighbouring fp16 numbers are 4 apart. An fp16 total stands at 4096 and 1.5 is added. What is the total now?",
    question: { kind: "number" },
    key: { kind: "number", value: 4096 },
    wrong: ["4097.5", "4098", "4100"],
    explanation: "4097.5 is nearer to 4096 than to 4100, so the term is absorbed.",
    hints: ["Which two fp16 numbers is the exact sum between?"],
    check: nmpy("f16(4096 + 1.5)"),
  }),
  written({
    id: "lsum-loss",
    concept: "nm.summation",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 80,
    slot: "sm-row",
    prompt:
      "The losses of $2^{20}$ tokens, all positive, are added in a row in fp32, where $u = 2^{-24}$. The worst relative error is about $2^{-k}$. What whole number is $k$?",
    question: { kind: "number" },
    key: { kind: "number", value: 4 },
    explanation:
      "The bound is about nu = 2²⁰ × 2⁻²⁴ = 2⁻⁴, which is 6 per cent. In practice it would be far less, but nothing promises that.",
    hints: ["Multiply n by u."],
    check: nmpy("round(-math.log2((2 ** 20 - 1) * 2.0 ** -24))"),
  }),
  written({
    id: "lsum-lost",
    concept: "nm.summation",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 80,
    slot: "sm-row",
    prompt:
      "A machine keeps 3 significant digits. Its total stands at 640, and it adds 0.3 to it 50 times, one at a time. By how much is the final total too small?",
    question: { kind: "number" },
    key: { kind: "number", value: 15 },
    explanation: "Each 640.3 is stored as 640, so nothing is ever added. The true total is 640 + 50 × 0.3 = 655.",
    hints: ["What is 640.3 to 3 digits?", "Then what does the next addition do?"],
    check: nmpy(
      '640 + 50 * F("0.3") - __import__("functools").reduce(lambda t, _: dig(t + F("0.3"), 3), range(50), F(640))',
    ),
  }),
  written({
    id: "lsum-small-first",
    concept: "nm.summation",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 90,
    slot: "sm-row",
    prompt:
      "A machine keeps 3 significant digits. It has to add 731 and twenty numbers that are each 0.4. It adds the twenty small ones first, and then 731. What does it get?",
    question: { kind: "number" },
    key: { kind: "number", value: 739 },
    explanation:
      "Twenty times 0.4 is 8, with no rounding on the way, since every total has 2 digits. Then 731 + 8 = 739, which is exact. In the other order it would stay at 731.",
    hints: ["Is any total of the small numbers rounded?", "Then add 731 and round to 3 digits."],
    check: nmpy('dig(__import__("functools").reduce(lambda t, _: dig(t + F("0.4"), 3), range(20), F(0)) + 731, 3)'),
  }),
  written({
    id: "lsum-code",
    concept: "nm.summation",
    mode: "reasoning",
    difficulty: 0,
    slot: "sm-row",
    prompt:
      "Define `sum32(xs)`: the total that a loop in fp32 gives for the list `xs`. Python's floats are fp64, so round with the function `fp32` that is given: each term as it comes in, and the total after every addition.",
    question: {
      kind: "code",
      fileName: "sum_fp.py",
      starterCode: `import struct


def fp32(x):
    # The fp32 number nearest to x.
    return struct.unpack("<f", struct.pack("<f", x))[0]


def sum32(xs):
    return fp32(sum(xs))
`,
      tests: `def test_a_short_list():
    expect_equal(sum32([0.5, 0.25, 4.0]), 4.75)
    expect_equal(sum32([]), 0.0)


def test_a_counter_stops():
    expect_equal(sum32([16777216.0, 1.0, 1.0, 1.0]), 16777216.0, "Each 1 should be absorbed by a total of 2 to the 24")


def test_small_terms_first():
    expect_equal(sum32([1.0, 1.0, 1.0, 1.0, 16777216.0]), 16777220.0)


def test_ten_tenths():
    expect_equal(sum32([0.1] * 10), 1.0000001192092896)


def test_many_tenths():
    expect_equal(sum32([0.1] * 100000), 9998.556640625, "The errors should pile up as they do in fp32")
`,
    },
    solution: `import struct


def fp32(x):
    # The fp32 number nearest to x.
    return struct.unpack("<f", struct.pack("<f", x))[0]


def sum32(xs):
    total = 0.0
    for x in xs:
        total = fp32(total + fp32(x))
    return total
`,
    hints: ["Keep a total in a loop, and round it every time it changes.", "Round the term too, before it is added."],
  }),

  // Pairwise and Kahan summation.
  written({
    id: "kah-levels",
    concept: "nm.compensated-summation",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 45,
    slot: "sm-better",
    prompt: "Pairwise summation adds 1,024 floats. How many additions does each term take part in?",
    question: { kind: "number" },
    key: { kind: "number", value: 10 },
    wrong: ["1023", "512", "32"],
    explanation: "The list is halved until one term is left: 1,024 = 2¹⁰, so the tree has 10 levels.",
    hints: ["How many times can 1,024 be halved before 1 is left?"],
    check: nmpy("math.ceil(math.log2(1024))"),
  }),
  written({
    id: "kah-meaning",
    concept: "nm.compensated-summation",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "sm-better",
    prompt: "In Kahan summation, what does the correction $c = (t - s) - y$ hold?",
    question: {
      kind: "choice",
      options: [
        "The rounding error of the addition just made",
        "The largest term so far",
        "The mean of the terms so far",
        "The error of the whole sum if it had been added in a row",
      ],
    },
    key: { kind: "choice", correct: 0, options: 4 },
    explanation:
      "t − s is what really went into the total and y is what should have. Their difference is what rounding put in.",
    hints: ["What would c be if nothing were ever rounded?"],
  }),
  written({
    id: "kah-growth",
    concept: "nm.compensated-summation",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "sm-better",
    prompt: "Which is the bound on the relative error of Kahan's sum of $n$ positive floats?",
    question: {
      kind: "choice",
      options: ["About $nu$", "About $u\\log_2 n$", "About $2u$", "About $\\sqrt{n}\\,u$"],
    },
    key: { kind: "choice", correct: 2, options: 4 },
    explanation: "Each rounding error is paid back at the next step, so they do not pile up, however long the list is.",
    hints: ["Does it grow with the number of terms?"],
  }),
  written({
    id: "kah-first-step",
    concept: "nm.compensated-summation",
    mode: "fluency",
    difficulty: 0.5,
    seconds: 60,
    slot: "sm-better",
    prompt:
      "A machine keeps 3 significant digits. In Kahan summation $s = 200$ and $c = 0$, and the next term is 0.3. What is $c$ after this step?",
    question: { kind: "number" },
    key: { kind: "number", value: -0.3 },
    wrong: ["0.3", "0", "200.3"],
    explanation: "y = 0.3, and 200.3 is stored as t = 200. So c = (200 − 200) − 0.3 = −0.3.",
    hints: ["What is stored for s + y?", "Then c = (t − s) − y."],
    check: nmpy('(lambda y: dig(dig(200 + y, 3) - 200, 3) - y)(F("0.3"))'),
  }),
  written({
    id: "kah-fsum",
    concept: "nm.compensated-summation",
    mode: "fluency",
    difficulty: 0.5,
    seconds: 45,
    slot: "sm-better",
    prompt: "What does this program print?",
    question: { kind: "output", code: "import math\n\nprint(math.fsum([1e16, 1.0, -1e16]))" },
    key: { kind: "output", expected: "1.0" },
    wrong: ["0.0", "2.0", "1e+16"],
    explanation: "math.fsum gives the exact sum, rounded once. A loop would lose the 1 beside 1e16 and end at 0.0.",
    hints: ["What does math.fsum promise that a loop does not?"],
  }),
  written({
    id: "kah-second-step",
    concept: "nm.compensated-summation",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 90,
    slot: "sm-better",
    prompt:
      "A machine keeps 3 significant digits. Kahan summation stands at $s = 300$ and $c = -0.4$, and the next term is 0.3. What is the new total?",
    question: { kind: "number" },
    key: { kind: "number", value: 301 },
    explanation:
      "y = 0.3 − (−0.4) = 0.7, and 300.7 is stored as 301. Without the correction, 300.3 would have been stored as 300.",
    hints: ["First take c from the term. Mind the sign.", "Then add to 300 and round to 3 digits."],
    check: nmpy('dig(300 + dig(F("0.3") - F("-0.4"), 3), 3)'),
  }),
  written({
    id: "kah-ratio",
    concept: "nm.compensated-summation",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 80,
    slot: "sm-better",
    prompt:
      "For 1,024 positive floats, how many times larger is the error bound of a sum in a row than that of a pairwise sum?",
    question: { kind: "number" },
    key: { kind: "number", value: 102.3 },
    explanation: "The bounds are 1023u and 10u, and 1023 / 10 = 102.3.",
    hints: ["Each bound is the most additions any term meets, times u."],
    check: nmpy("F(1024 - 1, 10)"),
  }),
  written({
    id: "kah-mixed-signs",
    concept: "nm.compensated-summation",
    mode: "reasoning",
    difficulty: 1,
    seconds: 90,
    slot: "sm-better",
    prompt:
      "Kahan's error is at most about $2u\\sum|x_i|$. The sizes of some terms add up to 6,000,000, but the terms have both signs and add up to only 3. The relative error of Kahan's sum is at most about $ku$. What is $k$?",
    question: { kind: "number" },
    key: { kind: "number", value: 4000000 },
    explanation:
      "The relative error is the error over the size of the sum: 2u × 6,000,000 / 3 = 4,000,000u. No way of adding undoes the cancelling.",
    hints: ["Divide the bound by the size of the sum itself."],
    check: nmpy("F(2 * 6000000, 3)"),
  }),
  written({
    id: "kah-code",
    concept: "nm.compensated-summation",
    mode: "reasoning",
    difficulty: 0.5,
    slot: "sm-better",
    prompt:
      "Define `kahan32(xs)`: Kahan summation in fp32. Give back the pair `(s, c)`, the total and the last correction. Round each term with the function `fp32` that is given, and round after every addition and subtraction.",
    question: {
      kind: "code",
      fileName: "kahan.py",
      starterCode: `import struct


def fp32(x):
    # The fp32 number nearest to x.
    return struct.unpack("<f", struct.pack("<f", x))[0]


def kahan32(xs):
    s = 0.0
    c = 0.0
    for x in xs:
        s = fp32(s + fp32(x))
    return s, c
`,
      tests: `def test_nothing_to_correct():
    expect_equal(kahan32([0.5, 0.25, 4.0]), (4.75, 0.0))
    expect_equal(kahan32([]), (0.0, 0.0))


def test_the_correction_is_kept():
    expect_equal(kahan32([16777216.0, 1.0]), (16777216.0, -1.0), "The 1 that was absorbed should be in the correction")


def test_the_correction_is_paid_back():
    expect_equal(kahan32([16777216.0, 1.0, 1.0]), (16777218.0, 0.0))
    expect_equal(kahan32([16777216.0, 1.0, 1.0, 1.0]), (16777220.0, 1.0))


def test_many_tenths():
    s, c = kahan32([0.1] * 100000)
    expect_equal(s, 10000.0, "A sum in a row gives 9998.556640625 here")
    expect_close(c, -0.00014901161193847656, 1e-15)
`,
    },
    solution: `import struct


def fp32(x):
    # The fp32 number nearest to x.
    return struct.unpack("<f", struct.pack("<f", x))[0]


def kahan32(xs):
    s = 0.0
    c = 0.0
    for x in xs:
        y = fp32(fp32(x) - c)
        t = fp32(s + y)
        c = fp32(fp32(t - s) - y)
        s = t
    return s, c
`,
    hints: [
      "Four steps for each term: y, then t, then the new c, then s.",
      "Round t − s before taking y away from it.",
    ],
  }),
  written({
    id: "kah-prove",
    concept: "nm.compensated-summation",
    mode: "reasoning",
    difficulty: 1,
    slot: "sm-prove",
    ...proof(
      "Let $P(x_1, \\dots, x_n)$ be the pairwise sum of $n = 2^k$ floats: for $k = 0$ it is $x_1$, and otherwise it is $\\operatorname{fl}(P(x_1, \\dots, x_{n/2}) + P(x_{n/2+1}, \\dots, x_n))$. Prove by induction on $k$ that $P = \\sum_i x_i(1 + \\theta_i)$ with $|\\theta_i| \\le (1 + u)^k - 1$ for every $i$. Nothing overflows or underflows. Then deduce that the error of $P$ is at most $((1 + u)^k - 1)\\sum_i |x_i|$.",
      {
        rubric: [
          {
            criterion: "cases",
            guide:
              "Does the base case k = 0, where P = x₁ and θ₁ = 0, and states the hypothesis for lists of length 2^k, for every such list.",
            concepts: ["dm.induction"],
          },
          {
            criterion: "strategy",
            guide:
              "Applies the hypothesis to both halves of a list of length 2^(k+1), then one factor 1 + δ with |δ| ≤ u for the last addition, so 1 + θᵢ′ = (1 + θᵢ)(1 + δ).",
            concepts: ["nm.compensated-summation", "nm.rounding"],
          },
          {
            criterion: "justified",
            guide:
              "Bounds |θᵢ′| = |θᵢ + δ + θᵢδ| ≤ ((1 + u)^k − 1)(1 + u) + u = (1 + u)^(k+1) − 1, or an equal argument, with no step assumed.",
            concepts: ["nm.compensated-summation"],
          },
          {
            criterion: "conclusion",
            guide: "Writes the error as Σ xᵢθᵢ and bounds it by the triangle inequality to reach the stated result.",
            concepts: ["nm.summation"],
          },
        ],
        solution: [
          "Base case: for $k = 0$ the sum is $x_1$ itself, so $\\theta_1 = 0 = (1 + u)^0 - 1$.",
          "Suppose the claim holds for every list of length $2^k$, and take a list of length $2^{k+1}$. Each half has length $2^k$, so the two half sums together are $\\sum_i x_i(1 + \\theta_i)$ with $|\\theta_i| \\le (1 + u)^k - 1$.",
          "The last addition is rounded once: $P = (1 + \\delta)\\sum_i x_i(1 + \\theta_i)$ with $|\\delta| \\le u$. So $P = \\sum_i x_i(1 + \\theta_i')$ where $1 + \\theta_i' = (1 + \\delta)(1 + \\theta_i)$.",
          "Then $\\theta_i' = \\theta_i(1 + \\delta) + \\delta$, and $|\\theta_i'| \\le ((1 + u)^k - 1)(1 + u) + u = (1 + u)^{k+1} - 1$. This is the claim for $k + 1$, so by induction it holds for every $k$.",
          "The error is $P - \\sum_i x_i = \\sum_i x_i\\theta_i$. By the triangle inequality its size is at most $\\sum_i |x_i||\\theta_i| \\le ((1 + u)^k - 1)\\sum_i |x_i|$. $\\blacksquare$",
        ].join("\n"),
        anchors: [
          {
            label: "complete",
            answer: [
              "Induction on k. k = 0: P = x1, so θ1 = 0, and (1+u)^0 − 1 = 0. Fine.",
              "Assume it for all lists of length 2^k. Take 2^(k+1) numbers. Both halves have length 2^k, so the left sum is Σ xi(1+θi) over the left half and the right sum the same over the right half, with |θi| ≤ (1+u)^k − 1.",
              "The final addition gives P = (left + right)(1+δ), |δ| ≤ u. So each xi is multiplied by (1+θi)(1+δ) = 1 + θi', where θi' = θi + δ + θiδ.",
              "|θi'| ≤ |θi|(1+u) + u ≤ ((1+u)^k − 1)(1+u) + u = (1+u)^(k+1) − 1. Done by induction.",
              "Finally P − Σxi = Σ xiθi, and |Σ xiθi| ≤ Σ|xi||θi| ≤ ((1+u)^k − 1)Σ|xi|.",
            ].join("\n"),
            scores: { cases: 2, strategy: 2, justified: 2, conclusion: 2 },
            failsAt: null,
          },
          {
            label: "by following one term up the tree, induction left thin",
            answer: [
              "For k = 0 there is no addition and θ = 0.",
              "Going from 2^k to 2^(k+1), both halves satisfy the claim by hypothesis, and one more rounding multiplies every term by the same 1 + δ, with |δ| ≤ u.",
              "So 1 + θi' = (1+θi)(1+δ), which lies between (1−u)^(k+1) and (1+u)^(k+1). As 1 − (1−u)^(k+1) ≤ (1+u)^(k+1) − 1, we have |θi'| ≤ (1+u)^(k+1) − 1.",
              "The error Σ xiθi is then at most ((1+u)^k − 1)Σ|xi| by the triangle inequality.",
            ].join("\n"),
            scores: { cases: 2, strategy: 2, justified: 1, conclusion: 2 },
            failsAt: null,
          },
          {
            label: "assumes the bound for the whole list",
            answer: [
              "For k = 0 it is true.",
              "Suppose θi is at most (1+u)^k − 1. Then for k + 1 it is at most (1+u)^(k+1) − 1, by the same reasoning.",
              "So by induction it holds for all k, and the error is at most ((1+u)^k − 1)Σ|xi|.",
            ].join("\n"),
            scores: { cases: 1, strategy: 0, justified: 0, conclusion: 1 },
            failsAt: 2,
            failure: "circular-step",
          },
          {
            label: "uses the bound for a sum in a row",
            answer: [
              "There are n − 1 additions in all, each with relative error at most u.",
              "So the relative error is at most (n − 1)u = (2^k − 1)u.",
              "Since (1+u)^k − 1 is about ku, the bound follows.",
            ].join("\n"),
            scores: { cases: 0, strategy: 0, justified: 0, conclusion: 0 },
            failsAt: 3,
            failure: "non-sequitur",
          },
        ],
        hints: [
          "A list of length 2 to the k + 1 is two lists of length 2 to the k, then one more addition.",
          "The last rounding multiplies every term by the same 1 + δ. Multiply it into 1 + θᵢ.",
        ],
      },
    ),
  }),

  // Reproducibility.
  written({
    id: "rep-why",
    concept: "nm.reproducibility",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 45,
    slot: "sm-same",
    prompt: "The same list is added on 4 GPUs and then on 8, and the last digits differ. What is the likely reason?",
    question: {
      kind: "choice",
      options: [
        "The terms are grouped differently, so they round differently",
        "Eight GPUs hold more digits than four",
        "One of the GPUs is faulty",
        "A GPU adds a little random noise to each sum",
      ],
    },
    key: { kind: "choice", correct: 0, options: 4 },
    explanation:
      "Rounded addition is not associative. Each GPU adds its own share, so the number of GPUs decides the grouping.",
    hints: ["What does the number of machines change about the sum?"],
  }),
  written({
    id: "rep-group",
    concept: "nm.reproducibility",
    mode: "fluency",
    difficulty: 0,
    seconds: 55,
    slot: "sm-same",
    prompt:
      "A machine keeps 3 significant digits. It works out $(250 + 0.3) + 0.3$ as 250. What does it get for $250 + (0.3 + 0.3)$?",
    question: { kind: "number" },
    key: { kind: "number", value: 251 },
    wrong: ["250", "250.6", "252"],
    explanation: "0.3 + 0.3 = 0.6 exactly, and 250.6 is stored as 251.",
    hints: ["Do the bracket first. Is it rounded?", "Round 250.6 to 3 digits."],
    check: nmpy('dig(250 + dig(F("0.3") * 2, 3), 3)'),
  }),
  written({
    id: "rep-test",
    concept: "nm.reproducibility",
    mode: "fluency",
    difficulty: 0.5,
    seconds: 60,
    slot: "sm-same",
    prompt:
      "Two programs each add the same million positive fp32 numbers, where $u \\approx 6 \\times 10^{-8}$, in different orders. Which test tells you whether the totals `a` and `b` agree as well as they should?",
    question: {
      kind: "choice",
      options: ["`a == b`", "`abs(a - b) <= 1e-12 * abs(a)`", "`abs(a - b) <= 1e-4 * abs(a)`", "`abs(a - b) <= 1e-4`"],
    },
    key: { kind: "choice", correct: 2, options: 4 },
    explanation:
      "The usual error is about √n × u = 1000 × 6 × 10⁻⁸ = 6 × 10⁻⁵ of the total. The first two demand more than fp32 has, and the last does not grow with the size of the total.",
    hints: ["Work out √n times u.", "Should the tolerance depend on the size of the total?"],
  }),
  written({
    id: "rep-fixed",
    concept: "nm.reproducibility",
    mode: "fluency",
    difficulty: 0,
    seconds: 50,
    slot: "sm-same",
    prompt: "What makes a parallel sum give the same bits however many workers there are?",
    question: {
      kind: "choice",
      options: [
        "Giving each worker an equal share",
        "Adding each share to the total as soon as it is ready",
        "Cutting the list into blocks of a fixed size, joined in a fixed order",
        "Using fp64 in place of fp32",
      ],
    },
    key: { kind: "choice", correct: 2, options: 4 },
    explanation:
      "Then the grouping depends on the list alone. An equal share changes with the number of workers, and more digits only make the differences smaller.",
    hints: ["The grouping must not depend on who does the work, or on when."],
  }),
  written({
    id: "rep-groupings",
    concept: "nm.reproducibility",
    mode: "fluency",
    difficulty: 0.5,
    seconds: 50,
    slot: "sm-same",
    prompt:
      "Floats satisfy $a + b = b + a$ exactly. In how many ways can three floats be added that may round differently?",
    question: { kind: "number" },
    key: { kind: "number", value: 3 },
    wrong: ["1", "2", "6"],
    explanation: "All that matters is which one is left until last: (a + b) + c, (a + c) + b or (b + c) + a.",
    hints: ["Two of them are added first. How many choices of those two are there?"],
    check: nmpy("math.comb(3, 2)"),
  }),
  written({
    id: "rep-workers",
    concept: "nm.reproducibility",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 100,
    slot: "sm-same",
    prompt:
      "A machine keeps 3 significant digits and must add 420, 0.4, 0.4 and 0.4, in that order. One worker adds them in a row. Two workers take two numbers each, and their totals are added. How much larger is the answer from two workers?",
    question: { kind: "number" },
    key: { kind: "number", value: 1 },
    explanation:
      "In a row every 0.4 is absorbed: 420. With two workers, 420 + 0.4 is 420 and 0.4 + 0.4 is 0.8, and 420.8 is stored as 421.",
    hints: ["In a row, what happens to each 0.4?", "What does the second worker hand over?"],
    check: nmpy('(lambda r, s: r(r(420 + s) + r(s + s)) - r(r(r(420 + s) + s) + s))(lambda v: dig(v, 3), F("0.4"))'),
  }),
  written({
    id: "rep-tolerance",
    concept: "nm.reproducibility",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 75,
    slot: "sm-same",
    prompt:
      "A test allows two totals of $2^{14}$ positive fp32 numbers a relative difference of $nu$, with $u = 2^{-24}$. That is $2^{-k}$. What is $k$?",
    question: { kind: "number" },
    key: { kind: "number", value: 10 },
    explanation: "2¹⁴ × 2⁻²⁴ = 2⁻¹⁰, about one part in a thousand.",
    hints: ["Multiply the two powers of 2."],
    check: nmpy("24 - 14"),
  }),
  written({
    id: "rep-blocks",
    concept: "nm.reproducibility",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 90,
    slot: "sm-same",
    prompt:
      "A list of 4,096 numbers is cut into blocks of 256. Each block is added in a row, and then the block totals are added in a row. What is the most additions that any one number takes part in?",
    question: { kind: "number" },
    key: { kind: "number", value: 270 },
    explanation: "255 in its own block, then 15 more among the 16 block totals: 270. In a row it would be 4,095.",
    hints: ["How many additions does the first number of a block meet?", "How many block totals are there?"],
    check: nmpy("(256 - 1) + (4096 // 256 - 1)"),
  }),
  written({
    id: "rep-code",
    concept: "nm.reproducibility",
    mode: "reasoning",
    difficulty: 0.5,
    slot: "sm-same",
    prompt:
      "Define `tree_sum(xs)`: the sum of the list `xs` as a fixed tree, so that any number of workers who follow it get the same bits. An empty list gives `0.0` and a list of one float gives that float. A longer list is cut after its first `len(xs) // 2` items, each part is added in the same way, and the two totals are added.",
    question: {
      kind: "code",
      fileName: "tree.py",
      starterCode: `def tree_sum(xs):
    return float(sum(xs))
`,
      tests: `def test_short_lists():
    expect_equal(tree_sum([]), 0.0)
    expect_equal(tree_sum([2.5]), 2.5)
    expect_equal(tree_sum([1.0, 2.0, 4.0]), 7.0)


def test_the_tree_is_followed():
    expect_equal(tree_sum([1e16, 1.0, 1.0, 1.0]), 1.0000000000000002e16)
    expect_equal(tree_sum([1.0, 1e16, -1e16, 1.0]), 0.0, "(1 + 1e16) + (-1e16 + 1) should lose both ones")


def test_an_odd_length():
    expect_equal(tree_sum([1e16, 1.0, -1e16]), 0.0, "The first part of three items should be one item long")
    expect_equal(tree_sum([1e16, -1e16, 1.0]), 0.0)


def test_a_long_list():
    expect_equal(tree_sum([0.1] * 1000), 100.0)
    expect_close(tree_sum([0.5] * 100000), 50000.0, 1e-12)
`,
    },
    solution: `def tree_sum(xs):
    if not xs:
        return 0.0
    if len(xs) == 1:
        return xs[0]
    middle = len(xs) // 2
    return tree_sum(xs[:middle]) + tree_sum(xs[middle:])
`,
    hints: [
      "Two easy cases first: no items, and one item.",
      "Otherwise call the function on each part and add the two answers.",
    ],
  }),
];
