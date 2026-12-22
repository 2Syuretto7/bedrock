import "server-only";
import { proof } from "@/content/make";
import { nmpy } from "@/content/numerical";
import { written } from "@/engine/learn/items";

/** The questions written for Cancellation and stable formulas. */
export const questions = [
  // Cancellation.
  written({
    id: "canc-digits",
    concept: "nm.cancellation",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 40,
    slot: "er-cancel",
    prompt:
      "Two stored numbers are each right to 10 significant digits, and they agree in the first 7. About how many digits of their difference are right?",
    question: { kind: "number" },
    key: { kind: "number", value: 3 },
    wrong: ["10", "7", "17"],
    explanation: "The 7 digits that agree cancel, which leaves the last 10 − 7 = 3.",
    hints: ["Which digits vanish in the subtraction?", "What is left of the 10?"],
    check: nmpy("10 - 7"),
  }),
  written({
    id: "canc-factor",
    concept: "nm.cancellation",
    mode: "fluency",
    difficulty: 0,
    seconds: 55,
    slot: "er-cancel",
    prompt:
      "The numbers $x = 100$ and $y = 99$ are each known with a relative error of at most $\\delta$. The relative error of $x - y$ is at most $k\\delta$. What is $k$?",
    question: { kind: "number" },
    key: { kind: "number", value: 199 },
    wrong: ["1", "2", "100"],
    explanation: "k = (|x| + |y|) / |x − y| = 199 / 1.",
    hints: ["The factor is a sum of sizes over the size of the difference."],
    check: nmpy("F(100 + 99, 100 - 99)"),
  }),
  written({
    id: "canc-which",
    concept: "nm.cancellation",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 45,
    slot: "er-cancel",
    prompt:
      "The positive numbers $x$ and $y$ are close to each other, and each has a small relative error. Which result can have a large one?",
    question: { kind: "choice", options: ["$x + y$", "$xy$", "$x - y$", "$\\frac{x}{y}$"] },
    key: { kind: "choice", correct: 2, options: 4 },
    explanation:
      "Only the difference is much smaller than what went into it, so the old errors are large beside it. In a product or a quotient the relative errors just add.",
    hints: ["Which result is tiny compared with x and y?"],
  }),
  written({
    id: "canc-stored",
    concept: "nm.cancellation",
    mode: "fluency",
    difficulty: 0,
    seconds: 55,
    slot: "er-cancel",
    prompt:
      "A machine rounds every number it stores to 4 significant digits. What does it get for $x - y$ when $x = 2.34562$ and $y = 2.34449$?",
    question: { kind: "number" },
    key: { kind: "number", value: 0.002 },
    wrong: ["0.00113", "0.001", "0"],
    explanation: "It stores 2.346 and 2.344, and their difference is 0.002. The true difference is 0.00113.",
    hints: ["Round x and y first.", "Then subtract what was stored."],
    check: nmpy('dig(dig("2.34562", 4) - dig("2.34449", 4), 4)'),
  }),
  written({
    id: "canc-exact",
    concept: "nm.cancellation",
    mode: "fluency",
    difficulty: 0.5,
    seconds: 45,
    slot: "er-cancel",
    prompt:
      "Two floats $x$ and $y$ satisfy $\\frac{y}{2} \\le x \\le 2y$. How large is the rounding error made in computing $x - y$?",
    question: {
      kind: "choice",
      options: ["There is none", "Up to $u|x - y|$", "Up to $u(|x| + |y|)$", "As large as $x - y$ itself"],
    },
    key: { kind: "choice", correct: 0, options: 4 },
    explanation:
      "This is Sterbenz's lemma: the difference is a float, so nothing is rounded. Any error in the result came in with x and y.",
    hints: ["Is the difference of two near floats itself a float?"],
  }),
  written({
    id: "canc-percent",
    concept: "nm.cancellation",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 100,
    slot: "er-cancel",
    prompt:
      "A machine rounds what it stores to 4 significant digits, then subtracts. For $x = 5.6784$ and $y = 5.6726$, by how many per cent of the true $x - y$ is its answer out? Give the nearest whole number.",
    question: { kind: "number" },
    key: { kind: "number", value: 14 },
    explanation:
      "It works out 5.678 − 5.673 = 0.005. The true difference is 0.0058, so it is out by 0.0008/0.0058, about 14 per cent.",
    hints: ["Find the stored numbers, then their difference.", "Divide the error by the true difference."],
    check: nmpy('round(100 * rel(dig("5.6784", 4) - dig("5.6726", 4), F("0.0058")))'),
  }),
  written({
    id: "canc-step",
    concept: "nm.cancellation",
    mode: "reasoning",
    difficulty: 1,
    seconds: 100,
    slot: "er-cancel",
    prompt:
      "A slope is worked out as $\\frac{f(x+h) - f(x)}{h}$. Its total error is about $h + \\frac{10^{-14}}{h}$: the first part from the curve, the second from rounding. For $h = 10^{-k}$ with $k$ a whole number, which $k$ makes the total least?",
    question: { kind: "number" },
    key: { kind: "number", value: 7 },
    explanation:
      "The two parts are equal when h² = 10⁻¹⁴, so h = 10⁻⁷ and the total is 2 × 10⁻⁷. A step ten times larger or smaller gives about 10⁻⁶.",
    hints: ["One part falls as h shrinks and the other grows. Where do they meet?", "Set h = 10⁻¹⁴/h."],
    check: nmpy("min(range(1, 14), key=lambda k: F(1, 10 ** k) + F(1, 10 ** (14 - k)))"),
  }),
  written({
    id: "canc-squares",
    concept: "nm.cancellation",
    mode: "reasoning",
    difficulty: 1,
    seconds: 100,
    slot: "er-cancel",
    prompt:
      "Some readings lie just above 4096 and have variance 1. In fp32, with 23 fraction bits, the variance is worked out as the mean of the squares less the square of the mean. Both of those lie just above $4096^2 = 2^{24}$. How far apart are neighbouring fp32 numbers there?",
    question: { kind: "number" },
    key: { kind: "number", value: 2 },
    explanation:
      "The gap just above 2²⁴ is 2²⁴ × 2⁻²³ = 2. So the difference can come out only as 0, 2, 4 and so on, and never as the true variance, 1.",
    hints: ["The gap above a power of 2 is that power times 2⁻²³."],
    check: nmpy("next(g for g in range(1, 9) if f32(2 ** 24 + g) == 2 ** 24 + g)"),
  }),
  written({
    id: "canc-prove",
    concept: "nm.cancellation",
    mode: "reasoning",
    difficulty: 1,
    slot: "er-prove",
    ...proof(
      "Let $x$ and $y$ be positive floats with $p$ significant bits and $y \\le x \\le 2y$. Take it that $x$ and $y$ are normal and nothing underflows. Prove that $x - y$ is a float, so that the machine computes it exactly.",
      {
        rubric: [
          {
            criterion: "strategy",
            guide:
              "Writes both floats as whole multiples of one unit, the unit in the last place of y, so that the difference is a whole multiple of it too.",
            concepts: ["nm.cancellation", "nm.ieee754"],
          },
          {
            criterion: "justified",
            guide:
              "Says why x is a multiple of ulp(y): x is at least y, so its own unit is ulp(y) or a power of 2 times it. Uses x ≤ 2y to get x − y ≤ y.",
            concepts: ["nm.rounding"],
          },
          {
            criterion: "conclusion",
            guide:
              "Concludes that x − y is m·ulp(y) with 0 ≤ m < 2^p, which p significant bits hold exactly, so it is a float and rounding leaves it alone. Zero may be passed over or noted.",
            concepts: ["nm.ieee754"],
          },
        ],
        solution: [
          "Let $\\eta = \\operatorname{ulp}(y)$. Then $y = n\\eta$ for a whole number $n < 2^p$, since $y$ has $p$ significant bits.",
          "As $x \\ge y$, the unit in the last place of $x$ is $\\eta$ or $\\eta$ times a power of 2. So $x$ is a whole multiple of $\\eta$ too.",
          "Hence $x - y = m\\eta$ for a whole number $m \\ge 0$.",
          "From $x \\le 2y$ we get $x - y \\le y$, so $m \\le n < 2^p$.",
          "A whole number below $2^p$ has at most $p$ significant bits, so $m\\eta$ is a float, or 0. The exact result is a float, and rounding to the nearest float does not change it. $\\blacksquare$",
        ].join("\n"),
        anchors: [
          {
            label: "complete",
            answer: [
              "Write e = ulp(y). y = n e with n an integer less than 2^p.",
              "x ≥ y, so the spacing of floats at x is e or 2e and so on, always e times a power of two. So x = k e with k an integer.",
              "x − y = (k − n)e, an integer multiple of e, and it is not negative.",
              "Since x ≤ 2y, x − y ≤ y, so k − n ≤ n < 2^p.",
              "An integer less than 2^p times a power of two fits in p significant bits, so x − y is a float. The machine returns the nearest float to x − y, which is x − y.",
            ].join("\n"),
            scores: { strategy: 2, justified: 2, conclusion: 2 },
            failsAt: null,
          },
          {
            label: "never says why x is a multiple of the unit",
            answer: [
              "Let e be the unit in the last place of y. Both x and y are integer multiples of e.",
              "So x − y = m e with m an integer.",
              "x − y ≤ y because x ≤ 2y, and y < 2^p e, so m < 2^p.",
              "So x − y needs at most p bits and is a float, hence there is no rounding.",
            ].join("\n"),
            scores: { strategy: 2, justified: 1, conclusion: 2 },
            failsAt: null,
          },
          {
            label: "never uses x at most 2y",
            answer: [
              "x and y are both integer multiples of ulp(y).",
              "So x − y is an integer multiple of ulp(y).",
              "Every integer multiple of ulp(y) is a float, so x − y is a float and is exact.",
            ].join("\n"),
            scores: { strategy: 2, justified: 0, conclusion: 0 },
            failsAt: 3,
            failure: "unjustified-step",
          },
          {
            label: "argues from the error bound",
            answer: [
              "The computed value is (x − y)(1 + δ) with |δ| ≤ u.",
              "x and y are close, so x − y is small and (x − y)δ is tiny.",
              "An error smaller than the spacing of floats must be 0, so x − y is exact.",
            ].join("\n"),
            scores: { strategy: 0, justified: 0, conclusion: 0 },
            failsAt: 3,
            failure: "non-sequitur",
          },
        ],
        hints: [
          "Measure both numbers in units of the last place of y, the smaller one.",
          "A whole number of units fits if there are fewer than 2 to the p of them. How large can x − y be?",
        ],
      },
    ),
  }),

  // Stable formulas.
  written({
    id: "stab-hypot",
    concept: "nm.stable-formulas",
    mode: "fluency",
    difficulty: 0,
    seconds: 60,
    slot: "er-stable",
    prompt: "Which of these keeps its digits when $x$ is very large?",
    question: {
      kind: "choice",
      options: [
        "$\\sqrt{x^2 + 1} - x$",
        "$x\\left(\\sqrt{1 + \\frac{1}{x^2}} - 1\\right)$",
        "$\\frac{1}{\\sqrt{x^2 + 1} + x}$",
        "$\\sqrt{x^2 + 1} - \\sqrt{x^2}$",
      ],
    },
    key: { kind: "choice", correct: 2, options: 4 },
    explanation:
      "All four are equal on paper. The others subtract two nearly equal numbers. This one adds two positive numbers, and the subtraction was done with algebra.",
    hints: ["Look for a subtraction of two numbers that nearly agree."],
  }),
  written({
    id: "stab-sign",
    concept: "nm.stable-formulas",
    mode: "fluency",
    difficulty: 0,
    seconds: 50,
    slot: "er-stable",
    prompt:
      "In $\\frac{-b \\pm \\sqrt{b^2 - 4ac}}{2a}$ let $b = 5000$, $a = 1$ and $c = 1$. Which root should be worked out from this formula directly?",
    question: {
      kind: "choice",
      options: ["The one with $+$", "The one with $-$", "Either, they are equally safe", "Neither is safe"],
    },
    key: { kind: "choice", correct: 1, options: 4 },
    explanation:
      "−5000 less a square root near 5000 adds two sizes, so nothing cancels. With the plus sign they nearly cancel, so that root comes from c divided by the first.",
    hints: ["−b is negative here. Which sign makes the size larger?"],
  }),
  written({
    id: "stab-other-root",
    concept: "nm.stable-formulas",
    mode: "fluency",
    difficulty: 0,
    seconds: 55,
    slot: "er-stable",
    prompt: "One root of $2x^2 - 100.04x + 2 = 0$ is 50. Use the product of the roots to get the other.",
    question: { kind: "number" },
    key: { kind: "number", value: 0.02 },
    wrong: ["0.04", "50.02", "0.01"],
    explanation: "The product of the roots is c/a = 1, so the other is 1/50 = 0.02.",
    hints: ["The two roots multiply to c/a."],
    check: nmpy("F(2, 2) / 50"),
  }),
  written({
    id: "stab-log",
    concept: "nm.stable-formulas",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "er-stable",
    prompt: "What does this program print?",
    question: { kind: "output", code: "import math\n\nx = 1e-17\nprint(math.log(1 + x))" },
    key: { kind: "output", expected: "0.0" },
    wrong: ["1e-17", "-inf", "1.0"],
    explanation:
      "1 + 10⁻¹⁷ rounds to 1, since the gap above 1 is about 2 × 10⁻¹⁶. The logarithm of 1 is 0. math.log1p(x) gives 1e-17.",
    hints: ["What is stored for 1 + x?"],
  }),
  written({
    id: "stab-squares",
    concept: "nm.stable-formulas",
    mode: "fluency",
    difficulty: 0.5,
    seconds: 60,
    slot: "er-stable",
    prompt:
      "A machine rounds every result to 3 significant digits. What does it get for $x^2 - y^2$, squaring first, when $x = 10.1$ and $y = 10$?",
    question: { kind: "number" },
    key: { kind: "number", value: 2 },
    wrong: ["2.01", "2.1", "0"],
    explanation:
      "10.1² = 102.01 is stored as 102, and 102 − 100 = 2. Written as (x − y)(x + y) it would give 0.1 × 20.1 = 2.01, which is exact.",
    hints: ["Round each square to 3 digits before subtracting."],
    check: nmpy('dig(dig(F("10.1") ** 2, 3) - 100, 3)'),
  }),
  written({
    id: "stab-cosine",
    concept: "nm.stable-formulas",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 75,
    slot: "er-stable",
    prompt:
      "For small $x$, $1 - \\cos x$ is about $\\frac{x^2}{2}$. A program works out `1 - math.cos(1e-9)` in fp64. What does it get?",
    question: { kind: "number" },
    key: { kind: "number", value: 0 },
    explanation:
      "The cosine is 1 − 5 × 10⁻¹⁹, much nearer to 1 than to the float below it, about 10⁻¹⁶ away. So it is stored as 1, and 1 − 1 = 0.",
    hints: ["How far is the cosine from 1?", "Is there a float that near to 1, other than 1?"],
    check: nmpy("1 - math.cos(1e-9)"),
  }),
  written({
    id: "stab-toy-root",
    concept: "nm.stable-formulas",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 110,
    slot: "er-stable",
    prompt:
      "A machine rounds every result to 4 significant digits. For $x^2 - 80x + 1 = 0$ it finds $\\sqrt{80^2 - 4} = 79.97$. What does it get for the small root from the usual formula, $\\frac{80 - 79.97}{2}$?",
    question: { kind: "number" },
    key: { kind: "number", value: 0.015 },
    explanation:
      "80 − 79.97 = 0.03, and half of that is 0.015. The true root is 0.0125. The safe way gives (80 + 79.97)/2 = 80, to 4 digits, and then 1/80 = 0.0125.",
    hints: ["Nothing more needs rounding: just do the two steps."],
    check: nmpy("dig(dig(80 - dig(math.sqrt(6396), 4), 4) / 2, 4)"),
  }),
  written({
    id: "stab-conjugate",
    concept: "nm.stable-formulas",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 100,
    slot: "er-stable",
    prompt:
      "Rewrite $\\sqrt{10^{10} + 3} - 10^5$ so that nothing cancels, then estimate it. The value is about $k \\times 10^{-6}$. What whole number is $k$?",
    question: { kind: "number" },
    key: { kind: "number", value: 15 },
    explanation: "It equals 3 / (√(10¹⁰ + 3) + 10⁵), which is about 3 / (2 × 10⁵) = 15 × 10⁻⁶.",
    hints: ["Multiply above and below by the sum of the two.", "Both parts of the new bottom are about 10⁵."],
    check: nmpy("round(3 / (math.sqrt(10 ** 10 + 3) + 10 ** 5) * 10 ** 6)"),
  }),
  written({
    id: "stab-code",
    concept: "nm.stable-formulas",
    mode: "reasoning",
    difficulty: 0.5,
    slot: "er-stable",
    prompt:
      "Define `roots(a, b, c)`: the two real roots of $ax^2 + bx + c$ as a list, the smaller first, each right to nearly every digit even when one is tiny beside the other. You may take it that $a$ and $c$ are not 0 and $b^2 > 4ac$.",
    question: {
      kind: "code",
      fileName: "roots.py",
      starterCode: `import math


def roots(a, b, c):
    d = math.sqrt(b * b - 4 * a * c)
    return sorted([(-b - d) / (2 * a), (-b + d) / (2 * a)])
`,
      tests: `def test_ordinary_roots():
    small, large = roots(1.0, -5.0, 6.0)
    expect_close(small, 2.0, 1e-12)
    expect_close(large, 3.0, 1e-12)


def test_a_tiny_root_with_b_negative():
    small, large = roots(1.0, -1e8, 1.0)
    expect_close(small / 1e-8, 1.0, 1e-12, "The small root should be 1e-08 to twelve digits")
    expect_close(large / 1e8, 1.0, 1e-12)


def test_a_tiny_root_with_b_positive():
    small, large = roots(2.0, 4e9, 2.0)
    expect_close(small / -2e9, 1.0, 1e-12)
    expect_close(large / -5e-10, 1.0, 1e-12, "The root nearer 0 should be -5e-10 to twelve digits")


def test_roots_of_opposite_signs():
    small, large = roots(-1.0, 1e7, 3.0)
    expect_close(small / -3e-7, 1.0, 1e-12, "The root nearer 0 should be -3e-07 to twelve digits")
    expect_close(large / 1e7, 1.0, 1e-12)


def test_no_middle_term():
    small, large = roots(1.0, 0.0, -4.0)
    expect_close(small, -2.0, 1e-12)
    expect_close(large, 2.0, 1e-12)
`,
    },
    solution: `import math


def roots(a, b, c):
    d = math.sqrt(b * b - 4 * a * c)
    q = -(b + d) / 2 if b >= 0 else -(b - d) / 2
    return sorted([q / a, c / q])
`,
    hints: [
      "Work out the root where -b and the square root add in size, whichever sign b has.",
      "The other root is c divided by the q you have, since the roots multiply to c/a.",
    ],
  }),

  // Log-sum-exp.
  written({
    id: "lse-equal",
    concept: "nm.log-sum-exp",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 45,
    slot: "er-lse",
    prompt: "What is $\\operatorname{LSE}(0, 0, 0, 0)$?",
    question: { kind: "choice", options: ["$0$", "$1$", "$\\ln 4$", "$4$"] },
    key: { kind: "choice", correct: 2, options: 4 },
    explanation: "Each exponential is 1, so the sum is 4 and its logarithm is ln 4.",
    hints: ["Work out the sum of the exponentials first."],
  }),
  written({
    id: "lse-shift",
    concept: "nm.log-sum-exp",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "er-lse",
    prompt: "$\\operatorname{LSE}(5, 7) = a$. What is $\\operatorname{LSE}(105, 107)$?",
    question: { kind: "choice", options: ["$a$", "$a + 100$", "$a + 200$", "$a e^{100}$"] },
    key: { kind: "choice", correct: 1, options: 4 },
    explanation: "Every exponential is multiplied by e¹⁰⁰, so the sum is too, and its logarithm goes up by 100.",
    hints: ["What does adding 100 to a score do to its exponential?", "Then take the logarithm."],
  }),
  written({
    id: "lse-overflow",
    concept: "nm.log-sum-exp",
    mode: "fluency",
    difficulty: 0.5,
    seconds: 55,
    slot: "er-lse",
    prompt:
      "On a GPU, a softmax of the scores 1000 and 0 is worked out in fp64 by taking the exponentials as they are. Which two chances come out?",
    question: {
      kind: "choice",
      options: ["1 and 0", "Infinity and 0", "0.5 and 0.5", "NaN and 0"],
    },
    key: { kind: "choice", correct: 3, options: 4 },
    explanation:
      "The first exponential is infinity, and so is the sum. Infinity over infinity has no answer, and 1 over infinity is 0.",
    hints: ["What is the sum of the two exponentials?", "What is infinity over infinity?"],
  }),
  written({
    id: "lse-near-max",
    concept: "nm.log-sum-exp",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "er-lse",
    prompt: "To the nearest whole number, what is $\\operatorname{LSE}(-40, -90, -75)$?",
    question: { kind: "number" },
    key: { kind: "number", value: -40 },
    wrong: ["-205", "-90", "-68"],
    explanation:
      "The largest score is far above the rest, so the log-sum-exp is the largest score and next to nothing more.",
    hints: ["Log-sum-exp is a soft maximum."],
    check: nmpy("round(lse([-40, -90, -75]))"),
  }),
  written({
    id: "lse-subtract",
    concept: "nm.log-sum-exp",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 40,
    slot: "er-lse",
    prompt: "A softmax of the scores 1198, 1200 and 1190 must not overflow. What is taken from every score first?",
    question: { kind: "number" },
    key: { kind: "number", value: 1200 },
    wrong: ["1190", "1196", "3588"],
    explanation: "The largest, 1200. The scores become −2, 0 and −10, so no exponential is more than 1.",
    hints: ["After the shift, no score should be above 0."],
    check: nmpy("max(1198, 1200, 1190)"),
  }),
  written({
    id: "lse-bits",
    concept: "nm.log-sum-exp",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 80,
    slot: "er-lse",
    prompt:
      "A model gives eight tokens the same score, 900. Its loss on the right one is $\\operatorname{LSE} - 900$ nats. What is that loss in bits?",
    question: { kind: "number" },
    key: { kind: "number", value: 3 },
    explanation: "LSE = 900 + ln 8, so the loss is ln 8 nats, which is log₂ 8 = 3 bits: a perplexity of 8.",
    hints: ["Shift by 900. What is the sum of the exponentials then?", "Divide nats by ln 2 to get bits."],
    check: nmpy("round(lse([0] * 8) / math.log(2), 9)"),
  }),
  written({
    id: "lse-logit",
    concept: "nm.log-sum-exp",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 80,
    slot: "er-lse",
    prompt:
      "The loss on a logit $x$ with label $y$ is $\\max(x, 0) - xy + \\ln(1 + e^{-|x|})$. A model is sure and wrong: $x = 250$ and $y = 0$. What is the loss, to the nearest whole number?",
    question: { kind: "number" },
    key: { kind: "number", value: 250 },
    explanation:
      "max(250, 0) − 0 + ln(1 + e⁻²⁵⁰) = 250, near enough. Going through the chance, 1 − 1 = 0 would have given an infinite loss.",
    hints: ["Put the numbers in. How large is the last part?"],
    check: nmpy("round(max(250, 0) - 0 + math.log1p(math.exp(-250)))"),
  }),
  written({
    id: "lse-room",
    concept: "nm.log-sum-exp",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 80,
    slot: "er-lse",
    prompt:
      "A model scores 65,536 tokens, and the largest score is 20. The log-sum-exp is then at most $20 + k\\ln 2$. What is the smallest $k$ that is sure to do?",
    question: { kind: "number" },
    key: { kind: "number", value: 16 },
    explanation:
      "It is at most the maximum plus ln n, and 65,536 = 2¹⁶, so ln n = 16 ln 2. It reaches that when every score is 20.",
    hints: ["The bound is the maximum plus ln n.", "Which power of 2 is 65,536?"],
    check: nmpy("round(math.log(65536) / math.log(2))"),
  }),
  written({
    id: "lse-code",
    concept: "nm.log-sum-exp",
    mode: "reasoning",
    difficulty: 0.5,
    slot: "er-lse",
    prompt:
      "Define `log_softmax(xs)`: the logarithm of each chance that a softmax gives the scores in the list `xs`. It must work for scores of any size, and must never give minus infinity for a chance that is only very small.",
    question: {
      kind: "code",
      fileName: "log_softmax.py",
      starterCode: `import math


def log_softmax(xs):
    total = sum(math.exp(x) for x in xs)
    return [math.log(math.exp(x) / total) for x in xs]
`,
      tests: `def close(got, wanted):
    expect_equal(len(got), len(wanted), "There should be one answer for each score")
    for g, w in zip(got, wanted):
        expect_close(g, w, 1e-9)


def test_small_scores():
    close(log_softmax([0.0, 0.0]), [-0.6931471805599453, -0.6931471805599453])
    close(log_softmax([1.0, 2.0, 3.0]), [-2.4076059644443806, -1.4076059644443804, -0.4076059644443804])


def test_scores_that_would_overflow():
    close(log_softmax([1000.0, 1000.0]), [-0.6931471805599453, -0.6931471805599453])
    close(log_softmax([1001.0, 1002.0, 1003.0]), [-2.4076059644443806, -1.4076059644443804, -0.4076059644443804])


def test_scores_that_would_underflow():
    close(log_softmax([-1000.0, -1000.0]), [-0.6931471805599453, -0.6931471805599453])


def test_a_chance_too_small_to_store():
    close(log_softmax([0.0, -2000.0]), [0.0, -2000.0])
    close(log_softmax([-900.0, 900.0, 900.0]), [-1800.6931471805599, -0.6931471805599453, -0.6931471805599453])


def test_one_score():
    close(log_softmax([42.0]), [0.0])
`,
    },
    solution: `import math


def log_softmax(xs):
    top = max(xs)
    lse = top + math.log(sum(math.exp(x - top) for x in xs))
    return [x - lse for x in xs]
`,
    hints: [
      "Work out the log-sum-exp first, with the largest score taken away inside and put back outside.",
      "The logarithm of a chance is the score less the log-sum-exp, so no chance is ever formed.",
    ],
  }),
];
