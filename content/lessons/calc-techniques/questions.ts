import "server-only";
import { FRACTION as F, integralPython as integral, MATH, simpsonPython as simpson } from "@/content/calculus";
import { proof } from "@/content/make";
import { written } from "@/engine/learn/items";

/** The questions written for Techniques of integration and improper integrals, each served as written. */
export const questions = [
  // Substitution.
  written({
    id: "su-cos",
    concept: "calc.substitution",
    mode: "fluency",
    difficulty: 0,
    seconds: 50,
    slot: "su-rules",
    prompt: "What is $\\int_0^{\\sqrt{\\pi/2}} 2x \\cos(x^2) \\, dx$?",
    question: { kind: "number" },
    key: { kind: "number", value: 1 },
    wrong: ["0", "2", "-1"],
    explanation:
      "Put u = x², so du = 2x dx, and the ends 0 and √(π/2) become 0 and π/2. The integral is the integral of cos u from 0 to π/2, which is sin(π/2) − sin 0 = 1.",
    hints: ["Which function sits inside another, with its derivative as a factor?", "Change the ends as well."],
    check: integral(`lambda x: 2 * x * ${MATH}.cos(x * x)`, 0, `${MATH}.sqrt(${MATH}.pi / 2)`),
  }),
  written({
    id: "su-linear",
    concept: "calc.substitution",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 50,
    slot: "su-rules",
    prompt: "What is $\\int_0^1 (2x + 1)^3 \\, dx$?",
    question: { kind: "number" },
    key: { kind: "number", value: 10 },
    wrong: ["20", "40", "80"],
    explanation:
      "Put u = 2x + 1, so du = 2 dx and dx = du/2, and the ends become 1 and 3. The integral is (1/2) × (3⁴ − 1⁴)/4 = (1/2) × 20 = 10. Leaving out the 1/2 gives 20.",
    hints: ["Put u = 2x + 1. What is dx in terms of du?", "The new ends are where 2x + 1 is at x = 0 and x = 1."],
    check: simpson("lambda x: (2 * x + 1) ** 3", 0, 1),
  }),
  written({
    id: "su-exp",
    concept: "calc.substitution",
    mode: "fluency",
    difficulty: 0,
    seconds: 55,
    slot: "su-rules",
    prompt: "What is $\\int_0^2 x e^{x^2} \\, dx$?",
    question: { kind: "expression" },
    key: { kind: "expression", expected: "\\frac{e^4-1}{2}" },
    wrong: ["e^4-1", "\\frac{e^4}{2}", "\\frac{e^2-1}{2}"],
    explanation:
      "Put u = x², so x dx = du/2, and the ends become 0 and 4. The integral is (1/2) × (e⁴ − e⁰) = (e⁴ − 1)/2, about 26.8.",
    hints: ["What is the derivative of x²?", "Mind the factor of 1/2, and the new upper end."],
    check: integral(`lambda x: x * ${MATH}.exp(x * x)`, 0, 2),
  }),
  written({
    id: "su-ln",
    concept: "calc.substitution",
    mode: "fluency",
    difficulty: 0,
    seconds: 50,
    slot: "su-rules",
    prompt: "What is $\\int_0^1 \\frac{2x}{1 + x^2} \\, dx$?",
    question: { kind: "expression" },
    key: { kind: "expression", expected: "\\ln 2" },
    wrong: ["2\\ln 2", "\\frac{1}{2}\\ln 2", "1"],
    explanation:
      "The top is the derivative of the bottom. Put u = 1 + x², so du = 2x dx and the ends become 1 and 2: the integral of 1/u from 1 to 2 is ln 2 − ln 1 = ln 2.",
    hints: ["Differentiate the bottom.", "What is the integral of 1/u?"],
    check: integral("lambda x: 2 * x / (1 + x * x)", 0, 1),
  }),
  written({
    id: "su-new-ends",
    concept: "calc.substitution",
    mode: "fluency",
    difficulty: -1,
    seconds: 30,
    slot: "su-rules",
    prompt:
      "To work out $\\int_1^2 3x^2 (x^3 + 1)^4 \\, dx$, put $u = x^3 + 1$. What does the upper end, $x = 2$, become?",
    question: { kind: "number" },
    key: { kind: "number", value: 9 },
    wrong: ["2", "8", "5"],
    explanation: "The new end is the value of u there: 2³ + 1 = 9. The lower end becomes 1³ + 1 = 2.",
    hints: ["The ends are values of x; the new ones are values of u.", "Put x = 2 into x³ + 1."],
    check: "(lambda g: g(2))(lambda x: x ** 3 + 1)",
  }),
  written({
    id: "su-sin-cos",
    concept: "calc.substitution",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 75,
    slot: "su-rules",
    prompt: "What is $\\int_0^{\\pi/2} \\sin x \\cos x \\, dx$?",
    question: { kind: "number" },
    key: { kind: "number", value: 0.5 },
    explanation:
      "Put u = sin x, so du = cos x dx, and the ends become 0 and 1. The integral is the integral of u from 0 to 1, which is 1/2.",
    hints: ["One factor is the derivative of the other.", "Which one should be u?"],
    check: integral(`lambda x: ${MATH}.sin(x) * ${MATH}.cos(x)`, 0, `${MATH}.pi / 2`),
  }),
  written({
    id: "su-sqrt",
    concept: "calc.substitution",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 75,
    slot: "su-rules",
    prompt: "What is $\\int_0^4 \\frac{x}{\\sqrt{x^2 + 9}} \\, dx$?",
    question: { kind: "number" },
    key: { kind: "number", value: 2 },
    explanation:
      "Put u = x² + 9, so x dx = du/2, and the ends become 9 and 25. The integral is (1/2) × the integral of u^(−1/2) from 9 to 25, which is (1/2) × [2√u] = √25 − √9 = 2.",
    hints: ["What is under the root, and what is its derivative?", "The antiderivative of u^(−1/2) is 2u^(1/2)."],
    check: integral("lambda x: x / (x * x + 9) ** 0.5", 0, 4),
  }),
  written({
    id: "su-log",
    concept: "calc.substitution",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 75,
    slot: "su-rules",
    prompt: "What is $\\int_1^e \\frac{\\ln x}{x} \\, dx$?",
    question: { kind: "number" },
    key: { kind: "number", value: 0.5 },
    explanation:
      "Put u = ln x, so du = dx/x, and the ends 1 and e become 0 and 1. The integral is the integral of u from 0 to 1, which is 1/2.",
    hints: ["What is the derivative of ln x?", "Where are 1 and e on the u scale?"],
    check: integral(`lambda x: ${MATH}.log(x) / x`, 1, `${MATH}.e`),
  }),
  written({
    id: "su-trig",
    concept: "calc.substitution",
    mode: "reasoning",
    difficulty: 1,
    seconds: 90,
    slot: "su-rules",
    prompt: "What is $\\int_0^{\\pi/3} \\frac{\\sin x}{\\cos^2 x} \\, dx$?",
    question: { kind: "number" },
    key: { kind: "number", value: 1 },
    explanation:
      "Put u = cos x, so du = −sin x dx, and the ends 0 and π/3 become 1 and 1/2. The integral is the integral of −1/u² from 1 to 1/2, which is [1/u] from 1 to 1/2 = 2 − 1 = 1.",
    hints: ["Which function's derivative is (up to sign) the top?", "Mind the minus sign in du, and the order of the new ends."],
    check: integral(`lambda x: ${MATH}.sin(x) / ${MATH}.cos(x) ** 2`, 0, `${MATH}.pi / 3`),
  }),

  // Integration by parts.
  written({
    id: "bp-xex",
    concept: "calc.by-parts",
    mode: "fluency",
    difficulty: 0,
    seconds: 55,
    slot: "bp-rules",
    prompt: "What is $\\int_0^1 x e^x \\, dx$?",
    question: { kind: "number" },
    key: { kind: "number", value: 1 },
    wrong: ["2.718", "4.437", "0"],
    explanation:
      "Take u = x and v′ = eˣ, so u′ = 1 and v = eˣ. The integral is [x eˣ] from 0 to 1 minus the integral of eˣ: e − (e − 1) = 1.",
    hints: ["Which factor gets simpler when differentiated?", "Then subtract the integral of u′v."],
    check: integral(`lambda x: x * ${MATH}.exp(x)`, 0, 1),
  }),
  written({
    id: "bp-v",
    concept: "calc.by-parts",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 40,
    slot: "bp-rules",
    prompt:
      "To integrate $x e^{2x}$ by parts, take $u = x$ and $v' = e^{2x}$. What is $v$, taking the constant to be 0?",
    question: { kind: "expression" },
    key: { kind: "expression", expected: "\\frac{1}{2}e^{2x}" },
    wrong: ["2e^{2x}", "e^{2x}", "\\frac{1}{2}e^{x}"],
    explanation: "v is an antiderivative of e^(2x), which is (1/2)e^(2x): differentiating it gives e^(2x) back.",
    hints: ["v′ is given; v undoes the derivative.", "Differentiate your answer to check it."],
    check: `0.5 * ${MATH}.exp(2 * x)`,
  }),
  written({
    id: "bp-x-cos",
    concept: "calc.by-parts",
    mode: "fluency",
    difficulty: 0.5,
    seconds: 60,
    slot: "bp-rules",
    prompt: "What is $\\int_0^{\\pi/2} x \\cos x \\, dx$?",
    question: { kind: "expression" },
    key: { kind: "expression", expected: "\\frac{\\pi}{2}-1" },
    wrong: ["\\frac{\\pi}{2}", "\\frac{\\pi}{2}+1", "1"],
    explanation:
      "Take u = x and v′ = cos x, so v = sin x. The integral is [x sin x] from 0 to π/2 minus the integral of sin x: π/2 − 1.",
    hints: ["Take u = x.", "The integral of sin x from 0 to π/2 is 1."],
    check: integral(`lambda x: x * ${MATH}.cos(x)`, 0, `${MATH}.pi / 2`),
  }),
  written({
    id: "bp-twice",
    concept: "calc.by-parts",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 30,
    slot: "bp-rules",
    prompt:
      "Working out $\\int x^2 e^x \\, dx$ by parts, with $u$ the power of $x$ each time, how many times must the rule be used before no integral of a product is left?",
    question: { kind: "number" },
    key: { kind: "number", value: 2 },
    wrong: ["1", "3", "4"],
    explanation:
      "Each use lowers the power of x by one: x²eˣ leaves 2x eˣ, and that leaves 2eˣ, which the table handles. So twice; the answer is (x² − 2x + 2)eˣ.",
    hints: ["What does one use of the rule do to the power of x?", "Count down from x² to a plain eˣ."],
    check: "next(k for k in range(10) if 2 - k == 0)",
  }),
  written({
    id: "bp-formula",
    concept: "calc.by-parts",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "bp-rules",
    prompt:
      "$u(1)v(1) = 3$, $u(0)v(0) = 1$, and $\\int_0^1 u'(x) v(x) \\, dx = 0.5$. What is $\\int_0^1 u(x) v'(x) \\, dx$?",
    question: { kind: "number" },
    key: { kind: "number", value: 1.5 },
    wrong: ["2.5", "-1.5", "2"],
    explanation: "By parts, the integral of uv′ is [uv] from 0 to 1 minus the integral of u′v: (3 − 1) − 0.5 = 1.5.",
    hints: ["Write down the rule for integration by parts.", "Put in the numbers."],
    check: "(3 - 1) - 0.5",
  }),
  written({
    id: "bp-ln-square",
    concept: "calc.by-parts",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 90,
    slot: "bp-rules",
    prompt: "What is $\\int_1^{e^2} \\ln x \\, dx$?",
    question: { kind: "expression" },
    key: { kind: "expression", expected: "e^2+1" },
    explanation:
      "Take u = ln x and v′ = 1, so the integral is [x ln x − x] from 1 to e². At e² that is 2e² − e² = e², and at 1 it is −1, so the integral is e² + 1.",
    hints: ["The only factor is ln x: take v′ = 1.", "Work out x ln x − x at e² and at 1."],
    check: integral(`${MATH}.log`, 1, `${MATH}.e ** 2`),
  }),
  written({
    id: "bp-x-ln",
    concept: "calc.by-parts",
    mode: "reasoning",
    difficulty: 1,
    seconds: 100,
    slot: "bp-rules",
    prompt: "What is $\\int_1^e x \\ln x \\, dx$?",
    question: { kind: "expression" },
    key: { kind: "expression", expected: "\\frac{e^2+1}{4}" },
    explanation:
      "Take u = ln x and v′ = x, so u′ = 1/x and v = x²/2. The integral is [x²/2 · ln x] from 1 to e, which is e²/2, minus the integral of x/2 from 1 to e, which is (e² − 1)/4. That leaves (e² + 1)/4.",
    hints: ["Here the logarithm should be u.", "u′v = (1/x)(x²/2) = x/2."],
    check: integral(`lambda x: x * ${MATH}.log(x)`, 1, `${MATH}.e`),
  }),
  written({
    id: "bp-x2-ex",
    concept: "calc.by-parts",
    mode: "reasoning",
    difficulty: 1,
    seconds: 100,
    slot: "bp-rules",
    prompt: "What is $\\int_0^1 x^2 e^x \\, dx$?",
    question: { kind: "expression" },
    key: { kind: "expression", expected: "e-2" },
    explanation:
      "By parts twice, (x² − 2x + 2)eˣ is an antiderivative: differentiate it to check. At 1 it is e and at 0 it is 2, so the integral is e − 2, about 0.718.",
    hints: ["Take u = x² first; what is left needs parts once more.", "Check the antiderivative by differentiating it."],
    check: integral(`lambda x: x * x * ${MATH}.exp(x)`, 0, 1),
  }),
  written({
    id: "bp-circular",
    concept: "calc.by-parts",
    mode: "reasoning",
    difficulty: 1.5,
    seconds: 120,
    slot: "bp-rules",
    prompt: "What is $\\int_0^{\\pi} e^x \\sin x \\, dx$?",
    question: { kind: "expression" },
    key: { kind: "expression", expected: "\\frac{e^{\\pi}+1}{2}" },
    explanation:
      "Call it I. By parts with u = sin x and v′ = eˣ, I = [eˣ sin x] − the integral of eˣ cos x, and the bracket is 0. By parts again, the integral of eˣ cos x is [eˣ cos x] + I = (−e^π − 1) + I. So I = e^π + 1 − I, and I = (e^π + 1)/2, about 12.07.",
    hints: ["Use parts twice; the same integral comes back.", "Solve the equation for I."],
    check: integral(`lambda x: ${MATH}.exp(x) * ${MATH}.sin(x)`, 0, `${MATH}.pi`),
  }),

  // Improper integrals.
  written({
    id: "im-cube",
    concept: "calc.improper-integrals",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 45,
    slot: "im-rules",
    prompt: "What is $\\int_1^{\\infty} \\frac{1}{x^3} \\, dx$?",
    question: { kind: "number" },
    key: { kind: "number", value: 0.5 },
    wrong: ["1", "0.25", "2"],
    explanation:
      "The integral to R is [−1/(2x²)] from 1 to R = 1/2 − 1/(2R²), which tends to 1/2 as R grows. It is 1/(p − 1) with p = 3.",
    hints: ["Work out the integral from 1 to R first.", "Then let R grow."],
    // Substituting x = 1/t turns it into the integral of t from 0 to 1, with no infinite end.
    check: simpson("lambda t: t", 0, 1),
  }),
  written({
    id: "im-exp",
    concept: "calc.improper-integrals",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 45,
    slot: "im-rules",
    prompt: "What is $\\int_0^{\\infty} e^{-2x} \\, dx$?",
    question: { kind: "number" },
    key: { kind: "number", value: 0.5 },
    wrong: ["2", "1", "-0.5"],
    explanation: "The integral to R is (1 − e^(−2R))/2, and e^(−2R) tends to 0, so the integral is 1/2.",
    hints: ["An antiderivative of e^(−2x) is −e^(−2x)/2.", "What does e^(−2R) do as R grows?"],
    check: integral(`lambda x: ${MATH}.exp(-2 * x)`, 0, 40),
  }),
  written({
    id: "im-root-end",
    concept: "calc.improper-integrals",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "im-rules",
    prompt: "What is $\\int_0^4 \\frac{1}{\\sqrt{x}} \\, dx$?",
    question: { kind: "number" },
    key: { kind: "number", value: 4 },
    wrong: ["2", "8", "1"],
    explanation:
      "The function blows up at 0, so take the integral from ε: [2√x] from ε to 4 = 4 − 2√ε, which tends to 4 as ε → 0. It converges, as the power 1/2 is less than 1.",
    hints: ["Start the integral at a small ε instead of 0.", "An antiderivative of x^(−1/2) is 2x^(1/2)."],
    // Substituting x = t² turns it into the integral of 2 from 0 to 2, with nothing blowing up.
    check: simpson("lambda t: 2", 0, 2),
  }),
  written({
    id: "im-p-value",
    concept: "calc.improper-integrals",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "im-rules",
    prompt: "For a whole number $p > 1$, $\\int_1^{\\infty} \\frac{1}{x^p} \\, dx = \\frac{1}{4}$. What is $p$?",
    question: { kind: "number" },
    key: { kind: "number", value: 5 },
    wrong: ["4", "3", "6"],
    explanation: "The integral is 1/(p − 1), so p − 1 = 4 and p = 5.",
    hints: ["What does the integral of 1/xᵖ from 1 to infinity come to?", "Solve 1/(p − 1) = 1/4."],
    check: `next(p for p in range(2, 20) if ${simpson("lambda t: t ** (p - 2)", 0, 1)} == 0.25)`,
  }),
  written({
    id: "im-bound",
    concept: "calc.improper-integrals",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "im-rules",
    prompt:
      "For $x \\ge 1$, $\\frac{1}{1 + x^2} \\le \\frac{1}{x^2}$. What upper bound does comparison give for $\\int_1^{\\infty} \\frac{1}{1 + x^2} \\, dx$?",
    question: { kind: "number" },
    key: { kind: "number", value: 1 },
    wrong: ["0.5", "2", "0"],
    explanation:
      "The integral of 1/x² from 1 to infinity is 1, so the smaller function's integral converges, to at most 1. Its true value is π/4, about 0.785.",
    hints: ["Work out the integral of the larger function.", "The smaller function's integral is no larger."],
    check: simpson("lambda t: 1", 0, 1),
  }),
  written({
    id: "im-tail",
    concept: "calc.improper-integrals",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 75,
    slot: "im-rules",
    prompt: "What is the smallest whole number $N$ for which $\\int_N^{\\infty} e^{-x} \\, dx < 0.001$?",
    question: { kind: "number" },
    key: { kind: "number", value: 7 },
    explanation:
      "The tail from N is e^(−N), which is below 0.001 once N > ln 1000 ≈ 6.91. So N = 7, where the tail is about 0.0009; at N = 6 it is about 0.0025.",
    hints: ["Work the tail out as a limit: it is e^(−N).", "Solve e^(−N) < 0.001 with a logarithm."],
    check: `next(N for N in range(100) if ${integral(`lambda x: ${MATH}.exp(-x)`, "N", "N + 40", 4000)} < 0.001)`,
  }),
  written({
    id: "im-xex",
    concept: "calc.improper-integrals",
    mode: "reasoning",
    difficulty: 1,
    seconds: 100,
    slot: "im-rules",
    prompt: "What is $\\int_0^{\\infty} x e^{-x} \\, dx$?",
    question: { kind: "number" },
    key: { kind: "number", value: 1 },
    explanation:
      "By parts on [0, R], with u = x and v′ = e^(−x): [−x e^(−x)] from 0 to R plus the integral of e^(−x), which is 1 − R e^(−R) − e^(−R). As R grows, R e^(−R) → 0 (eᴿ outgrows R) and e^(−R) → 0, leaving 1.",
    hints: ["Integrate by parts on [0, R] first.", "What does R e^(−R) do as R grows?"],
    check: integral(`lambda x: x * ${MATH}.exp(-x)`, 0, 60, 60000),
  }),
  written({
    id: "im-two-sided",
    concept: "calc.improper-integrals",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 75,
    slot: "im-rules",
    prompt: "What is $\\int_{-\\infty}^{\\infty} e^{-|x|} \\, dx$?",
    question: { kind: "number" },
    key: { kind: "number", value: 2 },
    explanation:
      "Split at 0. Each half is the integral of e^(−x) from 0 to infinity, which is 1, as the function is even. So the whole is 2.",
    hints: ["Split the line at 0, so that each part has one infinite end.", "e^(−|x|) is even."],
    check: `2 * ${integral(`lambda x: ${MATH}.exp(-x)`, 0, 40, 40000)}`,
  }),
  written({
    id: "im-p-end",
    concept: "calc.improper-integrals",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 75,
    slot: "im-rules",
    prompt: "What is $\\int_0^1 x^{-2/3} \\, dx$?",
    question: { kind: "number" },
    key: { kind: "number", value: 3 },
    explanation:
      "From ε to 1 the integral is [3x^(1/3)] = 3 − 3ε^(1/3), which tends to 3 as ε → 0. It converges, as 2/3 < 1.",
    hints: ["Start at ε, as the function blows up at 0.", "An antiderivative of x^(−2/3) is 3x^(1/3)."],
    // Substituting x = t³ turns it into the integral of 3 from 0 to 1.
    check: simpson("lambda t: 3", 0, 1),
  }),
  written({
    id: "im-write",
    concept: "calc.improper-integrals",
    mode: "reasoning",
    difficulty: 1,
    slot: "im-rules",
    prompt:
      "Define `tail_integral(f, a, tol)` that estimates $\\int_a^{\\infty} f(x) \\, dx$ for a function that dies away: add up Simpson's rule with 1000 strips over $[a, a + 1]$, then $[a + 1, a + 3]$, then $[a + 3, a + 7]$, each piece twice as long as the one before, and stop after the first piece that adds less than `tol` in size, returning the total. Then print `round(tail_integral(lambda x: math.exp(-x), 0, 1e-12), 6)`.",
    question: {
      kind: "code",
      fileName: "tails.py",
      starterCode: `import math


def tail_integral(f, a, tol):
    return 0.0
`,
      tests: `import math


def test_exponential():
    expect_close(tail_integral(lambda x: math.exp(-x), 0, 1e-12), 1, 1e-9)
    expect_close(tail_integral(lambda x: math.exp(-2 * x), 1, 1e-12), math.exp(-2) / 2, 1e-9)


def test_powers():
    expect_close(tail_integral(lambda x: 1 / x ** 2, 1, 1e-7), 1, 1e-6)
    expect_close(tail_integral(lambda x: 1 / x ** 3, 2, 1e-9), 0.125, 1e-8)


def test_by_parts():
    expect_close(tail_integral(lambda x: x * math.exp(-x), 0, 1e-12), 1, 1e-9)


def test_nothing_to_add():
    expect_equal(tail_integral(lambda x: 0, 5, 1e-9), 0)


def test_program():
    expect_equal(output(), "1.0\\n")
`,
    },
    solution: `import math


def simpson(f, a, b, n=1000):
    step = (b - a) / n
    total = f(a) + f(b) + sum((4 if k % 2 else 2) * f(a + k * step) for k in range(1, n))
    return total * step / 3


def tail_integral(f, a, tol):
    total = 0.0
    start, length = a, 1
    while True:
        piece = simpson(f, start, start + length)
        total += piece
        if abs(piece) < tol:
            return total
        start, length = start + length, 2 * length


print(round(tail_integral(lambda x: math.exp(-x), 0, 1e-12), 6))
`,
    hints: [
      "Write Simpson's rule as a function of its own first.",
      "Keep a start and a length; after each piece, move the start on by the length and double the length.",
    ],
  }),

  // Proofs.
  written({
    id: "su-prove",
    concept: "calc.substitution",
    mode: "reasoning",
    difficulty: 1,
    slot: "tq-prove",
    ...proof(
      "Let $f$ be continuous on $[-a, a]$ and odd, so that $f(-x) = -f(x)$ for every $x$. Prove, by substitution, that $\\int_{-a}^{a} f(x) \\, dx = 0$.",
      {
        rubric: [
          {
            criterion: "strategy",
            guide:
              "Splits the integral at 0 and substitutes x = −u (or u = −x) in the part over [−a, 0], to compare it with the part over [0, a].",
            concepts: ["calc.integral-properties", "calc.substitution"],
          },
          {
            criterion: "justified",
            guide:
              "Carries out the substitution correctly: dx = −du, the ends −a and 0 become a and 0, and swapping the ends back removes the minus sign; then uses f(−u) = −f(u).",
            concepts: ["calc.substitution"],
          },
          {
            criterion: "conclusion",
            guide: "Shows the two parts cancel, so the integral over [−a, a] is 0.",
          },
        ],
        solution: [
          "By joining intervals, $\\int_{-a}^{a} f(x) \\, dx = \\int_{-a}^{0} f(x) \\, dx + \\int_0^a f(x) \\, dx$.",
          "In the first, substitute $x = -u$, so $dx = -du$; $x = -a$ gives $u = a$ and $x = 0$ gives $u = 0$. So $\\int_{-a}^{0} f(x) \\, dx = \\int_a^0 f(-u)(-du) = \\int_0^a f(-u) \\, du$.",
          "As $f$ is odd, $f(-u) = -f(u)$, so the first part is $-\\int_0^a f(u) \\, du$.",
          "The name of the variable does not matter, so the two parts cancel: $\\int_{-a}^{a} f(x) \\, dx = -\\int_0^a f(u) \\, du + \\int_0^a f(x) \\, dx = 0$. $\\blacksquare$",
        ].join("\n"),
        anchors: [
          {
            label: "complete",
            answer: [
              "Split at 0: the integral is the integral from −a to 0 plus the integral from 0 to a.",
              "In the first put x = −u, dx = −du; the ends −a and 0 become a and 0, so it is the integral from a to 0 of f(−u)(−du), which is the integral from 0 to a of f(−u) du.",
              "f is odd, so that is minus the integral from 0 to a of f(u) du.",
              "So the two parts cancel and the whole integral is 0.",
            ].join("\n"),
            scores: { strategy: 2, justified: 2, conclusion: 2 },
            failsAt: null,
          },
          {
            label: "the sign handled loosely",
            answer: [
              "Split the integral at 0.",
              "With u = −x the part from −a to 0 becomes the integral from 0 to a of f(−u) du.",
              "That is −(integral from 0 to a of f), as f is odd, so the parts cancel and the integral is 0.",
            ].join("\n"),
            scores: { strategy: 2, justified: 1, conclusion: 2 },
            failsAt: null,
          },
          {
            label: "ends not changed",
            answer: [
              "Split at 0 and put x = −u, dx = −du in the part from −a to 0.",
              "It becomes the integral from −a to 0 of f(−u)(−du) = the integral from −a to 0 of f(u) du.",
              "So the whole integral is twice the integral from −a to 0, not 0.",
            ].join("\n"),
            scores: { strategy: 1, justified: 0, conclusion: 0 },
            failsAt: 2,
            failure: "unjustified-step",
          },
          {
            label: "a picture",
            answer: [
              "The graph of an odd function is symmetric about the origin.",
              "So the area below the axis on one side matches the area above it on the other, and they cancel: the integral is 0.",
            ].join("\n"),
            scores: { strategy: 0, justified: 0, conclusion: 1 },
            failsAt: 2,
            failure: "unjustified-step",
          },
        ],
        hints: [
          "Split the integral at 0.",
          "In the left half, put x = −u, and change dx and both ends with it.",
        ],
      },
    ),
  }),
  written({
    id: "bp-prove",
    concept: "calc.by-parts",
    mode: "reasoning",
    difficulty: 1.5,
    slot: "tq-prove",
    ...proof(
      "Prove that $\\int_0^{\\infty} x^n e^{-x} \\, dx = n!$ for every whole number $n \\ge 0$. You may use that $R^n e^{-R} \\to 0$ as $R \\to \\infty$ for each $n$.",
      {
        rubric: [
          {
            criterion: "strategy",
            guide:
              "Argues by induction on n, using integration by parts with u = xⁿ and v′ = e^(−x) on [0, R] to relate the integral for n to the one for n − 1.",
            concepts: ["calc.by-parts", "dm.induction"],
          },
          {
            criterion: "justified",
            guide:
              "Gets the base case right (the integral of e^(−x) from 0 to R is 1 − e^(−R), which tends to 1), does the parts on a finite [0, R] with the boundary term −Rⁿe^(−R), and lets R → ∞ only after, using Rⁿe^(−R) → 0.",
            concepts: ["calc.improper-integrals", "calc.by-parts"],
          },
          {
            criterion: "conclusion",
            guide: "Reaches Iₙ = n Iₙ₋₁ and concludes Iₙ = n! for every n by induction.",
          },
        ],
        solution: [
          "Let $I_n = \\int_0^{\\infty} x^n e^{-x} \\, dx = \\lim_{R \\to \\infty} \\int_0^R x^n e^{-x} \\, dx$. For $n = 0$, $\\int_0^R e^{-x} \\, dx = 1 - e^{-R} \\to 1$, so $I_0 = 1 = 0!$.",
          "Let $n \\ge 1$ and suppose $I_{n-1} = (n - 1)!$. On $[0, R]$ take $u = x^n$ and $v' = e^{-x}$, so $u' = n x^{n-1}$ and $v = -e^{-x}$.",
          "By parts, $\\int_0^R x^n e^{-x} \\, dx = \\left[-x^n e^{-x}\\right]_0^R + n \\int_0^R x^{n-1} e^{-x} \\, dx = -R^n e^{-R} + n \\int_0^R x^{n-1} e^{-x} \\, dx$, as the bracket is 0 at $x = 0$.",
          "As $R \\to \\infty$, $R^n e^{-R} \\to 0$ and the last integral tends to $I_{n-1}$, so $I_n$ exists and $I_n = n I_{n-1} = n (n - 1)! = n!$.",
          "By induction, $I_n = n!$ for every whole number $n \\ge 0$. $\\blacksquare$",
        ].join("\n"),
        anchors: [
          {
            label: "complete",
            answer: [
              "Write Iₙ for the integral. I₀ is the limit of 1 − e^(−R), which is 1 = 0!.",
              "For n ≥ 1, by parts on [0, R] with u = xⁿ, v′ = e^(−x): the integral to R is −Rⁿe^(−R) + n times the integral to R of xⁿ⁻¹e^(−x).",
              "Letting R → ∞, Rⁿe^(−R) → 0, so Iₙ = n Iₙ₋₁.",
              "So if Iₙ₋₁ = (n − 1)! then Iₙ = n!, and by induction Iₙ = n! for all n.",
            ].join("\n"),
            scores: { strategy: 2, justified: 2, conclusion: 2 },
            failsAt: null,
          },
          {
            label: "parts straight to infinity",
            answer: [
              "I₀ = the integral of e^(−x) from 0 to infinity = 1.",
              "By parts, Iₙ = [−xⁿe^(−x)] from 0 to infinity + n Iₙ₋₁ = 0 + n Iₙ₋₁.",
              "So Iₙ = n Iₙ₋₁, and by induction Iₙ = n!.",
            ].join("\n"),
            scores: { strategy: 2, justified: 1, conclusion: 2 },
            failsAt: null,
          },
          {
            label: "a sign lost",
            answer: [
              "I₀ is the limit of 1 − e^(−R), which is 1.",
              "By parts with u = xⁿ and v′ = e^(−x), Iₙ = [−xⁿe^(−x)] from 0 to infinity − n Iₙ₋₁ = −n Iₙ₋₁.",
              "So Iₙ = n Iₙ₋₁, and Iₙ = n! by induction.",
            ].join("\n"),
            scores: { strategy: 2, justified: 0, conclusion: 1 },
            failsAt: 2,
            failure: "unjustified-step",
          },
          {
            label: "a few cases",
            answer: [
              "I₀ = 1, and by parts I₁ = 1 and I₂ = 2.",
              "These are 0!, 1! and 2!, so Iₙ = n! for every n.",
            ].join("\n"),
            scores: { strategy: 0, justified: 0, conclusion: 1 },
            failsAt: 2,
            failure: "non-sequitur",
          },
        ],
        hints: [
          "Do the parts on [0, R], with u the power of x, and only then let R grow.",
          "Relate the integral for n to the one for n − 1, and use induction.",
        ],
      },
    ),
  }),
];
