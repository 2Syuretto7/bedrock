import "server-only";
import { proof } from "@/content/make";
import { written } from "@/engine/learn/items";

const MATH = "__import__('math')";
const REDUCE = "__import__('functools').reduce";

/** The questions written for Limits and continuity, each served as written. */
export const questions = [
  // Limits.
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
    id: "lm-delta",
    concept: "calc.limits",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "lm-limits",
    prompt:
      "$\\lim_{x \\to 1} (5x - 2) = 3$. What is the largest $\\delta$ for which $0 < |x - 1| < \\delta$ guarantees $|(5x - 2) - 3| < 0.1$?",
    question: { kind: "number" },
    key: { kind: "number", value: 0.02 },
    wrong: ["0.1", "0.5", "0.01"],
    explanation:
      "|(5x − 2) − 3| = 5|x − 1|, which is below 0.1 exactly when |x − 1| < 0.1 ÷ 5 = 0.02. Any larger δ lets in an x where the gap reaches 0.1.",
    hints: ["Write (5x − 2) − 3 in terms of x − 1.", "Divide the tolerance by the slope."],
    check: "0.1 / 5",
  }),
  written({
    id: "lm-poly",
    concept: "calc.limits",
    mode: "fluency",
    difficulty: -1,
    seconds: 30,
    slot: "lm-laws",
    prompt: "What is $\\lim_{x \\to -2} (x^3 + 4x)$?",
    question: { kind: "number" },
    key: { kind: "number", value: -16 },
    wrong: ["16", "0", "-8"],
    explanation: "A polynomial's limit is its value: (−2)³ + 4 × (−2) = −8 − 8 = −16.",
    hints: ["A polynomial has no holes.", "Put x = −2 in, minding the signs."],
    check: "(-2) ** 3 + 4 * (-2)",
  }),
  written({
    id: "lm-infinity",
    concept: "calc.limits",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 40,
    slot: "lm-laws",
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
    id: "lm-one-sided",
    concept: "calc.limits",
    mode: "fluency",
    difficulty: 0,
    seconds: 40,
    slot: "lm-laws",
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
    id: "lm-conjugate",
    concept: "calc.limits",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 90,
    slot: "lm-laws",
    prompt: "What is $\\lim_{x \\to 4} \\dfrac{\\sqrt{x} - 2}{x - 4}$?",
    question: { kind: "number" },
    key: { kind: "number", value: 0.25 },
    explanation: "x − 4 = (√x − 2)(√x + 2), so for x ≠ 4 the fraction is 1 ÷ (√x + 2), which tends to 1 ÷ 4 = 0.25.",
    hints: ["Write x − 4 as a difference of two squares.", "Which factor cancels?"],
    check: "1 / (4 ** 0.5 + 2)",
  }),
  written({
    id: "lm-sines",
    concept: "calc.limits",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 90,
    slot: "lm-laws",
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
    concept: "calc.limits",
    mode: "reasoning",
    difficulty: 1,
    seconds: 120,
    slot: "lm-laws",
    prompt: "What is $\\lim_{x \\to 0} \\dfrac{1 - \\cos 2x}{x^2}$?",
    question: { kind: "number" },
    key: { kind: "number", value: 2 },
    explanation: "1 − cos 2x = 2 sin² x, so the fraction is 2 × (sin x ÷ x)², which tends to 2 × 1² = 2.",
    hints: ["Write 1 − cos 2x using sin x.", "Then use sin x ÷ x → 1."],
    check: `(lambda x: 2 * ${MATH}.sin(x) ** 2 / x ** 2)(1e-7)`,
  }),
  written({
    id: "lm-prove",
    concept: "calc.limits",
    mode: "reasoning",
    difficulty: 1,
    slot: "lm-prove",
    ...proof("Prove from the ε–δ definition that $\\lim_{x \\to 2} x^2 = 4$.", {
      rubric: [
        {
          criterion: "definitions",
          guide:
            "Sets out the definition: for every ε > 0, finds a δ > 0 such that 0 < |x − 2| < δ implies |x² − 4| < ε, with δ depending only on ε.",
          concepts: ["calc.limits", "logic.quantifiers"],
        },
        {
          criterion: "strategy",
          guide:
            "Factorises |x² − 4| = |x − 2| |x + 2|, and bounds |x + 2| near 2, for instance by first keeping δ ≤ 1, so that |x + 2| < 5. Any δ shown to work earns full marks, such as δ = √(4 + ε) − 2.",
          concepts: ["calc.limits"],
        },
        {
          criterion: "justified",
          guide:
            "Shows the chosen δ, such as min(1, ε/5), works: |x − 2| < 1 gives 1 < x < 3, so |x + 2| < 5, and then |x² − 4| < 5δ ≤ ε.",
          concepts: ["alg.inequalities"],
        },
        {
          criterion: "conclusion",
          guide: "Concludes that, since such a δ exists for every ε > 0, the limit is 4.",
        },
      ],
      solution: [
        "Let $\\varepsilon > 0$, and take $\\delta = \\min(1, \\tfrac{\\varepsilon}{5})$.",
        "Suppose $0 < |x - 2| < \\delta$. Then $|x - 2| < 1$, so $1 < x < 3$ and $|x + 2| < 5$.",
        "So $|x^2 - 4| = |x - 2| \\, |x + 2| < 5 |x - 2| < 5\\delta \\le 5 \\cdot \\tfrac{\\varepsilon}{5} = \\varepsilon$.",
        "Since every $\\varepsilon > 0$ has such a $\\delta$, $\\lim_{x \\to 2} x^2 = 4$.",
      ].join("\n"),
      anchors: [
        {
          label: "complete",
          answer: [
            "Given ε > 0, let δ = min(1, ε/5).",
            "If 0 < |x − 2| < δ then |x − 2| < 1, so 1 < x < 3 and 3 < x + 2 < 5.",
            "Then |x² − 4| = |x − 2||x + 2| < 5|x − 2| < 5 · ε/5 = ε.",
            "So for every ε there is a δ, and x² → 4 as x → 2.",
          ].join("\n"),
          scores: { definitions: 2, strategy: 2, justified: 2, conclusion: 2 },
          failsAt: null,
        },
        {
          label: "δ depends on x",
          answer: [
            "Given ε > 0, |x² − 4| = |x − 2||x + 2|.",
            "Take δ = ε / |x + 2|.",
            "Then |x − 2| < δ gives |x² − 4| < |x + 2| · ε / |x + 2| = ε.",
            "So the limit is 4.",
          ].join("\n"),
          scores: { definitions: 0, strategy: 1, justified: 1, conclusion: 0 },
          failsAt: 2,
          failure: "quantifier-slip",
        },
        {
          label: "examples only",
          answer: [
            "At x = 1.9, x² = 3.61; at x = 1.99, 3.9601; at x = 2.01, 4.0401.",
            "The values get closer and closer to 4.",
            "So the limit is 4.",
          ].join("\n"),
          scores: { definitions: 0, strategy: 0, justified: 0, conclusion: 1 },
          failsAt: 3,
          failure: "non-sequitur",
        },
        {
          label: "bound on x + 2 not secured",
          answer: [
            "Let ε > 0 and δ = ε/5.",
            "If 0 < |x − 2| < δ then |x² − 4| = |x − 2||x + 2| < 5|x − 2|, since |x + 2| < 5.",
            "So |x² − 4| < 5δ = ε, and the limit is 4.",
          ].join("\n"),
          scores: { definitions: 2, strategy: 1, justified: 0, conclusion: 1 },
          failsAt: 2,
          failure: "unjustified-step",
        },
      ],
      hints: [
        "Factorise x² − 4, and ask how large |x + 2| can be when x is near 2.",
        "Keep δ at most 1 first, then make it small enough for ε as well.",
      ],
    }),
  }),

  // Continuity.
  written({
    id: "ct-fill",
    concept: "calc.continuity",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 40,
    slot: "ct-continuity",
    prompt:
      "$f(x) = \\dfrac{x^2 + 2x - 3}{x - 1}$ for $x \\ne 1$. What value must $f(1)$ be given for $f$ to be continuous at 1?",
    question: { kind: "number" },
    key: { kind: "number", value: 4 },
    wrong: ["0", "-3", "3"],
    explanation:
      "x² + 2x − 3 = (x − 1)(x + 3), so for x ≠ 1 the function is x + 3, which tends to 4 as x → 1. Continuity needs f(1) equal to that limit.",
    hints: ["Factorise the top.", "Continuity means the value equals the limit."],
    check: "(lambda x: x + 3)(1)",
  }),
  written({
    id: "ct-floor",
    concept: "calc.continuity",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 35,
    slot: "ct-continuity",
    prompt: "At how many points $x$ with $0 < x < 5$ is $\\lfloor x \\rfloor$, the floor of $x$, not continuous?",
    question: { kind: "number" },
    key: { kind: "number", value: 4 },
    wrong: ["5", "6", "0"],
    explanation:
      "The floor jumps by 1 at every whole number, and between them it is constant. Strictly between 0 and 5 the whole numbers are 1, 2, 3 and 4: four jumps.",
    hints: ["Where does the floor change value?", "Are 0 and 5 inside the interval?"],
    check: "sum(1 for k in range(1, 5))",
  }),
  written({
    id: "ct-piecewise",
    concept: "calc.continuity",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "ct-continuity",
    prompt: "$f(x) = kx + 1$ for $x < 2$, and $f(x) = x^2 + 1$ for $x \\ge 2$. For which $k$ is $f$ continuous at 2?",
    question: { kind: "number" },
    key: { kind: "number", value: 2 },
    wrong: ["5", "2.5", "3"],
    explanation:
      "From the right, f tends to f(2) = 2² + 1 = 5. From the left it tends to 2k + 1. They agree when 2k + 1 = 5, so k = 2.",
    hints: ["Work out f(2) from the second piece.", "Set the first piece's limit at 2 equal to it."],
    check: "(2 ** 2 + 1 - 1) / 2",
  }),
  written({
    id: "ct-bisect-steps",
    concept: "calc.continuity",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "ct-ivt",
    prompt:
      "Bisection starts from an interval of length 1, and each step halves it. How many steps does it take to pin a root within an interval of length at most 0.001?",
    question: { kind: "number" },
    key: { kind: "number", value: 10 },
    wrong: ["9", "1000", "3"],
    explanation:
      "After k steps the length is 1 ÷ 2ᵏ. 2⁹ = 512 leaves 0.00195…, too long, and 2¹⁰ = 1024 leaves 0.000977…, short enough: 10 steps.",
    hints: ["After k steps, how long is the interval?", "Which power of 2 first passes 1000?"],
    check: "next(k for k in range(60) if 1 / 2 ** k <= 0.001)",
  }),
  written({
    id: "ct-ivt-count",
    concept: "calc.continuity",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "ct-ivt",
    prompt:
      "$f$ is continuous on $[0, 3]$, with $f(0) = 2$, $f(1) = -1$, $f(2) = 3$ and $f(3) = -2$. How many roots in $[0, 3]$ does the intermediate value theorem guarantee, at least?",
    question: { kind: "number" },
    key: { kind: "number", value: 3 },
    wrong: ["1", "2", "4"],
    explanation:
      "f changes sign on each of [0, 1], [1, 2] and [2, 3], so each holds a root, and the three intervals overlap only at their ends, where f is not 0. So at least three.",
    hints: ["Look at the signs at 0, 1, 2 and 3.", "Each change of sign gives a root between."],
    check: "sum(1 for a, b in zip([2, -1, 3], [-1, 3, -2]) if a * b < 0)",
  }),
  written({
    id: "ct-bisect-trace",
    concept: "calc.continuity",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 120,
    slot: "ct-ivt",
    prompt:
      "Bisection solves $x^2 - 5 = 0$ starting from $[2, 3]$. Each step looks at the midpoint $m$ and keeps $[a, m]$ or $[m, b]$, whichever has values of opposite signs at its ends. After 3 steps the interval is $[a, b]$. What is $a$?",
    question: { kind: "number" },
    key: { kind: "number", value: 2.125 },
    explanation:
      "2.5² − 5 = 1.25 > 0, keep [2, 2.5]. 2.25² − 5 = 0.0625 > 0, keep [2, 2.25]. 2.125² − 5 = −0.484… < 0, keep [2.125, 2.25]. So a = 2.125, and √5 = 2.236… lies inside.",
    hints: [
      "The value at 2 is negative and at 3 positive.",
      "At each midpoint, a positive value replaces the right end.",
    ],
    check: `${REDUCE}(lambda ab, _: (ab[0], (ab[0] + ab[1]) / 2) if ((ab[0] + ab[1]) / 2) ** 2 - 5 > 0 else ((ab[0] + ab[1]) / 2, ab[1]), range(3), (2, 3))[0]`,
  }),
  written({
    id: "ct-trace-code",
    concept: "calc.continuity",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 100,
    slot: "ct-ivt",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `def f(x):
    return x ** 3 - 2

lo, hi = 1, 2
for _ in range(4):
    mid = (lo + hi) / 2
    if f(mid) < 0:
        lo = mid
    else:
        hi = mid
print(lo, hi)
`,
    },
    key: { kind: "output", expected: "1.25 1.3125" },
    explanation:
      "The midpoints are 1.5 (f is 1.375, so hi = 1.5), 1.25 (f is −0.046875, so lo = 1.25), 1.375 (f is 0.5996…, so hi = 1.375) and 1.3125 (f is 0.2609…, so hi = 1.3125). The cube root of 2, 1.2599…, lies between.",
    hints: ["Work out f at each midpoint in turn.", "A negative value moves lo up; otherwise hi comes down."],
  }),
  written({
    id: "ct-write-bisect",
    concept: "calc.continuity",
    mode: "reasoning",
    difficulty: 1,
    slot: "ct-ivt",
    prompt:
      "Define `bisect_root(f, lo, hi, tol)`, where `f` is continuous and `f(lo)` and `f(hi)` have opposite signs, either way round. Halve the interval, keeping the half whose ends still have opposite signs, until `hi - lo <= tol`, and return the midpoint. Then print `round(bisect_root(lambda x: x * x - 2, 1, 2, 1e-9), 6)`.",
    question: {
      kind: "code",
      fileName: "bisection.py",
      starterCode: `def bisect_root(f, lo, hi, tol):
    return lo
`,
      tests: `def test_a_line():
    expect_equal(abs(bisect_root(lambda x: x - 0.3, 0, 1, 1e-6) - 0.3) <= 1e-6, True)


def test_falling_function():
    expect_equal(abs(bisect_root(lambda x: 1 - x * x, 0, 3, 1e-6) - 1) <= 1e-6, True)


def test_cube_root():
    expect_equal(abs(bisect_root(lambda x: x ** 3 - 10, 2, 3, 1e-9) - 10 ** (1 / 3)) <= 1e-9, True)


def test_program():
    expect_equal(output(), "1.414214\\n")
`,
    },
    solution: `def bisect_root(f, lo, hi, tol):
    low_is_negative = f(lo) < 0
    while hi - lo > tol:
        mid = (lo + hi) / 2
        if (f(mid) < 0) == low_is_negative:
            lo = mid
        else:
            hi = mid
    return (lo + hi) / 2


print(round(bisect_root(lambda x: x * x - 2, 1, 2, 1e-9), 6))
`,
    hints: [
      "Remember the sign of f at lo: a midpoint with the same sign becomes the new lo.",
      "Loop while the interval is longer than tol.",
    ],
  }),
  written({
    id: "ct-prove",
    concept: "calc.continuity",
    mode: "reasoning",
    difficulty: 1,
    slot: "lm-prove",
    ...proof("Prove that $x^5 + x - 1 = 0$ has exactly one real solution, and that it lies between 0 and 1.", {
      rubric: [
        {
          criterion: "strategy",
          guide:
            "Proves existence with the intermediate value theorem on [0, 1], and uniqueness by showing f(x) = x⁵ + x − 1 is strictly increasing.",
          concepts: ["calc.continuity"],
        },
        {
          criterion: "justified",
          guide:
            "Says f is continuous, being a polynomial, and works out f(0) = −1 < 0 and f(1) = 1 > 0; for uniqueness, x < y gives x⁵ < y⁵ (an odd power keeps order) and so f(x) < f(y).",
          concepts: ["calc.continuity", "alg.inequalities"],
        },
        {
          criterion: "cases",
          guide: "Proves both parts, that a solution exists and that there is no second one anywhere on the real line.",
          concepts: ["calc.continuity"],
        },
        {
          criterion: "conclusion",
          guide: "Concludes there is exactly one real solution, and that it lies strictly between 0 and 1.",
        },
      ],
      solution: [
        "Let $f(x) = x^5 + x - 1$. It is a polynomial, so it is continuous on $[0, 1]$, and $f(0) = -1 < 0 < 1 = f(1)$.",
        "By the intermediate value theorem $f(c) = 0$ for some $c$ in $[0, 1]$, and $c$ is neither 0 nor 1, so $0 < c < 1$.",
        "If $x < y$, then $x^5 < y^5$, since an odd power keeps order, so $f(x) = x^5 + x - 1 < y^5 + y - 1 = f(y)$.",
        "So $f$ is strictly increasing on the whole real line, and takes the value 0 at most once.",
        "Hence the equation has exactly one real solution, and it lies between 0 and 1.",
      ].join("\n"),
      anchors: [
        {
          label: "complete",
          answer: [
            "f(x) = x⁵ + x − 1 is a polynomial, so continuous, and f(0) = −1, f(1) = 1.",
            "By the IVT there is a c in (0, 1) with f(c) = 0.",
            "If x < y then x⁵ < y⁵ and x < y, so f(x) < f(y): f is strictly increasing.",
            "So it can be 0 only once, and the one solution is c, between 0 and 1.",
          ].join("\n"),
          scores: { strategy: 2, justified: 2, cases: 2, conclusion: 2 },
          failsAt: null,
        },
        {
          label: "continuity not mentioned",
          answer: [
            "f(0) = −1 and f(1) = 1, so by the intermediate value theorem f(c) = 0 for some c in (0, 1).",
            "If x < y then x⁵ < y⁵, so f(x) < f(y), and f is strictly increasing.",
            "So there is exactly one solution, and it is between 0 and 1.",
          ].join("\n"),
          scores: { strategy: 2, justified: 1, cases: 2, conclusion: 2 },
          failsAt: null,
        },
        {
          label: "existence only",
          answer: [
            "f is a polynomial, so continuous, with f(0) = −1 and f(1) = 1.",
            "By the intermediate value theorem there is a root between 0 and 1.",
            "So the equation has exactly one real solution, between 0 and 1.",
          ].join("\n"),
          scores: { strategy: 1, justified: 2, cases: 0, conclusion: 0 },
          failsAt: 3,
          failure: "missing-case",
        },
        {
          label: "increasing from two values",
          answer: [
            "f is continuous, f(0) = −1 and f(1) = 1, so there is a root in (0, 1) by the IVT.",
            "f(1) > f(0), so f is increasing, and has only one root.",
            "So there is exactly one solution, between 0 and 1.",
          ].join("\n"),
          scores: { strategy: 2, justified: 0, cases: 1, conclusion: 1 },
          failsAt: 2,
          failure: "unjustified-step",
        },
      ],
      hints: [
        "Existence and uniqueness are two separate things to prove.",
        "For uniqueness, compare f(x) and f(y) when x < y.",
      ],
    }),
  }),
];
