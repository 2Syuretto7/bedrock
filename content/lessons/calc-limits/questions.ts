import "server-only";
import { program, proof } from "@/content/make";
import { written } from "@/engine/learn/items";

const MATH = "__import__('math')";

/** The questions written for Limits, each served as written. */
export const questions = [
  // Limits of functions.
  written({
    id: "lm-hole",
    concept: "calc.limits",
    mode: "fluency",
    difficulty: -1,
    seconds: 35,
    slot: "lm-limits",
    prompt: "What is $\\lim_{x \\to 3} \\dfrac{x^2 - 9}{x - 3}$?",
    question: { kind: "number" },
    key: { kind: "number", value: 6 },
    wrong: ["0", "3", "9"],
    explanation:
      "x² − 9 = (x − 3)(x + 3), so for x ≠ 3 the fraction is x + 3, which tends to 6. The fraction has no value at 3 itself, and the limit never asks for one.",
    hints: ["Factorise the top.", "Cancel the factor that is 0 at x = 3."],
    check: "(lambda x: x + 3)(3)",
  }),
  written({
    id: "lm-poly",
    concept: "calc.limits",
    mode: "fluency",
    difficulty: -1,
    seconds: 30,
    slot: "lm-limits",
    prompt: "What is $\\lim_{x \\to -2} (x^3 + 4x)$?",
    question: { kind: "number" },
    key: { kind: "number", value: -16 },
    wrong: ["16", "0", "-8"],
    explanation: "A polynomial's limit is its value: (−2)³ + 4 × (−2) = −8 − 8 = −16.",
    hints: ["A polynomial has no holes.", "Put x = −2 in, minding the signs."],
    check: "(-2) ** 3 + 4 * (-2)",
  }),
  written({
    id: "lm-laws",
    concept: "calc.limits",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 45,
    slot: "lm-limits",
    prompt:
      "As $x \\to a$, $f(x) \\to 3$ and $g(x) \\to -2$. What is $\\lim_{x \\to a} \\dfrac{f(x)^2 + 4g(x)}{f(x) - g(x)}$?",
    question: { kind: "number" },
    key: { kind: "number", value: 0.2 },
    wrong: ["1", "3.4", "-0.2"],
    explanation:
      "By the limit laws the top tends to 3² + 4 × (−2) = 1 and the bottom to 3 − (−2) = 5, which is not 0, so the fraction tends to 1 ÷ 5 = 0.2.",
    hints: ["Work out the limit of the top and of the bottom separately.", "Mind the sign when taking away −2."],
    check: "(3 ** 2 + 4 * -2) / (3 - -2)",
  }),
  written({
    id: "lm-conjugate",
    concept: "calc.limits",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 90,
    slot: "lm-limits",
    prompt: "What is $\\lim_{x \\to 4} \\dfrac{\\sqrt{x} - 2}{x - 4}$?",
    question: { kind: "number" },
    key: { kind: "number", value: 0.25 },
    explanation: "x − 4 = (√x − 2)(√x + 2), so for x ≠ 4 the fraction is 1 ÷ (√x + 2), which tends to 1 ÷ 4 = 0.25.",
    hints: ["Write x − 4 as a difference of two squares.", "Which factor cancels?"],
    check: "1 / (4 ** 0.5 + 2)",
  }),
  written({
    id: "lm-cube-hole",
    concept: "calc.limits",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 90,
    slot: "lm-limits",
    prompt: "What is $\\lim_{x \\to 2} \\dfrac{x^3 - 8}{x^2 - 4}$?",
    question: { kind: "number" },
    key: { kind: "number", value: 3 },
    explanation:
      "Both top and bottom are 0 at 2, so both have x − 2 as a factor: x³ − 8 = (x − 2)(x² + 2x + 4) and x² − 4 = (x − 2)(x + 2). For x ≠ 2 the fraction is (x² + 2x + 4) ÷ (x + 2), which tends to 12 ÷ 4 = 3.",
    hints: ["A difference of cubes factorises too.", "Cancel x − 2 from top and bottom, then put x = 2 in."],
    check: "(2 ** 2 + 2 * 2 + 4) / (2 + 2)",
  }),
  written({
    id: "lm-one-sided",
    concept: "calc.limits",
    mode: "fluency",
    difficulty: 0,
    seconds: 40,
    slot: "lm-sides",
    prompt: "What is $\\lim_{x \\to 0^-} \\dfrac{|2x|}{x}$?",
    question: { kind: "number" },
    key: { kind: "number", value: -2 },
    wrong: ["2", "0", "-1"],
    explanation:
      "For negative x, |2x| = −2x, so the fraction is −2x ÷ x = −2 for every x below 0, and its limit from below is −2.",
    hints: ["What is |2x| when x is negative?", "From below means x < 0."],
    check: "(lambda x: abs(2 * x) / x)(-1e-9)",
  }),
  written({
    id: "lm-sided-abs",
    concept: "calc.limits",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 75,
    slot: "lm-sides",
    prompt: "What is $\\lim_{x \\to 5^-} \\dfrac{x^2 - 25}{|x - 5|}$?",
    question: { kind: "number" },
    key: { kind: "number", value: -10 },
    explanation:
      "For x < 5, |x − 5| = 5 − x = −(x − 5), so the fraction is (x − 5)(x + 5) ÷ (−(x − 5)) = −(x + 5), which tends to −10 from below. From above it would tend to 10.",
    hints: ["What is |x − 5| when x is below 5?", "Factorise the top, then cancel."],
    check: "-(5 + 5)",
  }),

  // Limits at infinity, and infinite limits.
  written({
    id: "lm-infinity",
    concept: "calc.limits-at-infinity",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 40,
    slot: "li-infinity",
    prompt: "What is $\\lim_{x \\to \\infty} \\dfrac{6x^2 - x}{3x^2 + 5}$?",
    question: { kind: "number" },
    key: { kind: "number", value: 2 },
    wrong: ["0", "6", "3"],
    explanation:
      "Dividing top and bottom by x² gives (6 − 1/x) ÷ (3 + 5/x²), and as x grows the small fractions tend to 0, leaving 6 ÷ 3 = 2.",
    hints: ["Divide top and bottom by the highest power of x.", "What do 1/x and 5/x² tend to?"],
    check: "(lambda x: (6 * x * x - x) / (3 * x * x + 5))(1e12)",
  }),
  written({
    id: "li-minus-infinity",
    concept: "calc.limits-at-infinity",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 40,
    slot: "li-infinity",
    prompt: "What is $\\lim_{x \\to -\\infty} \\dfrac{3x + 1}{1 - x}$?",
    question: { kind: "number" },
    key: { kind: "number", value: -3 },
    wrong: ["3", "1", "0"],
    explanation:
      "Divide top and bottom by x: (3 + 1/x) ÷ (1/x − 1). As x heads to −∞, 1/x tends to 0, leaving 3 ÷ (−1) = −3. Going left instead of right changes nothing here.",
    hints: ["Divide top and bottom by x.", "The bottom's x has a minus sign in front."],
    check: "(lambda x: (3 * x + 1) / (1 - x))(-1e12)",
  }),
  written({
    id: "li-side-blowup",
    concept: "calc.limits-at-infinity",
    mode: "fluency",
    difficulty: 0,
    seconds: 40,
    slot: "li-infinity",
    prompt: "What is $\\lim_{x \\to 3^-} \\dfrac{2}{x - 3}$?",
    question: { kind: "word" },
    key: { kind: "word", expected: "minus infinity", accept: ["negative infinity", "-infinity", "−infinity", "-∞", "−∞"] },
    wrong: ["plus infinity", "0", "does not exist"],
    explanation:
      "Just below 3, x − 3 is a small negative number, so 2 divided by it is a large negative number, and the closer x gets to 3, the larger. The fraction falls without bound: its limit from below is minus infinity.",
    hints: ["What sign is x − 3 when x is just below 3?", "What happens to 2 divided by a tiny number?"],
  }),
  written({
    id: "li-count-asymptotes",
    concept: "calc.limits-at-infinity",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 90,
    slot: "li-infinity",
    prompt: "How many vertical asymptotes does the graph of $y = \\dfrac{x - 1}{x^2 - 3x + 2}$ have?",
    question: { kind: "number" },
    key: { kind: "number", value: 1 },
    explanation:
      "x² − 3x + 2 = (x − 1)(x − 2), so the bottom is 0 at 1 and at 2. At 1 the top is 0 too: the x − 1 cancels, leaving 1 ÷ (x − 2), which tends to −1 there, so 1 is a hole, not an asymptote. At 2 the fraction blows up. One vertical asymptote, x = 2.",
    hints: ["Factorise the bottom.", "Where top and bottom are both 0, cancel first."],
    check: "len([r for r in (1, 2) if r - 1 != 0])",
  }),
  written({
    id: "li-root-difference",
    concept: "calc.limits-at-infinity",
    mode: "reasoning",
    difficulty: 1,
    seconds: 120,
    slot: "li-infinity",
    prompt: "What is $\\lim_{x \\to \\infty} \\left(\\sqrt{x^2 + 10x} - x\\right)$?",
    question: { kind: "number" },
    key: { kind: "number", value: 5 },
    explanation:
      "Multiply and divide by √(x² + 10x) + x: the top becomes (x² + 10x) − x² = 10x, so the expression is 10x ÷ (√(x² + 10x) + x). Dividing top and bottom by x gives 10 ÷ (√(1 + 10/x) + 1), which tends to 10 ÷ 2 = 5.",
    hints: ["Each term grows without bound: multiply by the conjugate.", "Then divide top and bottom by x."],
    check: "(lambda x: 10 * x / ((x * x + 10 * x) ** 0.5 + x))(1e12)",
  }),
  written({
    id: "li-growth-compare",
    concept: "calc.limits-at-infinity",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "li-growth",
    prompt: "What is $\\lim_{x \\to \\infty} \\dfrac{x^5 + 3^x}{2 \\cdot 3^x + x^2}$?",
    question: { kind: "number" },
    key: { kind: "number", value: 0.5 },
    wrong: ["0", "2", "1"],
    explanation:
      "3ˣ outgrows every power of x, so divide top and bottom by it: (x⁵/3ˣ + 1) ÷ (2 + x²/3ˣ). Both small fractions tend to 0, leaving 1 ÷ 2 = 0.5.",
    hints: ["Which term grows fastest?", "Divide top and bottom by it."],
    check: "(lambda x: (x ** 5 / 3 ** x + 1) / (2 + x ** 2 / 3 ** x))(400)",
  }),
  written({
    id: "li-log-ratio",
    concept: "calc.limits-at-infinity",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 90,
    slot: "li-growth",
    prompt: "What is $\\lim_{x \\to \\infty} \\dfrac{\\ln(x^3 + 1)}{\\ln x}$?",
    question: { kind: "number" },
    key: { kind: "number", value: 3 },
    explanation:
      "ln(x³ + 1) = ln(x³) + ln(1 + 1/x³) = 3 ln x + ln(1 + 1/x³). Dividing by ln x gives 3 + ln(1 + 1/x³) ÷ ln x, and the second part tends to 0 ÷ ∞, that is 0. So the limit is 3.",
    hints: ["Take x³ out as a factor inside the logarithm.", "Use ln(ab) = ln a + ln b."],
    check: `(lambda x: ${MATH}.log(x ** 3 + 1) / ${MATH}.log(x))(1e100)`,
  }),
  written({
    id: "li-write-race",
    concept: "calc.limits-at-infinity",
    mode: "reasoning",
    difficulty: 0.5,
    slot: "li-growth",
    ...program(
      "Every exponential with a base above 1 outgrows every power. Define `first_beyond(p)`, for a whole number `p >= 1`, that returns the smallest whole number `n >= 2` with `2 ** n > n ** p`; from there on, `2 ** n` stays ahead. Then print `first_beyond(10)`.",
      {
        fileName: "race.py",
        starterCode: "def first_beyond(p):\n    return 2\n",
        tests: `def test_small_powers():
    expect_equal(first_beyond(1), 2)
    expect_equal(first_beyond(2), 5)
    expect_equal(first_beyond(3), 10)


def test_larger_powers():
    expect_equal(first_beyond(4), 17)
    expect_equal(first_beyond(5), 23)


def test_program():
    expect_equal(output(), "59\\n")
`,
      },
      `def first_beyond(p):
    n = 2
    while 2 ** n <= n ** p:
        n += 1
    return n


print(first_beyond(10))
`,
      [
        "Start at n = 2 and count up while 2 ** n has not yet passed n ** p.",
        "Python's whole numbers are exact however large, so compare them directly.",
      ],
    ),
  }),

  // The squeeze theorem.
  written({
    id: "sq-wiggle",
    concept: "calc.squeeze",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 40,
    slot: "sq-squeeze",
    prompt: "What is $\\lim_{x \\to 0} x^4 \\cos\\dfrac{1}{x}$?",
    question: { kind: "number" },
    key: { kind: "number", value: 0 },
    wrong: ["1", "-1", "0.5"],
    explanation:
      "cos(1/x) has no limit at 0, but it always lies between −1 and 1, so x⁴ cos(1/x) lies between −x⁴ and x⁴. Both tend to 0, so by the squeeze theorem the product does too.",
    hints: ["How large can cos(1/x) ever be?", "Catch the function between two that tend to the same limit."],
    check: `(lambda x: x ** 4 * ${MATH}.cos(1 / x))(1e-5)`,
  }),
  written({
    id: "sq-far",
    concept: "calc.squeeze",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 40,
    slot: "sq-squeeze",
    prompt: "What is $\\lim_{x \\to \\infty} \\dfrac{3 + \\sin x}{x}$?",
    question: { kind: "number" },
    key: { kind: "number", value: 0 },
    wrong: ["3", "1", "4"],
    explanation:
      "The top lies between 2 and 4 whatever x is, so for x > 0 the fraction lies between 2/x and 4/x. Both tend to 0 as x grows, so the fraction is squeezed to 0.",
    hints: ["Between which two numbers does 3 + sin x always lie?", "Divide those bounds by x."],
    check: `(lambda x: (3 + ${MATH}.sin(x)) / x)(1e15)`,
  }),
  written({
    id: "sq-bounds",
    concept: "calc.squeeze",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "sq-squeeze",
    prompt:
      "For every $x$, $4x - 4 \\le f(x) \\le x^2$. What is $\\lim_{x \\to 2} f(x)$?",
    question: { kind: "number" },
    key: { kind: "number", value: 4 },
    wrong: ["2", "0", "8"],
    explanation:
      "As x → 2 the lower bound 4x − 4 tends to 4 and the upper bound x² tends to 4 as well, so f, caught between them, tends to 4 by the squeeze theorem. (The bounds touch at 2 because x² − (4x − 4) = (x − 2)².)",
    hints: ["Find the limit of each bound at 2.", "Do they agree?"],
    check: "4 * 2 - 4",
  }),
  written({
    id: "sq-one-minus-cos",
    concept: "calc.squeeze",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "sq-squeeze",
    prompt: "What is $\\lim_{x \\to 0} \\dfrac{1 - \\cos x}{x}$?",
    question: { kind: "number" },
    key: { kind: "number", value: 0 },
    wrong: ["0.5", "1", "2"],
    explanation:
      "(1 − cos x) ÷ x = x × (1 − cos x) ÷ x². The second factor tends to 1/2, and x tends to 0, so the product tends to 0 × 1/2 = 0.",
    hints: ["You know the limit of (1 − cos x) ÷ x².", "Write this fraction as x times that one."],
    check: `(lambda x: 2 * ${MATH}.sin(x / 2) ** 2 / x)(1e-12)`,
  }),
  written({
    id: "lm-sines",
    concept: "calc.squeeze",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 90,
    slot: "sq-squeeze",
    prompt: "What is $\\lim_{x \\to 0} \\dfrac{\\sin 5x}{\\sin 2x}$?",
    question: { kind: "number" },
    key: { kind: "number", value: 2.5 },
    explanation:
      "Write it as (sin 5x ÷ 5x) × (2x ÷ sin 2x) × (5 ÷ 2). The first two tend to 1, since sin t ÷ t → 1, so the limit is 5 ÷ 2 = 2.5.",
    hints: ["Use sin t ÷ t → 1 as t → 0, twice.", "Multiply and divide by 5x and by 2x."],
    check: `(lambda x: ${MATH}.sin(5 * x) / ${MATH}.sin(2 * x))(1e-7)`,
  }),
  written({
    id: "lm-cosine",
    concept: "calc.squeeze",
    mode: "reasoning",
    difficulty: 1,
    seconds: 120,
    slot: "sq-squeeze",
    prompt: "What is $\\lim_{x \\to 0} \\dfrac{1 - \\cos 2x}{x^2}$?",
    question: { kind: "number" },
    key: { kind: "number", value: 2 },
    explanation: "1 − cos 2x = 2 sin² x, so the fraction is 2 × (sin x ÷ x)², which tends to 2 × 1² = 2.",
    hints: ["Write 1 − cos 2x using sin x.", "Then use sin x ÷ x → 1."],
    check: `(lambda x: 2 * ${MATH}.sin(x) ** 2 / x ** 2)(1e-7)`,
  }),
  written({
    id: "sq-floor",
    concept: "calc.squeeze",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 90,
    slot: "sq-squeeze",
    prompt: "$\\lfloor x \\rfloor$ is the floor of $x$, the largest whole number at most $x$. What is $\\lim_{x \\to \\infty} \\dfrac{\\lfloor x \\rfloor}{x}$?",
    question: { kind: "number" },
    key: { kind: "number", value: 1 },
    explanation:
      "x − 1 < ⌊x⌋ ≤ x, so for x > 0 the fraction lies between (x − 1)/x = 1 − 1/x and 1. Both bounds tend to 1, so the fraction is squeezed to 1.",
    hints: ["How far below x can its floor be?", "Divide x − 1 < ⌊x⌋ ≤ x by x."],
    check: "(lambda x: __import__('math').floor(x) / x)(1e12 + 0.5)",
  }),
  written({
    id: "sq-sin-square",
    concept: "calc.squeeze",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 90,
    slot: "sq-squeeze",
    prompt: "What is $\\lim_{x \\to 0} \\dfrac{\\sin^2 3x}{x^2}$?",
    question: { kind: "number" },
    key: { kind: "number", value: 9 },
    explanation:
      "sin²(3x) ÷ x² = (sin 3x ÷ x)², and sin 3x ÷ x = 3 × (sin 3x ÷ 3x), which tends to 3. So the limit is 3² = 9.",
    hints: ["Write the fraction as a square.", "sin t ÷ t → 1 with t = 3x."],
    check: `(lambda x: ${MATH}.sin(3 * x) ** 2 / x ** 2)(1e-7)`,
  }),

  // Prove it.
  written({
    id: "lm-no-limit",
    concept: "calc.limits",
    mode: "reasoning",
    difficulty: 0.5,
    slot: "lm-prove",
    ...proof(
      "Let $f(x) = \\dfrac{x^2 - 4}{|x - 2|}$ for $x \\ne 2$. Find $\\lim_{x \\to 2^-} f(x)$ and $\\lim_{x \\to 2^+} f(x)$, and prove that $\\lim_{x \\to 2} f(x)$ does not exist.",
      {
        rubric: [
          {
            criterion: "strategy",
            guide:
              "Splits by the sign of x − 2, writes f without the absolute value on each side, and compares the two one-sided limits.",
            concepts: ["calc.limits"],
          },
          {
            criterion: "justified",
            guide:
              "Says |x − 2| = x − 2 for x > 2 and 2 − x for x < 2, factorises x² − 4 = (x − 2)(x + 2), and cancels using x ≠ 2, so that f(x) = x + 2 above 2 and −(x + 2) below; the limit laws then give 4 and −4.",
            concepts: ["calc.limits", "alg.factorise"],
          },
          {
            criterion: "cases",
            guide:
              "Treats both sides of 2. A proof that finds one side only, or drops the absolute value, scores 0.",
            concepts: ["calc.limits"],
          },
          {
            criterion: "conclusion",
            guide:
              "Concludes that the one-sided limits, −4 from below and 4 from above, differ, so the limit at 2 does not exist.",
          },
        ],
        solution: [
          "For $x \\ne 2$, $x^2 - 4 = (x - 2)(x + 2)$.",
          "If $x > 2$, then $|x - 2| = x - 2$, so $f(x) = \\frac{(x - 2)(x + 2)}{x - 2} = x + 2$, which tends to 4 as $x \\to 2^+$.",
          "If $x < 2$, then $|x - 2| = -(x - 2)$, so $f(x) = -(x + 2)$, which tends to $-4$ as $x \\to 2^-$.",
          "A limit exists exactly when both one-sided limits exist and are equal. Here they are $-4$ and $4$, which differ, so $\\lim_{x \\to 2} f(x)$ does not exist.",
        ].join("\n"),
        anchors: [
          {
            label: "complete",
            answer: [
              "x² − 4 = (x − 2)(x + 2).",
              "For x > 2, |x − 2| = x − 2, so f(x) = x + 2 → 4 as x → 2 from above.",
              "For x < 2, |x − 2| = 2 − x = −(x − 2), so f(x) = −(x + 2) → −4 from below.",
              "The one-sided limits are 4 and −4, which are different, so f has no limit at 2.",
            ].join("\n"),
            scores: { strategy: 2, justified: 2, cases: 2, conclusion: 2 },
            failsAt: null,
          },
          {
            label: "one side only",
            answer: [
              "For x > 2, |x − 2| = x − 2, so f(x) = (x − 2)(x + 2)/(x − 2) = x + 2.",
              "So f(x) → 4 as x → 2, and the limit is 4.",
            ].join("\n"),
            scores: { strategy: 1, justified: 1, cases: 0, conclusion: 0 },
            failsAt: 2,
            failure: "missing-case",
          },
          {
            label: "the absolute value dropped",
            answer: [
              "f(x) = (x² − 4)/(x − 2) = x + 2 for x ≠ 2.",
              "So from both sides f(x) → 4, and the limit is 4.",
            ].join("\n"),
            scores: { strategy: 0, justified: 0, cases: 0, conclusion: 0 },
            failsAt: 1,
            failure: "unjustified-step",
          },
          {
            label: "brief, the sign of |x − 2| unexplained",
            answer: [
              "Above 2, f(x) = x + 2, which tends to 4.",
              "Below 2, f(x) = −(x + 2), which tends to −4.",
              "The one-sided limits differ, so the limit does not exist.",
            ].join("\n"),
            scores: { strategy: 2, justified: 1, cases: 2, conclusion: 2 },
            failsAt: null,
          },
        ],
        hints: [
          "Write |x − 2| without the bars, once for x above 2 and once for x below.",
          "A limit exists only when the limits from the two sides agree.",
        ],
      },
    ),
  }),
  written({
    id: "sq-prove",
    concept: "calc.squeeze",
    mode: "reasoning",
    difficulty: 1,
    slot: "lm-prove",
    ...proof("Prove that $\\lim_{x \\to 0} x \\sin\\dfrac{1}{x} = 0$.", {
      rubric: [
        {
          criterion: "strategy",
          guide:
            "Uses the squeeze theorem, with bounds such as −|x| and |x|. The product law cannot be used, since sin(1/x) has no limit at 0.",
          concepts: ["calc.squeeze"],
        },
        {
          criterion: "justified",
          guide:
            "Says why the bounds hold, |sin(1/x)| ≤ 1 for every x ≠ 0, so |x sin(1/x)| ≤ |x|, and that both bounds tend to 0.",
          concepts: ["calc.squeeze", "alg.inequalities"],
        },
        {
          criterion: "cases",
          guide:
            "The bounds hold for negative x as well as positive. −x ≤ x sin(1/x) ≤ x is false for x < 0, so a proof with those bounds and no separate case for x < 0 scores 0.",
          concepts: ["alg.inequalities"],
        },
        {
          criterion: "conclusion",
          guide: "Concludes, by the squeeze theorem, that the limit is 0.",
        },
      ],
      solution: [
        "For every $x \\ne 0$, $-1 \\le \\sin\\frac{1}{x} \\le 1$, so $\\left|x \\sin\\frac{1}{x}\\right| = |x| \\left|\\sin\\frac{1}{x}\\right| \\le |x|$.",
        "That is, $-|x| \\le x \\sin\\frac{1}{x} \\le |x|$ for every $x \\ne 0$, positive or negative.",
        "As $x \\to 0$, $|x| \\to 0$ and $-|x| \\to 0$.",
        "So by the squeeze theorem $x \\sin\\frac{1}{x} \\to 0$. The product law is no help, as $\\sin\\frac{1}{x}$ has no limit at 0.",
      ].join("\n"),
      anchors: [
        {
          label: "complete",
          answer: [
            "For x ≠ 0, |sin(1/x)| ≤ 1, so |x sin(1/x)| ≤ |x|.",
            "So −|x| ≤ x sin(1/x) ≤ |x| for every x ≠ 0.",
            "Both −|x| and |x| tend to 0 as x → 0.",
            "By the squeeze theorem, x sin(1/x) → 0.",
          ].join("\n"),
          scores: { strategy: 2, justified: 2, cases: 2, conclusion: 2 },
          failsAt: null,
        },
        {
          label: "the product law",
          answer: [
            "x → 0 as x → 0.",
            "So by the product law, x sin(1/x) → 0 × lim sin(1/x) = 0.",
          ].join("\n"),
          scores: { strategy: 0, justified: 0, cases: 1, conclusion: 1 },
          failsAt: 2,
          failure: "unjustified-step",
        },
        {
          label: "bounds that fail for negative x",
          answer: [
            "Since −1 ≤ sin(1/x) ≤ 1, multiplying by x gives −x ≤ x sin(1/x) ≤ x.",
            "Both −x and x tend to 0.",
            "So by the squeeze theorem the limit is 0.",
          ].join("\n"),
          scores: { strategy: 2, justified: 1, cases: 0, conclusion: 1 },
          failsAt: 1,
          failure: "missing-case",
        },
        {
          label: "brief, the bounds' limits unsaid",
          answer: [
            "|x sin(1/x)| ≤ |x| because sine is between −1 and 1.",
            "So −|x| ≤ x sin(1/x) ≤ |x|, and the function is squeezed to 0.",
          ].join("\n"),
          scores: { strategy: 2, justified: 1, cases: 2, conclusion: 1 },
          failsAt: null,
        },
      ],
      hints: [
        "sin(1/x) has no limit at 0, so the product law cannot help.",
        "Catch x sin(1/x) between two functions that both tend to 0, for x of either sign.",
      ],
    }),
  }),
];
