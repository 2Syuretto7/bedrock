import "server-only";
import { proof } from "@/content/make";
import { written } from "@/engine/learn/items";

const MATH = "__import__('math')";
const REDUCE = "__import__('functools').reduce";

/** The questions written for The ε–δ definition and continuity, each served as written. */
export const questions = [
  // The ε–δ definition.
  written({
    id: "lm-delta",
    concept: "calc.epsilon-delta",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "ed-delta",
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
    id: "ed-order",
    concept: "calc.epsilon-delta",
    mode: "fluency",
    difficulty: -1,
    seconds: 30,
    slot: "ed-delta",
    prompt:
      "In the definition of $\\lim_{x \\to a} f(x) = L$, three things are chosen in turn: $\\varepsilon$, $\\delta$ and $x$. Which is chosen first?",
    question: { kind: "word" },
    key: { kind: "word", expected: "epsilon", accept: ["ε", "eps"] },
    wrong: ["delta", "x", "L"],
    explanation:
      "For every ε there is a δ such that for every x with 0 < |x − a| < δ, |f(x) − L| < ε. ε comes first, as a challenge; δ answers it and may depend on it; x comes last, so δ may not depend on x.",
    hints: ["Read the definition from the left.", "δ is allowed to depend on whatever came before it."],
  }),
  written({
    id: "ed-sqrt-window",
    concept: "calc.epsilon-delta",
    mode: "fluency",
    difficulty: 0.5,
    seconds: 60,
    slot: "ed-delta",
    prompt:
      "$\\lim_{x \\to 4} \\sqrt{x} = 2$. With $\\varepsilon = 0.5$, $\\sqrt{x}$ is within $\\varepsilon$ of 2 exactly when $2.25 < x < 6.25$. What is the largest $\\delta$ for which $0 < |x - 4| < \\delta$ guarantees it?",
    question: { kind: "number" },
    key: { kind: "number", value: 1.75 },
    wrong: ["2.25", "0.5", "2"],
    explanation:
      "The window reaches 4 − 2.25 = 1.75 to the left of 4 and 6.25 − 4 = 2.25 to the right. δ must keep both sides inside it, so it is the smaller distance, 1.75.",
    hints: ["How far is 4 from each end of the window?", "δ is the same on both sides."],
    check: "min(4 - 2.25, 6.25 - 4)",
  }),
  written({
    id: "ed-epsilon-from-delta",
    concept: "calc.epsilon-delta",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 40,
    slot: "ed-delta",
    prompt:
      "$\\lim_{x \\to 2} (3x + 1) = 7$. If $|x - 2| < 0.05$, at most how far from 7 can $3x + 1$ be?",
    question: { kind: "number" },
    key: { kind: "number", value: 0.15 },
    wrong: ["0.05", "0.5", "0.35"],
    explanation:
      "|(3x + 1) − 7| = 3|x − 2|, which is less than 3 × 0.05 = 0.15. The slope 3 stretches the window round 2 into a band three times as wide round 7.",
    hints: ["Write (3x + 1) − 7 in terms of x − 2.", "Multiply the window by the slope."],
    check: "3 * 0.05",
  }),
  written({
    id: "ed-recipe",
    concept: "calc.epsilon-delta",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 90,
    slot: "ed-delta",
    prompt:
      "A proof that $\\lim_{x \\to 2} x^2 = 4$ takes $\\delta = \\min\\left(1, \\tfrac{\\varepsilon}{K}\\right)$, bounding $|x + 2|$ by $K$ when $|x - 2| < 1$. What is the smallest whole number $K$ that the bound allows?",
    question: { kind: "number" },
    key: { kind: "number", value: 5 },
    explanation:
      "|x − 2| < 1 puts x between 1 and 3, so x + 2 is between 3 and 5, and |x + 2| < 5. Then |x² − 4| = |x − 2||x + 2| < 5|x − 2| < 5δ ≤ ε, so K = 5 works, and no smaller K bounds |x + 2| on the whole window.",
    hints: ["Where can x be when |x − 2| < 1?", "How large can x + 2 get there?"],
    check: "max(abs(x + 2) for x in (1, 3))",
  }),
  written({
    id: "ed-reciprocal",
    concept: "calc.epsilon-delta",
    mode: "reasoning",
    difficulty: 1,
    seconds: 120,
    slot: "ed-delta",
    prompt:
      "To prove $\\lim_{x \\to 2} \\tfrac{1}{x} = \\tfrac{1}{2}$, keep $|x - 2| < 1$, so that $x > 1$. Then $\\left|\\tfrac{1}{x} - \\tfrac{1}{2}\\right| = \\tfrac{|x - 2|}{2x} < c\\,|x - 2|$. What is the smallest $c$ this argument gives?",
    question: { kind: "number" },
    key: { kind: "number", value: 0.5 },
    explanation:
      "With x > 1, 2x > 2, so |x − 2| ÷ 2x < |x − 2| ÷ 2. So c = 1/2, and δ = min(1, 2ε) works: then |1/x − 1/2| < δ/2 ≤ ε.",
    hints: ["How small can 2x be when x > 1?", "Dividing by a larger number gives a smaller result."],
    check: "1 / (2 * 1)",
  }),
  written({
    id: "ed-cubic-bound",
    concept: "calc.epsilon-delta",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 90,
    slot: "ed-delta",
    prompt:
      "To prove $\\lim_{x \\to 1} x^3 = 1$, write $x^3 - 1 = (x - 1)(x^2 + x + 1)$ and keep $|x - 1| < 1$. What is the least number that $x^2 + x + 1$ stays below on that window?",
    question: { kind: "number" },
    key: { kind: "number", value: 7 },
    explanation:
      "|x − 1| < 1 puts x between 0 and 2. There x² + x + 1 rises with x, from 1 towards 4 + 2 + 1 = 7, so it stays below 7, and δ = min(1, ε/7) works.",
    hints: ["Where can x be when |x − 1| < 1?", "x² + x + 1 is increasing for x ≥ 0."],
    check: "2 ** 2 + 2 + 1",
  }),
  written({
    id: "ed-sqrt-delta",
    concept: "calc.epsilon-delta",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 90,
    slot: "ed-delta",
    prompt:
      "For $x > 0$, $|\\sqrt{x} - 3| = \\dfrac{|x - 9|}{\\sqrt{x} + 3} \\le \\dfrac{|x - 9|}{3}$. So $\\delta = k\\varepsilon$ proves $\\lim_{x \\to 9} \\sqrt{x} = 3$, if $\\delta$ also keeps $x$ positive. What is the largest $k$ this bound allows?",
    question: { kind: "number" },
    key: { kind: "number", value: 3 },
    explanation:
      "If |x − 9| < 3ε, the bound gives |√x − 3| ≤ |x − 9| ÷ 3 < ε. So δ = 3ε works, with δ = min(9, 3ε) to keep x positive.",
    hints: ["Make |x − 9| ÷ 3 less than ε.", "Solve for how small |x − 9| must be."],
    check: "3",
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
    id: "ct-where",
    concept: "calc.continuity",
    mode: "fluency",
    difficulty: -1,
    seconds: 35,
    slot: "ct-continuity",
    prompt: "At how many real numbers is $f(x) = \\dfrac{x + 1}{x^2 - 9}$ not continuous?",
    question: { kind: "number" },
    key: { kind: "number", value: 2 },
    wrong: ["1", "3", "0"],
    explanation:
      "A fraction of polynomials is continuous wherever its bottom is not 0. x² − 9 = 0 at x = 3 and x = −3, where f has no value: two points.",
    hints: ["Where is the bottom 0?", "Count the solutions of x² = 9."],
    check: "len([x for x in (3, -3) if x * x == 9])",
  }),
  written({
    id: "ct-jump",
    concept: "calc.continuity",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 40,
    slot: "ct-continuity",
    prompt:
      "$f(x) = x + \\lfloor x \\rfloor$. By how much does $f$ jump at $x = 3$: what is $\\lim_{x \\to 3^+} f(x) - \\lim_{x \\to 3^-} f(x)$?",
    question: { kind: "number" },
    key: { kind: "number", value: 1 },
    wrong: ["0", "3", "6"],
    explanation:
      "Just below 3 the floor is 2, so f tends to 3 + 2 = 5; just above, the floor is 3, so f tends to 3 + 3 = 6. The jump is 6 − 5 = 1: the x part is continuous and adds nothing to it.",
    hints: ["What is the floor of x just below 3, and just above?", "The x term is continuous."],
    check: "(3 + 3) - (3 + 2)",
  }),
  written({
    id: "ct-tan",
    concept: "calc.continuity",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 75,
    slot: "ct-continuity",
    prompt: "At how many points of the interval $[0, 10]$ is $\\tan x$ not continuous?",
    question: { kind: "number" },
    key: { kind: "number", value: 3 },
    explanation:
      "tan x = sin x ÷ cos x is continuous wherever cos x ≠ 0, and cos x = 0 at π/2, 3π/2, 5π/2, 7π/2, … that is at 1.57…, 4.71…, 7.85… and 10.99…. Three of them lie in [0, 10].",
    hints: ["tan x is a quotient: where is its bottom 0?", "List π/2, 3π/2, 5π/2, … until they pass 10."],
    check: `len([k for k in range(10) if (2 * k + 1) * ${MATH}.pi / 2 <= 10])`,
  }),
  written({
    id: "ct-two-pieces",
    concept: "calc.continuity",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 120,
    slot: "ct-continuity",
    prompt:
      "$f(x) = ax + 1$ for $x < 1$, $f(x) = x^2 + b$ for $1 \\le x < 2$, and $f(x) = 3x$ for $x \\ge 2$. If $f$ is continuous everywhere, what is $a + b$?",
    question: { kind: "number" },
    key: { kind: "number", value: 4 },
    explanation:
      "At 2: the middle piece tends to 4 + b and f(2) = 6, so b = 2. At 1: the first piece tends to a + 1 and f(1) = 1 + b = 3, so a = 2. Then a + b = 4.",
    hints: ["Start at x = 2, where only b is unknown.", "Then match the pieces at x = 1."],
    check: "(lambda b: (1 + b - 1) + b)(6 - 4)",
  }),
  written({
    id: "ct-inside",
    concept: "calc.continuity",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 75,
    slot: "ct-continuity",
    prompt: "What is $\\lim_{x \\to 0} \\cos\\left(\\dfrac{\\pi \\sin x}{x}\\right)$?",
    question: { kind: "number" },
    key: { kind: "number", value: -1 },
    explanation:
      "cos is continuous, so the limit can be taken inside it: π sin x ÷ x tends to π × 1 = π, and cos π = −1.",
    hints: ["A continuous function lets a limit pass inside it.", "What does sin x ÷ x tend to?"],
    check: `${MATH}.cos(${MATH}.pi * ${MATH}.sin(1e-8) / 1e-8)`,
  }),

  // The intermediate value theorem.
  written({
    id: "ct-bisect-steps",
    concept: "calc.ivt",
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
    concept: "calc.ivt",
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
    id: "iv-which-interval",
    concept: "calc.ivt",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 45,
    slot: "ct-ivt",
    prompt:
      "$x^3 + x - 5 = 0$ has a root between two consecutive whole numbers. What is the smaller of the two?",
    question: { kind: "number" },
    key: { kind: "number", value: 1 },
    wrong: ["2", "0", "5"],
    explanation:
      "Let f(x) = x³ + x − 5, a polynomial, so continuous. f(1) = −3 < 0 and f(2) = 5 > 0, so by the intermediate value theorem there is a root between 1 and 2.",
    hints: ["Work out f at 0, 1, 2, … until the sign changes.", "A sign change between two points traps a root."],
    check: "next(n for n in range(-5, 5) if (n ** 3 + n - 5) * ((n + 1) ** 3 + (n + 1) - 5) < 0)",
  }),
  written({
    id: "ct-bisect-trace",
    concept: "calc.ivt",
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
    concept: "calc.ivt",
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
    id: "iv-guarantee",
    concept: "calc.ivt",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 75,
    slot: "ct-ivt",
    prompt:
      "$f$ is continuous on $[0, 4]$, with $f(0) = 1$ and $f(4) = 9$. For how many whole numbers $y$ does the intermediate value theorem guarantee some $c$ in $[0, 4]$ with $f(c) = y$?",
    question: { kind: "number" },
    key: { kind: "number", value: 9 },
    explanation:
      "Every y from 1 to 9 lies between f(0) and f(4), so each is taken somewhere in [0, 4]: 1, 2, …, 9, nine whole numbers. f may take others too, but the theorem guarantees only those between the two values it knows.",
    hints: ["Which numbers lie between f(0) and f(4)?", "Count the ends as well."],
    check: "len(range(1, 10))",
  }),
  written({
    id: "ct-write-bisect",
    concept: "calc.ivt",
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

  // The extreme value theorem.
  written({
    id: "ev-count",
    concept: "calc.evt",
    mode: "fluency",
    difficulty: 0,
    seconds: 60,
    slot: "ev-evt",
    prompt:
      "For how many of these does the extreme value theorem guarantee a greatest value: $x^3$ on $[-2, 5]$; $\\tfrac{1}{x}$ on $(0, 1]$; $e^x$ on $[0, \\infty)$; $\\sin x$ on $[0, 100]$?",
    question: { kind: "number" },
    key: { kind: "number", value: 2 },
    wrong: ["4", "3", "1"],
    explanation:
      "The theorem needs a function continuous on a closed, bounded interval. x³ on [−2, 5] and sin x on [0, 100] qualify. (0, 1] is not closed, and [0, ∞) is not bounded, so the other two are not covered, and indeed neither has a greatest value.",
    hints: ["Check each interval: closed at both ends, and bounded?", "All four functions are continuous where they are used."],
    check: "2",
  }),
  written({
    id: "ev-greatest",
    concept: "calc.evt",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 40,
    slot: "ev-evt",
    prompt: "What is the greatest value of $x^2$ on $[-1, 2]$?",
    question: { kind: "number" },
    key: { kind: "number", value: 4 },
    wrong: ["1", "2", "0"],
    explanation:
      "x² is continuous on the closed interval [−1, 2], so it has a greatest value. It grows with the distance from 0, and the point furthest from 0 is 2, so the greatest value is 2² = 4.",
    hints: ["x² grows as x moves away from 0.", "Which end is further from 0?"],
    check: "max(x * x for x in (-1, 0, 2))",
  }),
  written({
    id: "ev-sup",
    concept: "calc.evt",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "ev-evt",
    prompt:
      "On $[0, \\infty)$, $f(x) = \\dfrac{x}{1 + x}$ has no greatest value: its values come as close as you like to a number they never reach. What number?",
    question: { kind: "number" },
    key: { kind: "number", value: 1 },
    wrong: ["0", "0.5", "2"],
    explanation:
      "x ÷ (1 + x) = 1 − 1 ÷ (1 + x), which is always below 1 and tends to 1 as x grows. The interval is not bounded, so the extreme value theorem does not apply, and no greatest value is taken.",
    hints: ["Write x ÷ (1 + x) as 1 minus something.", "What does it tend to as x grows?"],
    check: "(lambda x: x / (1 + x))(1e15)",
  }),
  written({
    id: "ev-jump",
    concept: "calc.evt",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "ev-evt",
    prompt:
      "On $[0, 2]$, $f(x) = x - \\lfloor x \\rfloor$ comes as close as you like to a number it never reaches. What number?",
    question: { kind: "number" },
    key: { kind: "number", value: 1 },
    wrong: ["2", "0", "0.5"],
    explanation:
      "f rises from 0 towards 1 on [0, 1), drops back to 0 at 1, and rises towards 1 again. It never reaches 1. The interval is closed, but f jumps at 1 and 2, so it is not continuous, and the theorem does not apply.",
    hints: ["Sketch it: what happens just below 1?", "What is f(1)?"],
    check: "(lambda x: x - __import__('math').floor(x))(1 - 1e-12)",
  }),
  written({
    id: "ev-far-end",
    concept: "calc.evt",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 40,
    slot: "ev-evt",
    prompt: "What is the greatest value of $|x - 1|$ on $[-2, 3]$?",
    question: { kind: "number" },
    key: { kind: "number", value: 3 },
    wrong: ["2", "1", "4"],
    explanation:
      "|x − 1| is the distance from x to 1, a continuous function. On [−2, 3] the furthest point from 1 is −2, at distance 3.",
    hints: ["|x − 1| is a distance from 1.", "Which end of the interval is further from 1?"],
    check: "max(abs(x - 1) for x in (-2, 3))",
  }),
  written({
    id: "ev-range",
    concept: "calc.evt",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 90,
    slot: "ev-evt",
    prompt:
      "On $[0, 3]$, $f(x) = x^2 - 4x + 1$ has a greatest value $M$ and a least value $m$. What is $M - m$?",
    question: { kind: "number" },
    key: { kind: "number", value: 4 },
    explanation:
      "f(x) = (x − 2)² − 3, least at its vertex 2, which is in [0, 3]: m = −3. It grows with the distance from 2, so it is greatest at 0, the end further from 2: M = 1. So M − m = 4.",
    hints: ["Complete the square.", "The greatest value is at the end further from the vertex."],
    check: "max(x * x - 4 * x + 1 for x in (0, 2, 3)) - min(x * x - 4 * x + 1 for x in (0, 2, 3))",
  }),
  written({
    id: "ev-semicircle",
    concept: "calc.evt",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 75,
    slot: "ev-evt",
    prompt:
      "$g(x) = \\sqrt{4 - x^2}$ is continuous on $[-2, 2]$. What is its greatest value plus its least value?",
    question: { kind: "number" },
    key: { kind: "number", value: 2 },
    explanation:
      "y = √(4 − x²) is the top half of the circle of radius 2. It is greatest, 2, at x = 0, and least, 0, at the ends ±2. So the sum is 2.",
    hints: ["Square both sides: what curve is it?", "Where is 4 − x² largest, and where is it smallest?"],
    check: "(4 - 0) ** 0.5 + (4 - 4) ** 0.5",
  }),
  written({
    id: "ev-sum",
    concept: "calc.evt",
    mode: "reasoning",
    difficulty: 1,
    seconds: 120,
    slot: "ev-evt",
    prompt:
      "On $[1, 4]$, $f(x) = x + \\dfrac{4}{x}$. Since $f(x) - 4 = \\dfrac{(x - 2)^2}{x}$, what is the least value of $f$ on the interval?",
    question: { kind: "number" },
    key: { kind: "number", value: 4 },
    explanation:
      "(x − 2)² ÷ x is never negative for x > 0, and is 0 exactly at x = 2, which is in [1, 4]. So f(x) ≥ 4 with equality at 2: the least value is 4.",
    hints: ["When is (x − 2)² ÷ x smallest?", "Is x = 2 in the interval?"],
    check: "min(x + 4 / x for x in (1, 2, 4))",
  }),

  // Prove it.
  written({
    id: "lm-prove",
    concept: "calc.epsilon-delta",
    mode: "reasoning",
    difficulty: 1,
    slot: "ed-prove",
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
  written({
    id: "ct-sign",
    concept: "calc.continuity",
    mode: "reasoning",
    difficulty: 1,
    slot: "ed-prove",
    ...proof(
      "$f$ is continuous at $a$, and $f(a) > 0$. Prove that there is a $\\delta > 0$ such that $f(x) > 0$ for every $x$ with $|x - a| < \\delta$.",
      {
        rubric: [
          {
            criterion: "definitions",
            guide:
              "Uses the ε–δ definition of continuity: for every ε > 0 there is a δ > 0 with |f(x) − f(a)| < ε whenever |x − a| < δ.",
            concepts: ["calc.continuity", "calc.epsilon-delta"],
          },
          {
            criterion: "strategy",
            guide:
              "Chooses a particular ε that is positive and no larger than f(a), such as ε = f(a)/2 or ε = f(a), and takes the δ the definition gives for it.",
            concepts: ["calc.continuity"],
          },
          {
            criterion: "justified",
            guide:
              "Shows that |f(x) − f(a)| < f(a)/2 gives f(x) > f(a) − f(a)/2 = f(a)/2 > 0, unpacking the absolute value on the side that matters.",
            concepts: ["alg.inequalities"],
          },
          {
            criterion: "conclusion",
            guide: "Concludes that f(x) > 0 for every x with |x − a| < δ, for that δ.",
          },
        ],
        solution: [
          "Since $f(a) > 0$, take $\\varepsilon = \\frac{f(a)}{2} > 0$.",
          "By continuity at $a$ there is a $\\delta > 0$ such that $|f(x) - f(a)| < \\frac{f(a)}{2}$ whenever $|x - a| < \\delta$.",
          "For such $x$, $-\\frac{f(a)}{2} < f(x) - f(a)$, so $f(x) > f(a) - \\frac{f(a)}{2} = \\frac{f(a)}{2} > 0$.",
          "So $f(x) > 0$ for every $x$ with $|x - a| < \\delta$.",
        ].join("\n"),
        anchors: [
          {
            label: "complete",
            answer: [
              "Let ε = f(a)/2, which is positive.",
              "By continuity there is δ > 0 with |f(x) − f(a)| < f(a)/2 whenever |x − a| < δ.",
              "Then f(x) > f(a) − f(a)/2 = f(a)/2 > 0 for all such x.",
              "So f is positive on (a − δ, a + δ).",
            ].join("\n"),
            scores: { definitions: 2, strategy: 2, justified: 2, conclusion: 2 },
            failsAt: null,
          },
          {
            label: "ε too large",
            answer: [
              "Take ε = 2f(a). By continuity there is δ with |f(x) − f(a)| < 2f(a) when |x − a| < δ.",
              "So f(x) > f(a) − 2f(a) = −f(a).",
              "Hence f(x) > 0 near a.",
            ].join("\n"),
            scores: { definitions: 2, strategy: 0, justified: 1, conclusion: 1 },
            failsAt: 3,
            failure: "non-sequitur",
          },
          {
            label: "the picture, not a proof",
            answer: [
              "f is continuous, so its graph has no breaks.",
              "f(a) is above the axis, so the graph stays above it for a little while either side of a.",
              "So f(x) > 0 near a.",
            ].join("\n"),
            scores: { definitions: 0, strategy: 0, justified: 0, conclusion: 1 },
            failsAt: 2,
            failure: "unjustified-step",
          },
          {
            label: "ε = f(a), brief",
            answer: [
              "Use continuity with ε = f(a) > 0: some δ > 0 gives |f(x) − f(a)| < f(a) for |x − a| < δ.",
              "So f(x) − f(a) > −f(a), that is f(x) > 0, for every such x.",
            ].join("\n"),
            scores: { definitions: 2, strategy: 2, justified: 1, conclusion: 2 },
            failsAt: null,
          },
        ],
        hints: [
          "Continuity gives a δ for every ε you name: which ε would keep f(x) above 0?",
          "Try ε = f(a)/2.",
        ],
      },
    ),
  }),
  written({
    id: "ct-prove",
    concept: "calc.ivt",
    mode: "reasoning",
    difficulty: 1,
    slot: "ed-prove",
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
  written({
    id: "ev-prove",
    concept: "calc.evt",
    mode: "reasoning",
    difficulty: 1,
    slot: "ed-prove",
    ...proof(
      "$f$ is continuous on $[a, b]$ and $f(x) > 0$ for every $x$ in $[a, b]$. Prove that there is a number $m > 0$ with $f(x) \\ge m$ for every $x$ in $[a, b]$. Then show, with an example, that the claim fails on an open interval.",
      {
        rubric: [
          {
            criterion: "strategy",
            guide:
              "Uses the extreme value theorem: f is continuous on a closed interval, so it takes a least value f(d) at some d in [a, b], and takes m = f(d).",
            concepts: ["calc.evt"],
          },
          {
            criterion: "justified",
            guide:
              "Says why m > 0: m is a value of f, at the point d of [a, b], and every value of f there is positive. Merely saying each f(x) is positive, without a least value, does not give one m for all x.",
            concepts: ["calc.evt"],
          },
          {
            criterion: "cases",
            guide:
              "Gives a correct example on an open interval where no such m exists, such as f(x) = x on (0, 1), whose values come as close to 0 as you like.",
            concepts: ["calc.evt"],
          },
          {
            criterion: "conclusion",
            guide: "Concludes that f(x) ≥ m > 0 for every x in [a, b], and that the example has no positive lower bound.",
          },
        ],
        solution: [
          "$f$ is continuous on the closed interval $[a, b]$, so by the extreme value theorem it takes a least value: there is $d$ in $[a, b]$ with $f(d) \\le f(x)$ for every $x$ in $[a, b]$.",
          "Let $m = f(d)$. Since $d$ is in $[a, b]$, $f(d) > 0$, so $m > 0$.",
          "So $f(x) \\ge m > 0$ for every $x$ in $[a, b]$.",
          "On the open interval $(0, 1)$, $f(x) = x$ is continuous and positive, but for any $m > 0$ the point $x = \\min(\\frac{m}{2}, \\frac{1}{2})$ has $f(x) < m$. So no positive $m$ works there.",
        ].join("\n"),
        anchors: [
          {
            label: "complete",
            answer: [
              "By the extreme value theorem f has a least value on [a, b], at some d: f(d) ≤ f(x) for all x in [a, b].",
              "Let m = f(d). Since d is in [a, b], m = f(d) > 0.",
              "So f(x) ≥ m > 0 on [a, b].",
              "On (0, 1), f(x) = x is positive, but for any m > 0, f(m/2) = m/2 < m when m < 1, and f(1/2) < m when m ≥ 1, so no m works.",
            ].join("\n"),
            scores: { strategy: 2, justified: 2, cases: 2, conclusion: 2 },
            failsAt: null,
          },
          {
            label: "one m for each x",
            answer: [
              "For each x in [a, b], f(x) > 0, so take m = f(x).",
              "Then f(x) ≥ m > 0.",
              "On (0, 1), f(x) = x gets close to 0, so it fails there.",
            ].join("\n"),
            scores: { strategy: 0, justified: 0, cases: 2, conclusion: 1 },
            failsAt: 1,
            failure: "quantifier-slip",
          },
          {
            label: "no example",
            answer: [
              "f is continuous on the closed interval [a, b], so it has a least value m = f(d) for some d in [a, b].",
              "m is a value of f, and every value of f is positive, so m > 0, and f(x) ≥ m everywhere on [a, b].",
            ].join("\n"),
            scores: { strategy: 2, justified: 2, cases: 0, conclusion: 1 },
            failsAt: null,
          },
          {
            label: "brief",
            answer: [
              "The extreme value theorem gives a point d of [a, b] where f is least; m = f(d) is positive because f is positive everywhere on [a, b].",
              "So f(x) ≥ m > 0. The function x on (0, 1) has values as small as you like, so no m works for it.",
            ].join("\n"),
            scores: { strategy: 2, justified: 2, cases: 1, conclusion: 2 },
            failsAt: null,
          },
        ],
        hints: [
          "One m has to work for every x at once: which theorem gives a smallest value?",
          "On an open interval, let the function creep down towards 0 near an end.",
        ],
      },
    ),
  }),
];
