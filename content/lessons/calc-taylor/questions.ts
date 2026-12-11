import "server-only";
import {
  CMATH,
  FRACTION as F,
  limitAtZero,
  MATH,
  slopePython as slope,
  taylorCoefficientPython as coefficient,
} from "@/content/calculus";
import { proof } from "@/content/make";
import { written } from "@/engine/learn/items";

/** Python for f'(x) in exact fractions, exact for a polynomial of degree four or less. */
const exact = (f: string) => `(lambda x: ${slope(f, "x", `${F}(1, 1000)`)})`;

/** Python for the ratio of the error of 1/(1 − x)'s degree n polynomial at a step 2h to its error at h, with h tiny. */
const ratio = (n: number, scale = 2) =>
  `float((lambda e, h: e(${scale} * h) / e(h))(lambda x: 1 / (1 - x) - sum(x ** k for k in range(${n + 1})), ${F}(1, 10 ** 12)))`;

/** The questions written for Taylor polynomials, each served as written. */
export const questions = [
  // Matching derivatives.
  written({
    id: "tp-exp-cubic",
    concept: "calc.taylor-polynomials",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 35,
    slot: "tp-taylor",
    prompt: "What is the coefficient of $x^3$ in the Taylor polynomial of $e^x$ about 0?",
    question: { kind: "expression" },
    key: { kind: "expression", expected: "\\frac{1}{6}" },
    wrong: ["\\frac{1}{3}", "1", "\\frac{1}{2}"],
    explanation: "Every derivative of eˣ is 1 at 0, so the coefficient of x³ is 1/3! = 1/6.",
    hints: ["What is the third derivative of eˣ at 0?", "Divide it by 3!."],
    check: coefficient(`${CMATH}.exp`, 3),
  }),
  written({
    id: "tp-sin-fifth",
    concept: "calc.taylor-polynomials",
    mode: "fluency",
    difficulty: 0,
    seconds: 40,
    slot: "tp-taylor",
    prompt: "What is the coefficient of $x^5$ in the Taylor polynomial of $\\sin x$ about 0?",
    question: { kind: "expression" },
    key: { kind: "expression", expected: "\\frac{1}{120}" },
    wrong: ["\\frac{1}{5}", "-\\frac{1}{120}", "\\frac{1}{24}"],
    explanation:
      "The derivatives of sin at 0 run 0, 1, 0, −1, 0, 1, so the fifth is 1 and the coefficient is 1/5! = 1/120, with a plus sign: x − x³/6 + x⁵/120.",
    hints: ["Run through the derivatives of sin at 0: they repeat every four.", "Divide the fifth by 5!."],
    check: coefficient(`${CMATH}.sin`, 5),
  }),
  written({
    id: "tp-exp-value",
    concept: "calc.taylor-polynomials",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 40,
    slot: "tp-taylor",
    prompt: "What is the Taylor polynomial of degree 2 of $e^x$ about 0, at $x = 0.1$?",
    question: { kind: "number" },
    key: { kind: "number", value: 1.105 },
    wrong: ["1.1", "1.11", "1.01"],
    explanation: "It is 1 + x + x²/2, which at 0.1 is 1 + 0.1 + 0.005 = 1.105. e^0.1 is 1.10517…",
    hints: ["Write 1 + x + x²/2.", "Put x = 0.1, minding the half."],
    check: `sum(0.1 ** k * ${coefficient(`${CMATH}.exp`, "k")} for k in range(3))`,
  }),
  written({
    id: "tp-cos-factorial",
    concept: "calc.taylor-polynomials",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 35,
    slot: "tp-taylor",
    prompt:
      "The Taylor polynomial of degree 4 of $\\cos x$ about 0 is $1 - \\frac{x^2}{2} + \\frac{x^4}{k}$. What is $k$?",
    question: { kind: "number" },
    key: { kind: "number", value: 24 },
    wrong: ["4", "12", "6"],
    explanation: "The fourth derivative of cos at 0 is cos 0 = 1, so the coefficient is 1/4! = 1/24.",
    hints: ["What is the fourth derivative of cos at 0?", "4! = 4 × 3 × 2 × 1."],
    check: `1 / ${coefficient(`${CMATH}.cos`, 4)}`,
  }),
  written({
    id: "tp-log-square",
    concept: "calc.taylor-polynomials",
    mode: "fluency",
    difficulty: 0,
    seconds: 40,
    slot: "tp-taylor",
    prompt: "What is the coefficient of $x^2$ in the Taylor polynomial of $\\ln(1 + x)$ about 0?",
    question: { kind: "expression" },
    key: { kind: "expression", expected: "-\\frac{1}{2}" },
    wrong: ["\\frac{1}{2}", "-1", "\\frac{1}{3}"],
    explanation: "f′′(x) = −1/(1 + x)², which is −1 at 0, so the coefficient is −1/2!: ln(1 + x) ≈ x − x²/2.",
    hints: ["Differentiate ln(1 + x) twice.", "Divide the value at 0 by 2!."],
    check: coefficient(`lambda z: ${CMATH}.log(1 + z)`, 2),
  }),
  written({
    id: "tp-log-about-one",
    concept: "calc.taylor-polynomials",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 90,
    slot: "tp-taylor",
    prompt: "What is the Taylor polynomial of degree 2 of $\\ln x$ about $x = 1$, at $x = 1.2$?",
    question: { kind: "number" },
    key: { kind: "number", value: 0.18 },
    explanation:
      "ln 1 = 0, the first derivative 1/x is 1 at 1 and the second, −1/x², is −1. So T₂(x) = (x − 1) − (x − 1)²/2, which at 1.2 is 0.2 − 0.02 = 0.18. ln 1.2 is 0.1823…",
    hints: ["Work out ln x and its first two derivatives at 1.", "Use powers of x − 1, not of x."],
    check: `sum(0.2 ** k * ${coefficient(`lambda z: ${CMATH}.log(1 + z)`, "k")} for k in range(3))`,
  }),
  written({
    id: "tp-exp-square",
    concept: "calc.taylor-polynomials",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 75,
    slot: "tp-taylor",
    prompt: "What is the coefficient of $x^4$ in the Taylor polynomial of $e^{x^2}$ about 0?",
    question: { kind: "expression" },
    key: { kind: "expression", expected: "\\frac{1}{2}" },
    explanation:
      "Put x² for u in eᵘ ≈ 1 + u + u²/2: e^(x²) ≈ 1 + x² + x⁴/2. A polynomial matching all the derivatives is the Taylor polynomial, so the coefficient is 1/2; differentiating four times would give the same, with far more work.",
    hints: ["Start from the polynomial of eᵘ and put u = x².", "Which power of u gives x⁴?"],
    check: coefficient(`lambda z: ${CMATH}.exp(z * z)`, 4),
  }),
  written({
    id: "tp-exp-sin",
    concept: "calc.taylor-polynomials",
    mode: "reasoning",
    difficulty: 1,
    seconds: 100,
    slot: "tp-taylor",
    prompt: "What is the coefficient of $x^3$ in the Taylor polynomial of $e^x \\sin x$ about 0?",
    question: { kind: "expression" },
    key: { kind: "expression", expected: "\\frac{1}{3}" },
    explanation:
      "Multiply (1 + x + x²/2 + …)(x − x³/6 + …) and keep the x³ terms: x²/2 × x and 1 × (−x³/6), giving 1/2 − 1/6 = 1/3.",
    hints: ["Multiply the two polynomials, keeping only what can make x³.", "There are two ways to make x³."],
    check: coefficient(`lambda z: ${CMATH}.exp(z) * ${CMATH}.sin(z)`, 3),
  }),
  written({
    id: "tp-read-derivative",
    concept: "calc.taylor-polynomials",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 75,
    slot: "tp-taylor",
    prompt: "The Taylor polynomial of degree 3 of $f$ about 0 is $2 - 3x + 5x^2 + 4x^3$. What is $f'''(0)$?",
    question: { kind: "number" },
    key: { kind: "number", value: 24 },
    explanation:
      "The coefficient of x³ is f′′′(0)/3!, so f′′′(0) = 4 × 3! = 24. The polynomial's own third derivative is 24 too, as it must be.",
    hints: ["The coefficient of x³ is f′′′(0) divided by what?", "3! = 6."],
    check: `float((lambda d: d(d(d(lambda x: 2 - 3 * x + 5 * x ** 2 + 4 * x ** 3))))(lambda g: ${exact("g")})(${F}(0)))`,
  }),
  written({
    id: "tp-limit",
    concept: "calc.taylor-polynomials",
    mode: "reasoning",
    difficulty: 1,
    seconds: 100,
    slot: "tp-taylor",
    prompt:
      "Using Taylor polynomials, find $\\displaystyle\\lim_{x \\to 0} \\frac{\\cos x - 1 + \\frac{x^2}{2}}{x^4}$. Give an exact fraction.",
    question: { kind: "expression" },
    key: { kind: "expression", expected: "\\frac{1}{24}" },
    explanation:
      "cos x = 1 − x²/2 + x⁴/24 − x⁶/720 + …, so the top is x⁴/24 − x⁶/720 + …, and dividing by x⁴ leaves 1/24 − x²/720 + …, which tends to 1/24. L'Hôpital's rule would need four rounds.",
    hints: ["Write out cos x as far as x⁴ and beyond.", "What is left on top after the cancelling?"],
    check: limitAtZero(`lambda x: (x * x / 2 - 2 * ${MATH}.sin(x / 2) ** 2) / x ** 4`, 0.05),
  }),
  written({
    id: "tp-write-exp",
    concept: "calc.taylor-polynomials",
    mode: "reasoning",
    difficulty: 1,
    slot: "tp-taylor",
    prompt:
      "Define `taylor_exp(x, n)`, which returns the Taylor polynomial of degree $n$ of $e^x$ about 0 at $x$, that is $\\sum_{k=0}^{n} \\frac{x^k}{k!}$. Build each term from the one before, by multiplying by $\\frac{x}{k}$, without `math.exp` or `math.factorial`. Then print `taylor_exp(1, 10)` rounded to 8 decimal places.",
    question: {
      kind: "code",
      fileName: "taylor.py",
      starterCode: `def taylor_exp(x, n):
    return 1
`,
      tests: `import math


def test_small_degrees():
    expect_close(taylor_exp(1, 0), 1)
    expect_close(taylor_exp(1, 1), 2)
    expect_close(taylor_exp(2, 3), 1 + 2 + 2 + 8 / 6)


def test_closes_in():
    expect_close(taylor_exp(1, 20), math.e, 1e-12)
    expect_close(taylor_exp(-1, 25), math.exp(-1), 1e-12)
    expect_close(taylor_exp(0.5, 15), math.exp(0.5), 1e-12)


def test_program():
    expect_equal(output(), "2.7182818\\n")
`,
    },
    solution: `def taylor_exp(x, n):
    term = 1.0
    total = 1.0
    for k in range(1, n + 1):
        term = term * x / k
        total += term
    return total


print(round(taylor_exp(1, 10), 8))
`,
    hints: [
      "Start with the term 1 and a total of 1.",
      "For k from 1 to n, multiply the term by x / k and add it to the total.",
    ],
  }),

  // How far out it can be.
  written({
    id: "tr-sine-bound",
    concept: "calc.taylor-remainder",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "tr-remainder",
    prompt:
      "Taylor's theorem bounds $\\left|\\sin x - \\left(x - \\frac{x^3}{6}\\right)\\right|$ by $\\frac{M |x|^5}{5!}$, with $M = 1$. What is the bound at $x = \\frac{1}{2}$, as a fraction?",
    question: { kind: "expression" },
    key: { kind: "expression", expected: "\\frac{1}{3840}" },
    wrong: ["\\frac{1}{240}", "\\frac{1}{768}", "\\frac{1}{1920}"],
    explanation: "(1/2)⁵ = 1/32, and 5! = 120, so the bound is 1/(32 × 120) = 1/3840, about 0.00026.",
    hints: ["Work out (1/2)⁵.", "Divide by 5! = 120."],
    check: `${F}(1, 2) ** 5 / ${MATH}.factorial(5)`,
  }),
  written({
    id: "tr-power",
    concept: "calc.taylor-remainder",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 35,
    slot: "tr-remainder",
    prompt:
      "After the Taylor polynomial of degree 3 about $a$, the remainder is $\\frac{f^{(4)}(c)}{4!} (x - a)^m$. What is $m$?",
    question: { kind: "number" },
    key: { kind: "number", value: 4 },
    wrong: ["3", "5", "24"],
    explanation:
      "The remainder after degree n uses the next derivative, the (n + 1)th, with (x − a)ⁿ⁺¹ over (n + 1)!: here 4, matching f⁽⁴⁾ and 4!.",
    hints: [
      "The remainder uses the next derivative after the polynomial's degree.",
      "Its power matches that derivative's order.",
    ],
    check: `round(${MATH}.log2(${ratio(3)}))`,
  }),
  written({
    id: "tr-e-bound",
    concept: "calc.taylor-remainder",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "tr-remainder",
    prompt:
      "The remainder of the degree 4 Taylor polynomial of $e^x$ about 0, at $x = 1$, is $\\frac{e^c}{5!}$ for some $c$ in $(0, 1)$. Using $e^c < 3$, what bound does that give, as a fraction?",
    question: { kind: "expression" },
    key: { kind: "expression", expected: "\\frac{1}{40}" },
    wrong: ["\\frac{1}{120}", "\\frac{1}{8}", "\\frac{3}{24}"],
    explanation: "3/5! = 3/120 = 1/40. The true error, e − 2.70833…, is 0.0099, well inside it.",
    hints: ["Replace eᶜ by its bound 3.", "5! = 120."],
    check: `${F}(3, ${MATH}.factorial(5))`,
  }),
  written({
    id: "tr-halve",
    concept: "calc.taylor-remainder",
    mode: "fluency",
    difficulty: 0,
    seconds: 40,
    slot: "tr-remainder",
    prompt:
      "Near $a$, the error of a Taylor polynomial of degree 2 behaves like a constant times $h^3$, where $h = x - a$. If $h$ is halved, the error is divided by about what?",
    question: { kind: "number" },
    key: { kind: "number", value: 8 },
    wrong: ["2", "4", "6"],
    explanation: "C h³ becomes C (h/2)³ = C h³/8: the error is divided by 8. One more degree would divide it by 16.",
    hints: ["Put h/2 in place of h in h³.", "Which power of 2 is that?"],
    check: ratio(2),
  }),
  written({
    id: "tr-sign",
    concept: "calc.taylor-remainder",
    mode: "fluency",
    difficulty: 0.5,
    seconds: 50,
    slot: "tr-remainder",
    prompt:
      "$\\sin 0.3$ is estimated by $0.3 - \\frac{0.3^3}{6}$. Taylor's theorem gives the remainder as $\\frac{\\cos c}{5!} (0.3)^5$ for some $c$ in $(0, 0.3)$. Is the estimate too large or too small?",
    question: { kind: "word" },
    key: { kind: "word", expected: "too small", accept: ["small", "too low", "below", "an underestimate"] },
    wrong: ["too large", "exact", "neither"],
    explanation:
      "cos c > 0 for c in (0, 0.3), and 0.3⁵ > 0, so the remainder is positive: sin 0.3 is more than the estimate, which is too small.",
    hints: [
      "What is the sign of cos c for c between 0 and 0.3?",
      "A positive remainder means the true value is larger.",
    ],
  }),
  written({
    id: "tr-e-terms",
    concept: "calc.taylor-remainder",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 75,
    slot: "tr-remainder",
    prompt:
      "The Taylor polynomial of degree $n$ of $e^x$ about 0 is within $\\frac{3}{(n + 1)!}$ of $e$ at $x = 1$. What is the smallest $n$ for which that bound is below 0.001?",
    question: { kind: "number" },
    key: { kind: "number", value: 6 },
    explanation:
      "3/(n + 1)! < 0.001 needs (n + 1)! > 3000. 6! = 720 is not enough and 7! = 5040 is, so n + 1 = 7 and n = 6.",
    hints: ["Rearrange to (n + 1)! > 3000.", "List the factorials until one passes 3000."],
    check: `next(n for n in range(1, 20) if 3 / ${MATH}.factorial(n + 1) < 0.001)`,
  }),
  written({
    id: "tr-root-bound",
    concept: "calc.taylor-remainder",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 90,
    slot: "tr-remainder",
    prompt:
      "$\\sqrt{1.1}$ is estimated by $1 + \\frac{x}{2} - \\frac{x^2}{8}$ at $x = 0.1$. The third derivative of $\\sqrt{1 + x}$ is $\\frac{3}{8}(1 + x)^{-5/2}$, at most $\\frac{3}{8}$ for $x$ in $[0, 0.1]$. What bound does Taylor's theorem give for the error?",
    question: { kind: "number" },
    key: { kind: "number", value: 0.0000625 },
    explanation:
      "The bound is M x³/3! = (3/8) × 0.001/6 = 0.0000625. The estimate is 1.04875 and √1.1 = 1.0488088…, out by 0.0000588.",
    hints: ["Use M |x|³ / 3!, with M the bound on the third derivative.", "0.1³ = 0.001."],
    check: `float(${F}(3, 8) * ${F}(1, 10) ** 3 / ${MATH}.factorial(3))`,
  }),
  written({
    id: "tr-cos-degree",
    concept: "calc.taylor-remainder",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 75,
    slot: "tr-remainder",
    prompt:
      "Every derivative of $\\cos$ is at most 1 in size, so its Taylor polynomial of degree $n$ about 0 is within $\\frac{1}{(n + 1)!}$ of $\\cos 1$. What is the smallest $n$ for which that bound is below 0.0001?",
    question: { kind: "number" },
    key: { kind: "number", value: 7 },
    explanation: "1/(n + 1)! < 0.0001 needs (n + 1)! > 10 000. 7! = 5040 is not enough and 8! = 40 320 is, so n = 7.",
    hints: ["Rearrange to (n + 1)! > 10 000.", "List the factorials."],
    check: `next(n for n in range(1, 20) if 1 / ${MATH}.factorial(n + 1) < 0.0001)`,
  }),
  written({
    id: "tr-log-two",
    concept: "calc.taylor-remainder",
    mode: "reasoning",
    difficulty: 1,
    seconds: 90,
    slot: "tr-remainder",
    prompt:
      "For $\\ln(1 + x)$ at $x = 1$, Taylor's theorem bounds the error of the polynomial of degree $n$, $1 - \\frac{1}{2} + \\frac{1}{3} - \\cdots \\pm \\frac{1}{n}$, by $\\frac{1}{n + 1}$. What is the smallest $n$ for which that bound is below 0.01?",
    question: { kind: "number" },
    key: { kind: "number", value: 100 },
    explanation:
      "1/(n + 1) < 0.01 needs n + 1 > 100, so n = 100. No factorial helps here: at x = 1 this series closes in on ln 2 very slowly, a hundred terms for two decimals.",
    hints: ["Solve 1/(n + 1) < 0.01.", "Mind the strict inequality."],
    check: `next(n for n in range(1, 1000) if ${F}(1, n + 1) < ${F}(1, 100))`,
  }),

  // Proof.
  written({
    id: "tr-log-prove",
    concept: "calc.taylor-remainder",
    mode: "reasoning",
    difficulty: 1,
    slot: "tp-prove",
    ...proof(
      "Prove that $\\left|\\ln(1 + x) - \\left(x - \\frac{x^2}{2}\\right)\\right| \\le \\frac{x^3}{3}$ for every $x$ with $0 \\le x \\le 1$.",
      {
        rubric: [
          {
            criterion: "strategy",
            guide:
              "Uses Taylor's theorem about 0 with n = 2, checking that x − x²/2 is the Taylor polynomial of degree 2: f(0) = 0, f′(0) = 1, f′′(0) = −1.",
            concepts: ["calc.taylor-remainder", "calc.taylor-polynomials"],
          },
          {
            criterion: "definitions",
            guide:
              "States the remainder correctly as f′′′(c) x³/3! for some c between 0 and x. Using f′′′(0) in place of f′′′(c) scores 0.",
            concepts: ["calc.taylor-remainder"],
          },
          {
            criterion: "justified",
            guide:
              "Finds f′′′(t) = 2/(1 + t)³ and bounds it: c ≥ 0 makes (1 + c)³ ≥ 1, so 0 < f′′′(c) ≤ 2, giving a remainder of at most 2x³/6 = x³/3.",
            concepts: ["calc.taylor-remainder", "calc.chain-rule"],
          },
          {
            criterion: "conclusion",
            guide: "Concludes the stated bound for every x in [0, 1], including x = 0.",
          },
        ],
        solution: [
          "Let $f(t) = \\ln(1 + t)$. Then $f'(t) = \\frac{1}{1 + t}$, $f''(t) = -\\frac{1}{(1 + t)^2}$ and $f'''(t) = \\frac{2}{(1 + t)^3}$.",
          "$f(0) = 0$, $f'(0) = 1$ and $f''(0) = -1$, so $T_2(x) = x - \\frac{x^2}{2}$.",
          "At $x = 0$ both sides are 0. For $0 < x \\le 1$, Taylor's theorem gives $\\ln(1 + x) - T_2(x) = \\frac{f'''(c)}{3!} x^3 = \\frac{x^3}{3(1 + c)^3}$ for some $c$ in $(0, x)$.",
          "As $c > 0$, $(1 + c)^3 > 1$, so $0 < \\frac{x^3}{3(1 + c)^3} < \\frac{x^3}{3}$.",
          "So $\\left|\\ln(1 + x) - \\left(x - \\frac{x^2}{2}\\right)\\right| \\le \\frac{x^3}{3}$ for every $x$ in $[0, 1]$.",
        ].join("\n"),
        anchors: [
          {
            label: "complete",
            answer: [
              "f(t) = ln(1 + t) has f(0) = 0, f′(0) = 1, f′′(0) = −1, so T₂(x) = x − x²/2.",
              "By Taylor's theorem, ln(1 + x) − T₂(x) = f′′′(c)x³/6 for some c between 0 and x, where f′′′(t) = 2/(1 + t)³.",
              "c ≥ 0 gives (1 + c)³ ≥ 1, so f′′′(c) ≤ 2 and the error is at most 2x³/6 = x³/3.",
            ].join("\n"),
            scores: { strategy: 2, definitions: 2, justified: 2, conclusion: 2 },
            failsAt: null,
          },
          {
            label: "the remainder at 0",
            answer: [
              "T₂(x) = x − x²/2, from f(0) = 0, f′(0) = 1 and f′′(0) = −1.",
              "The remainder is f′′′(0)x³/3! = 2x³/6 = x³/3.",
              "So the error is x³/3, which proves the bound.",
            ].join("\n"),
            scores: { strategy: 2, definitions: 0, justified: 1, conclusion: 1 },
            failsAt: 2,
            failure: "unjustified-step",
          },
          {
            label: "the next term",
            answer: [
              "ln(1 + x) = x − x²/2 + x³/3 − x⁴/4 + …",
              "The error is the rest of the series, which is smaller than its first term, x³/3.",
              "So the bound holds.",
            ].join("\n"),
            scores: { strategy: 0, definitions: 0, justified: 0, conclusion: 1 },
            failsAt: 2,
            failure: "unjustified-step",
          },
          {
            label: "brief, x = 0 left implicit",
            answer: [
              "f(t) = ln(1 + t): T₂ = x − x²/2, and the remainder is f′′′(c)x³/3! with c between 0 and x.",
              "f′′′(c) = 2/(1 + c)³ is at most 2 because c ≥ 0.",
              "So the error is at most x³/3.",
            ].join("\n"),
            scores: { strategy: 2, definitions: 2, justified: 2, conclusion: 1 },
            failsAt: null,
          },
        ],
        hints: [
          "Check that x − x²/2 is the degree 2 Taylor polynomial of ln(1 + x) about 0.",
          "Write the remainder with f′′′(c), and bound f′′′ for c between 0 and x.",
        ],
      },
    ),
  }),
];
