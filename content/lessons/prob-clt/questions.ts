import "server-only";
import { proof } from "@/content/make";
import { probpy, probpyr } from "@/content/probability";
import { written } from "@/engine/learn/items";

/** One fair die's law, in Python. */
const DIE = "law(lambda x: x, list(range(1, 7)))";

/** The questions written for the central limit theorem and normal approximations. */
export const questions = [
  // The central limit theorem.
  written({
    id: "clt-dice-sd",
    concept: "prob.clt",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 45,
    slot: "cl-clt",
    prompt:
      "The total of 100 fair dice is approximated by a normal with the same mean and variance. What is its standard deviation, to 2 decimal places?",
    question: { kind: "number" },
    key: { kind: "number", value: 17.08, tolerance: 0.005 },
    wrong: ["2.92", "291.67", "1.71"],
    explanation:
      "One die has variance 35/12, so the total has variance 100 × 35/12 ≈ 291.67 and standard deviation ≈ 17.08.",
    hints: ["Variances of independent dice add.", "Take the square root at the end."],
    check: probpyr(`math.sqrt(Var(${DIE}) * 100)`, 2),
  }),
  written({
    id: "clt-twelve-uniforms",
    concept: "prob.clt",
    mode: "fluency",
    difficulty: -1,
    seconds: 40,
    slot: "cl-clt",
    prompt:
      "Twelve independent uniforms on $[0, 1]$ are added, and 6 is taken away. What is the variance of the result?",
    question: { kind: "number" },
    key: { kind: "number", value: 1 },
    wrong: ["12", "0.0833", "6"],
    explanation: "Each uniform has variance 1/12, the variances add to 1, and taking away 6 changes no spread.",
    hints: ["A uniform on [0, 1] has variance 1/12.", "A shift does not change a variance."],
    check: probpy("12 * (pint([0, 0, 1], 0, 1) - pint([0, 1], 0, 1) ** 2)"),
  }),
  written({
    id: "clt-mean-prob",
    concept: "prob.clt",
    mode: "fluency",
    difficulty: 0,
    seconds: 50,
    slot: "cl-clt",
    prompt:
      "Draws have mean 10 and standard deviation 4. By the central limit theorem, roughly what is the chance that the mean of 64 of them is at most 11, to 3 decimal places?",
    question: { kind: "number" },
    key: { kind: "number", value: 0.977, tolerance: 0.0005 },
    wrong: ["0.599", "0.023", "0.841"],
    explanation: "The mean has standard deviation 4/√64 = 0.5, so 11 is 2 standard deviations up, and Φ(2) ≈ 0.977.",
    hints: ["The mean of n draws has standard deviation σ/√n.", "Standardise and use Φ."],
    check: probpyr("Phi((11 - 10) / (4 / math.sqrt(64)))", 3),
  }),
  written({
    id: "clt-standardise",
    concept: "prob.clt",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 40,
    slot: "cl-clt",
    prompt:
      "$S$ is the sum of 25 independent draws, each with mean 2 and variance 4. What is the standardised value of $S = 60$?",
    question: { kind: "number" },
    key: { kind: "number", value: 1 },
    wrong: ["0.1", "2.5", "5"],
    explanation: "S has mean 50 and standard deviation √(25 × 4) = 10, so (60 − 50)/10 = 1.",
    hints: ["Find the sum's mean and standard deviation.", "Subtract the mean and divide."],
    check: probpy("(60 - 25 * 2) / math.sqrt(25 * 4)"),
  }),
  written({
    id: "clt-uniform-sum",
    concept: "prob.clt",
    mode: "fluency",
    difficulty: 0,
    seconds: 50,
    slot: "cl-clt",
    prompt:
      "$S$ is the sum of 48 independent uniforms on $[0, 1]$. By the central limit theorem, roughly what is $P(S \\le 26)$, to 3 decimal places?",
    question: { kind: "number" },
    key: { kind: "number", value: 0.841, tolerance: 0.0005 },
    wrong: ["0.977", "0.691", "0.159"],
    explanation: "S has mean 24 and variance 48/12 = 4, so standard deviation 2, and P(S ≤ 26) ≈ Φ(1) ≈ 0.841.",
    hints: ["Each uniform has mean 1/2 and variance 1/12.", "Standardise 26."],
    check: probpyr(
      "Phi((26 - 48 * pint([0, 1], 0, 1)) / math.sqrt(48 * (pint([0, 0, 1], 0, 1) - pint([0, 1], 0, 1) ** 2)))",
      3,
    ),
  }),
  written({
    id: "clt-dice-tail",
    concept: "prob.clt",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 150,
    slot: "cl-clt",
    prompt:
      "100 fair dice are thrown. Use the central limit theorem with a continuity correction to approximate the chance that the total is 380 or more, to 3 decimal places.",
    question: { kind: "number" },
    key: { kind: "number", value: 0.042, tolerance: 0.0005 },
    explanation:
      "The total has mean 350 and standard deviation √(100 × 35/12) ≈ 17.08. With the correction, P(S ≥ 380) ≈ 1 − Φ((379.5 − 350)/17.08) = 1 − Φ(1.727) ≈ 0.042.",
    hints: ["Find the total's mean and standard deviation.", "A total of 380 or more starts at 379.5."],
    check: probpyr(`1 - Phi((379.5 - 100 * E(${DIE})) / math.sqrt(100 * Var(${DIE})))`, 3),
  }),
  written({
    id: "clt-how-many",
    concept: "prob.clt",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 120,
    slot: "cl-clt",
    prompt:
      "Draws have standard deviation 15. Using the central limit theorem and 1.96, what is the least number of draws for which the mean is within 3 of $\\mu$ with chance about 0.95?",
    question: { kind: "number" },
    key: { kind: "number", value: 97 },
    explanation: "Need 1.96 × 15/√n ≤ 3, so √n ≥ 9.8 and n ≥ 96.04. The least whole n is 97.",
    hints: ["The mean has standard deviation 15/√n.", "Set 1.96 × 15/√n ≤ 3 and solve, rounding up."],
    check: probpy("min(n for n in range(1, 1000) if 1.96 * 15 / math.sqrt(n) <= 3)"),
  }),
  written({
    id: "clt-waits",
    concept: "prob.clt",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 150,
    slot: "cl-clt",
    prompt:
      "$S$ is the sum of 50 independent exponential waits, each with mean 2. By the central limit theorem, roughly what is $P(S \\le 110)$, to 3 decimal places?",
    question: { kind: "number" },
    key: { kind: "number", value: 0.76, tolerance: 0.0005 },
    explanation:
      "An exponential with mean 2 has standard deviation 2, so S has mean 100 and standard deviation 2√50 ≈ 14.14, and P(S ≤ 110) ≈ Φ(0.707) ≈ 0.760.",
    hints: ["An exponential's standard deviation equals its mean.", "Standardise 110."],
    check: probpyr(
      "(lambda f: Phi((110 - 50 * mean_of(f, 0, 80)) / math.sqrt(50 * (mean_of(lambda x: x * f(x), 0, 80) - mean_of(f, 0, 80) ** 2))))(lambda x: math.exp(-x / 2) / 2)",
      3,
    ),
  }),
  written({
    id: "clt-signs-mgf",
    concept: "prob.clt",
    mode: "reasoning",
    difficulty: 1,
    seconds: 150,
    slot: "cl-clt",
    prompt:
      "Each $X_i$ is $+1$ or $-1$ with chance $\\tfrac12$, independently, and $Z_4 = (X_1 + X_2 + X_3 + X_4)/2$. What is $M_{Z_4}(1) = E[e^{Z_4}]$, to 3 decimal places?",
    question: { kind: "number" },
    key: { kind: "number", value: 1.617, tolerance: 0.0005 },
    explanation:
      "One X has MGF cosh t, so M_{Z_4}(t) = cosh(t/2)⁴, and at t = 1 that is cosh(0.5)⁴ ≈ 1.617, already near e^(1/2) ≈ 1.649.",
    hints: ["E[e^(sX)] = (e^s + e^(−s))/2 = cosh s.", "Z₄ is a sum of independent copies of X/2."],
    check: probpyr(
      "E(law(lambda a, b, c, d: F(a + b + c + d, 2), list(itertools.product([-1, 1], repeat=4))), lambda v: math.exp(v))",
      3,
    ),
  }),
  written({
    id: "clt-code",
    concept: "prob.clt",
    mode: "reasoning",
    difficulty: 0.5,
    slot: "cl-clt",
    prompt:
      "Define `phi(z)`, the standard normal CDF, with `math.erf`, and `clt_between(n, mean, sd, a, b)`, the central limit theorem's approximation of $P(a \\le S_n \\le b)$ for the sum of `n` independent draws with that mean and standard deviation, with no continuity correction.",
    question: {
      kind: "code",
      fileName: "clt.py",
      starterCode: `import math


def phi(z):
    return 0.5


def clt_between(n, mean, sd, a, b):
    return 0
`,
      tests: `import math


def test_phi():
    expect_close(phi(0), 0.5, 1e-12)
    expect_close(phi(1.96), 0.9750021048517795, 1e-9)
    expect_close(phi(-1) + phi(1), 1, 1e-12)


def test_a_hundred_dice_within_two_standard_deviations():
    sd = math.sqrt(35 / 12)
    spread = 2 * sd * 10
    expect_close(clt_between(100, 3.5, sd, 350 - spread, 350 + spread), 0.9544997361036416, 1e-9)


def test_uniforms():
    expect_close(clt_between(48, 0.5, math.sqrt(1 / 12), 22, 26), 0.6826894921370859, 1e-9)
`,
    },
    solution: `import math


def phi(z):
    return (1 + math.erf(z / math.sqrt(2))) / 2


def clt_between(n, mean, sd, a, b):
    m = n * mean
    s = sd * math.sqrt(n)
    return phi((b - m) / s) - phi((a - m) / s)
`,
    hints: ["Φ(z) = (1 + erf(z/√2))/2.", "The sum has mean n × mean and standard deviation sd × √n."],
  }),
  written({
    id: "cl-signs-prove",
    concept: "prob.clt",
    mode: "reasoning",
    difficulty: 1.5,
    slot: "cl-prove",
    ...proof(
      "Each $X_i$ is $+1$ or $-1$ with chance $\\tfrac12$, independently, and $Z_n = (X_1 + \\dots + X_n)/\\sqrt n$. Prove that $M_{Z_n}(t) = \\cosh(t/\\sqrt n)^n$, and that $M_{Z_n}(t) \\to e^{t^2/2}$ as $n \\to \\infty$ for every $t$. You may use $\\cosh u = 1 + u^2/2 + O(u^4)$ and $\\ln(1 + w) = w + O(w^2)$ as $u, w \\to 0$.",
      {
        rubric: [
          {
            criterion: "strategy",
            guide:
              "Finds the MGF of one X_i, multiplies n of them at t/√n, then takes logarithms and expands to show n ln cosh(t/√n) → t²/2.",
            concepts: ["prob.clt", "prob.mgf"],
          },
          {
            criterion: "justified",
            guide:
              "Uses independence for the product of MGFs, M_{X/√n}(t) = M_X(t/√n) for the scaling, and the two expansions with u = t/√n and w = cosh u − 1, both tending to 0 as n grows; continuity of exp to pass to the limit.",
            concepts: ["prob.mgf", "prob.clt"],
          },
          {
            criterion: "definitions",
            guide: "Computes M_X(s) = (e^s + e^(−s))/2 = cosh s from the definition E[e^(sX)].",
            concepts: ["prob.mgf"],
          },
          {
            criterion: "conclusion",
            guide: "Concludes M_{Z_n}(t) → e^(t²/2), the MGF of the standard normal, for every fixed t.",
            concepts: ["prob.clt"],
          },
        ],
        solution: [
          "For one $X$, $M_X(s) = E[e^{sX}] = \\tfrac12 e^{s} + \\tfrac12 e^{-s} = \\cosh s$.",
          "$Z_n$ is the sum of the independent variables $X_i/\\sqrt n$, each with MGF $M_X(t/\\sqrt n) = \\cosh(t/\\sqrt n)$; the MGF of a sum of independent variables is the product, so $M_{Z_n}(t) = \\cosh(t/\\sqrt n)^n$.",
          "Fix $t$ and put $u = t/\\sqrt n \\to 0$. Then $\\cosh u - 1 = u^2/2 + O(u^4) = \\frac{t^2}{2n} + O(1/n^2)$, which tends to 0, so $\\ln \\cosh u = \\frac{t^2}{2n} + O(1/n^2)$.",
          "So $\\ln M_{Z_n}(t) = n \\ln \\cosh(t/\\sqrt n) = \\frac{t^2}{2} + O(1/n) \\to \\frac{t^2}{2}$, and as $\\exp$ is continuous, $M_{Z_n}(t) \\to e^{t^2/2}$, the MGF of $N(0, 1)$. $\\blacksquare$",
        ].join("\n"),
        anchors: [
          {
            label: "complete",
            answer: [
              "E[e^(sX)] = (e^s + e^(−s))/2 = cosh s.",
              "The X_i/√n are independent with MGF cosh(t/√n), so the MGF of their sum Z_n is the product, cosh(t/√n)^n.",
              "With u = t/√n → 0: cosh u = 1 + t²/(2n) + O(1/n²), so ln cosh u = t²/(2n) + O(1/n²).",
              "Then n ln cosh(t/√n) = t²/2 + O(1/n) → t²/2, and by continuity of exp, M_{Z_n}(t) → e^(t²/2).",
            ].join("\n"),
            scores: { strategy: 2, justified: 2, definitions: 2, conclusion: 2 },
            failsAt: null,
          },
          {
            label: "the limit by the standard limit",
            answer: [
              "M_X(s) = cosh s, and by independence M_{Z_n}(t) = cosh(t/√n)^n.",
              "cosh(t/√n) = 1 + t²/(2n) + O(1/n²), so cosh(t/√n)^n = (1 + t²/(2n) + O(1/n²))^n.",
              "Since (1 + a/n + o(1/n))^n → e^a, this tends to e^(t²/2).",
            ].join("\n"),
            scores: { strategy: 2, justified: 1, definitions: 2, conclusion: 2 },
            failsAt: null,
          },
          {
            label: "the limit of the base taken first",
            answer: [
              "M_{Z_n}(t) = cosh(t/√n)^n by independence.",
              "As n → ∞, cosh(t/√n) → cosh 0 = 1, so M_{Z_n}(t) → 1^n = 1.",
              "So the MGF tends to 1.",
            ].join("\n"),
            scores: { strategy: 1, justified: 0, definitions: 1, conclusion: 0 },
            failsAt: 2,
            failure: "unjustified-step",
          },
          {
            label: "the theorem quoted",
            answer: [
              "By the central limit theorem, Z_n tends to N(0, 1).",
              "The MGF of N(0, 1) is e^(t²/2), so M_{Z_n}(t) → e^(t²/2).",
            ].join("\n"),
            scores: { strategy: 0, justified: 0, definitions: 0, conclusion: 1 },
            failsAt: 1,
            failure: "circular-step",
          },
        ],
        hints: ["Start with the MGF of a single X_i.", "Take logarithms before letting n grow."],
      },
    ),
  }),

  // Normal approximations.
  written({
    id: "na-binomial-sd",
    concept: "prob.normal-approximation",
    mode: "fluency",
    difficulty: -1,
    seconds: 35,
    slot: "cl-approx",
    prompt:
      "$X \\sim \\text{Binomial}(400, 0.2)$ is approximated by a normal with the same mean and variance. What is its standard deviation?",
    question: { kind: "number" },
    key: { kind: "number", value: 8 },
    wrong: ["64", "80", "0.4"],
    explanation: "np(1 − p) = 400 × 0.2 × 0.8 = 64, so the standard deviation is 8.",
    hints: ["The variance is np(1 − p).", "Take its square root."],
    check: probpy("math.sqrt(Var(binom(400, F(1, 5))))"),
  }),
  written({
    id: "na-coin-sixty",
    concept: "prob.normal-approximation",
    mode: "fluency",
    difficulty: 0,
    seconds: 50,
    slot: "cl-approx",
    prompt:
      "A fair coin is tossed 100 times. With a continuity correction, the normal approximation gives what chance of at least 60 heads, to 3 decimal places?",
    question: { kind: "number" },
    key: { kind: "number", value: 0.029, tolerance: 0.0005 },
    wrong: ["0.023", "0.018", "0.971"],
    explanation: "The heads have mean 50 and standard deviation 5, and 60 or more starts at 59.5: 1 − Φ(1.9) ≈ 0.029.",
    hints: ["At least 60 starts half a unit below 60.", "Standardise 59.5."],
    check: probpyr("1 - Phi((59.5 - E(binom(100, F(1, 2)))) / math.sqrt(Var(binom(100, F(1, 2)))))", 3),
  }),
  written({
    id: "na-poisson",
    concept: "prob.normal-approximation",
    mode: "fluency",
    difficulty: 0,
    seconds: 50,
    slot: "cl-approx",
    prompt:
      "$X \\sim \\text{Poisson}(100)$. With a continuity correction, the normal approximation gives what value for $P(X \\le 110)$, to 3 decimal places?",
    question: { kind: "number" },
    key: { kind: "number", value: 0.853, tolerance: 0.0005 },
    wrong: ["0.841", "0.829", "0.542"],
    explanation:
      "A Poisson's mean and variance are both 100, so its standard deviation is 10, and P(X ≤ 110) ≈ Φ((110.5 − 100)/10) = Φ(1.05) ≈ 0.853.",
    hints: ["A Poisson's variance equals its mean.", "At most 110 ends at 110.5."],
    check: probpyr(
      "(lambda m, v: Phi((110.5 - m) / math.sqrt(v)))(sum(k * pois(100, k) for k in range(400)), sum(k * k * pois(100, k) for k in range(400)) - sum(k * pois(100, k) for k in range(400)) ** 2)",
      3,
    ),
  }),
  written({
    id: "na-rule",
    concept: "prob.normal-approximation",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 40,
    slot: "cl-approx",
    prompt:
      "For $\\text{Binomial}(n, 0.05)$, the rule of thumb asks that $np$ and $n(1 - p)$ both be at least 10. What is the least $n$ that passes?",
    question: { kind: "number" },
    key: { kind: "number", value: 200 },
    wrong: ["10", "20", "190"],
    explanation: "np = 0.05n ≥ 10 needs n ≥ 200, and then n(1 − p) = 190 is at least 10 too.",
    hints: ["The smaller of p and 1 − p decides.", "Solve 0.05n ≥ 10."],
    check: probpy("min(n for n in range(1, 1000) if n * F(5, 100) >= 10 and n * F(95, 100) >= 10)"),
  }),
  written({
    id: "na-strict",
    concept: "prob.normal-approximation",
    mode: "fluency",
    difficulty: 0,
    seconds: 40,
    slot: "cl-approx",
    prompt:
      "$S$ is a count of successes. With a continuity correction, $P(S < 30)$ is approximated by $\\Phi((c - m)/s)$. What is $c$?",
    question: { kind: "number" },
    key: { kind: "number", value: 29.5 },
    wrong: ["30.5", "30", "29"],
    explanation: "S < 30 is S ≤ 29 for a whole number, and the bar at 29 reaches up to 29.5.",
    hints: ["Rewrite the strict inequality for whole numbers.", "Then add a half."],
    check: probpy("max(k for k in range(100) if k < 30) + F(1, 2)"),
  }),
  written({
    id: "na-exactly-ten",
    concept: "prob.normal-approximation",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 120,
    slot: "cl-approx",
    prompt:
      "$X \\sim \\text{Binomial}(20, \\tfrac12)$. Use the normal approximation with a continuity correction to approximate $P(X = 10)$, to 3 decimal places.",
    question: { kind: "number" },
    key: { kind: "number", value: 0.177, tolerance: 0.0005 },
    explanation:
      "X has mean 10 and standard deviation √5 ≈ 2.236. The bar at 10 runs from 9.5 to 10.5, so P(X = 10) ≈ Φ(0.5/2.236) − Φ(−0.5/2.236) ≈ 0.177, against an exact 0.176.",
    hints: ["A single value becomes an interval of width 1.", "Standardise both ends."],
    check: probpyr(
      "(lambda m, s: Phi((10.5 - m) / s) - Phi((9.5 - m) / s))(E(binom(20, F(1, 2))), math.sqrt(Var(binom(20, F(1, 2)))))",
      3,
    ),
  }),
  written({
    id: "na-poll",
    concept: "prob.normal-approximation",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 150,
    slot: "cl-approx",
    prompt:
      "A proportion $p$ is estimated from $n$ independent yes-or-no answers. What is the least $n$ for which $1.96\\sqrt{p(1 - p)/n} \\le 0.03$ whatever $p$ is?",
    question: { kind: "number" },
    key: { kind: "number", value: 1068 },
    explanation:
      "p(1 − p) is largest, 1/4, at p = 1/2, so it is enough that 1.96 × 0.5/√n ≤ 0.03: √n ≥ 32.67, n ≥ 1067.1, so n = 1068.",
    hints: ["Find the p that makes p(1 − p) largest.", "Solve for n and round up."],
    check: probpy(
      "(lambda most: min(n for n in range(1, 5000) if 1.96 * math.sqrt(most / n) <= 0.03))(max(F(k, 100) * (1 - F(k, 100)) for k in range(101)))",
    ),
  }),
  written({
    id: "na-rare",
    concept: "prob.normal-approximation",
    mode: "reasoning",
    difficulty: 1,
    seconds: 150,
    slot: "cl-approx",
    prompt:
      "$X \\sim \\text{Binomial}(1000, 0.002)$. With a continuity correction, what does the normal approximation give for $P(X = 0)$, to 3 decimal places? (The exact chance is about 0.135.)",
    question: { kind: "number" },
    key: { kind: "number", value: 0.106, tolerance: 0.0005 },
    explanation:
      "X has mean 2 and standard deviation √1.996 ≈ 1.413, so P(X = 0) ≈ Φ((0.5 − 2)/1.413) − Φ((−0.5 − 2)/1.413) ≈ 0.106: a fifth too small, as the law is skewed. A Poisson law with mean 2 gives e^(−2) ≈ 0.135.",
    hints: ["The bar at 0 runs from −0.5 to 0.5.", "Standardise both ends with mean 2."],
    check: probpyr(
      "(lambda m, s: Phi((0.5 - m) / s) - Phi((-0.5 - m) / s))(1000 * F(2, 1000), math.sqrt(1000 * F(2, 1000) * F(998, 1000)))",
      3,
    ),
  }),
  written({
    id: "na-sixes",
    concept: "prob.normal-approximation",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 150,
    slot: "cl-approx",
    prompt:
      "600 fair dice are thrown. With a continuity correction, the normal approximation gives what chance that the number of sixes is from 92 to 108 inclusive, to 3 decimal places?",
    question: { kind: "number" },
    key: { kind: "number", value: 0.648, tolerance: 0.0005 },
    explanation:
      "The sixes are Binomial(600, 1/6): mean 100, standard deviation √(600 × 1/6 × 5/6) ≈ 9.129. From 91.5 to 108.5 is 8.5 either side, so the chance is about 2Φ(0.931) − 1 ≈ 0.648.",
    hints: ["Count the sixes as a binomial.", "Widen the range by a half at each end."],
    check: probpyr(
      "(lambda m, s: Phi((108.5 - m) / s) - Phi((91.5 - m) / s))(E(binom(600, F(1, 6))), math.sqrt(Var(binom(600, F(1, 6)))))",
      3,
    ),
  }),
  written({
    id: "na-code",
    concept: "prob.normal-approximation",
    mode: "reasoning",
    difficulty: 0.5,
    slot: "cl-approx",
    prompt:
      "Define `exact(n, p, a, b)`, the binomial chance $P(a \\le X \\le b)$ for $X \\sim \\text{Binomial}(n, p)$, and `approx(n, p, a, b)`, its normal approximation with a continuity correction. You may use `math.comb` and `math.erf`.",
    question: {
      kind: "code",
      fileName: "approx.py",
      starterCode: `import math


def exact(n, p, a, b):
    return 0


def approx(n, p, a, b):
    return 0
`,
      tests: `def test_the_exact_chance():
    expect_close(exact(10, 0.5, 5, 5), 252 / 1024, 1e-12)
    expect_close(exact(10, 0.5, 0, 10), 1, 1e-12)


def test_the_approximation_of_sixty_heads():
    expect_close(approx(100, 0.5, 60, 100), 0.028716559816001852, 1e-6)


def test_the_approximation_is_close_in_the_middle():
    expect_close(approx(400, 0.3, 110, 130), exact(400, 0.3, 110, 130), 0.005)


def test_rare_events_are_where_it_fails():
    expect_equal(abs(approx(1000, 0.002, 0, 0) - exact(1000, 0.002, 0, 0)) > 0.02, True)
`,
    },
    solution: `import math


def exact(n, p, a, b):
    return sum(math.comb(n, k) * p ** k * (1 - p) ** (n - k) for k in range(max(a, 0), min(b, n) + 1))


def approx(n, p, a, b):
    m = n * p
    s = math.sqrt(n * p * (1 - p))
    phi = lambda z: (1 + math.erf(z / math.sqrt(2))) / 2
    return phi((b + 0.5 - m) / s) - phi((a - 0.5 - m) / s)
`,
    hints: ["Add the binomial chances from a to b.", "Widen [a, b] by a half at each end before standardising."],
  }),
];
