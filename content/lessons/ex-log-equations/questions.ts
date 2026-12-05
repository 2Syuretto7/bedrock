import "server-only";
import { proof } from "@/content/make";
import { written } from "@/engine/learn/items";

/** The questions written for Solving with logarithms, each served as written. */
export const questions = [
  // An unknown in the index.
  written({
    id: "ee-match",
    concept: "ex.exponential-equations",
    mode: "fluency",
    difficulty: 0,
    seconds: 40,
    slot: "ee-solve",
    prompt: "$9^x = 27$. What is $x$?",
    question: { kind: "number" },
    key: { kind: "number", value: 1.5 },
    wrong: ["3", "18", "0.67"],
    explanation:
      "Write both as powers of 3: 9ˣ = 3^(2x) and 27 = 3³. So 2x = 3 and x = 1.5. Check: 9^1.5 = (√9)³ = 27.",
    hints: ["Write 9 and 27 as powers of one base.", "Then the indices must be equal."],
    check: "round(__import__('math').log(27, 9), 9)",
  }),
  written({
    id: "ee-two-fifty",
    concept: "ex.exponential-equations",
    mode: "fluency",
    difficulty: 0.5,
    seconds: 50,
    slot: "ee-solve",
    prompt: "$2^x = 50$. What is $x$, to 2 decimal places?",
    question: { kind: "number" },
    key: { kind: "number", value: 5.64, tolerance: 0.005 },
    wrong: ["25", "5.5", "6.64"],
    explanation:
      "Take logarithms of both sides: x log 2 = log 50, so x = log 50 ÷ log 2 ≈ 1.699 ÷ 0.301 ≈ 5.64. It lies between 5 and 6, as 2⁵ = 32 and 2⁶ = 64.",
    hints: ["Take the logarithm of both sides.", "x = log 50 ÷ log 2."],
    check: "round(__import__('math').log(50) / __import__('math').log(2), 2)",
  }),
  written({
    id: "ee-coefficient",
    concept: "ex.exponential-equations",
    mode: "fluency",
    difficulty: 0,
    seconds: 40,
    slot: "ee-solve",
    prompt: "$5 \\times 3^x = 405$. What is $x$?",
    question: { kind: "number" },
    key: { kind: "number", value: 4 },
    wrong: ["5", "81", "3"],
    explanation: "Divide by 5 first: 3ˣ = 81. Since 3⁴ = 81, x = 4.",
    hints: ["Divide out the 5 before anything else.", "Which power of 3 is 81?"],
    check: "round(__import__('math').log(405 / 5, 3), 9)",
  }),
  written({
    id: "ee-five-per-cent",
    concept: "ex.exponential-equations",
    mode: "fluency",
    difficulty: 0.5,
    seconds: 50,
    slot: "ee-model",
    prompt: "$1.05^t = 2$. What is $t$, to 1 decimal place?",
    question: { kind: "number" },
    key: { kind: "number", value: 14.2, tolerance: 0.05 },
    wrong: ["40", "20", "1.9"],
    explanation:
      "t = log 2 ÷ log 1.05 ≈ 0.3010 ÷ 0.0212 ≈ 14.2. So a sum growing at 5 per cent a year doubles in about 14.2 years, not 20, because the growth compounds.",
    hints: ["Take the logarithm of both sides.", "t = log 2 ÷ log 1.05."],
    check: "round(__import__('math').log(2) / __import__('math').log(1.05), 1)",
  }),
  written({
    id: "ee-halvings",
    concept: "ex.exponential-equations",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 75,
    slot: "ee-model",
    prompt:
      "A learning rate starts at 0.1 and is multiplied by 0.9 after every epoch. After how many epochs is it first below 0.01?",
    question: { kind: "number" },
    key: { kind: "number", value: 22 },
    explanation:
      "After n epochs the rate is 0.1 × 0.9ⁿ, which is below 0.01 when 0.9ⁿ < 0.1, that is n > log 0.1 ÷ log 0.9 ≈ 21.85. So the first whole number of epochs is 22.",
    hints: ["Write the rate after n epochs.", "Solve 0.9ⁿ = 0.1, then take the next whole number."],
    check: "[n for n in range(0, 200) if 0.1 * 0.9 ** n < 0.01][0]",
  }),
  written({
    id: "ee-invest",
    concept: "ex.exponential-equations",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 90,
    slot: "ee-model",
    prompt:
      "₹5,000 is put in a deposit paying 8 per cent a year, added each year. After how many whole years is it first worth more than ₹10,000?",
    question: { kind: "number" },
    key: { kind: "number", value: 10 },
    explanation:
      "It is worth 5000 × 1.08ᵗ, which passes 10,000 when 1.08ᵗ > 2, that is t > log 2 ÷ log 1.08 ≈ 9.006. After 9 years it is just short, 5000 × 1.08⁹ ≈ ₹9,995, so it takes 10.",
    hints: ["Divide by 5000 first.", "Solve 1.08ᵗ = 2, then check the whole years either side."],
    check: "[t for t in range(1, 100) if 5000 * 1.08 ** t > 10000][0]",
  }),
  written({
    id: "ee-bases",
    concept: "ex.exponential-equations",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 75,
    slot: "ee-solve",
    prompt: "$2^{x+1} = 8^{x-1}$. What is $x$?",
    question: { kind: "number" },
    key: { kind: "number", value: 2 },
    explanation:
      "8 = 2³, so the right side is 2^(3(x − 1)) = 2^(3x − 3). The indices must match: x + 1 = 3x − 3, so 4 = 2x and x = 2.",
    hints: ["Write 8 as a power of 2.", "Set the indices equal and solve."],
    check: "[x for x in range(-20, 21) if 2 ** (x + 1) == 8 ** (x - 1)][0]",
  }),
  written({
    id: "ee-doubling-proof",
    concept: "ex.exponential-equations",
    mode: "reasoning",
    difficulty: 1,
    slot: "ee-model",
    ...proof(
      "A quantity starts at $A_0 > 0$ and grows by $r$ per cent a year, with $r > 0$, so after $t$ years it is $A_0 \\left(1 + \\frac{r}{100}\\right)^t$. Prove that it doubles after $t = \\frac{\\log 2}{\\log \\left(1 + \\frac{r}{100}\\right)}$ years, whatever $A_0$ is.",
      {
        rubric: [
          {
            criterion: "strategy",
            guide:
              "Sets the amount equal to $2A_0$, divides out $A_0$, and takes logarithms of both sides to bring $t$ down.",
            concepts: ["ex.exponential-equations"],
          },
          {
            criterion: "justified",
            guide:
              "Says $A_0 \\neq 0$, so dividing by it is allowed; uses the power law $\\log (b^t) = t \\log b$; and says $\\log \\left(1 + \\frac{r}{100}\\right) > 0$, as $1 + \\frac{r}{100} > 1$, so dividing by it is allowed.",
            concepts: ["ex.log-laws"],
          },
          {
            criterion: "conclusion",
            guide:
              "Concludes the formula for $t$, and that $A_0$ has dropped out, so the doubling time is the same for every starting amount.",
          },
        ],
        solution: [
          "The quantity has doubled when $A_0 \\left(1 + \\frac{r}{100}\\right)^t = 2A_0$.",
          "Since $A_0 > 0$, divide both sides by $A_0$: $\\left(1 + \\frac{r}{100}\\right)^t = 2$.",
          "Take logarithms of both sides; by the power law, $t \\log \\left(1 + \\frac{r}{100}\\right) = \\log 2$.",
          "As $r > 0$, $1 + \\frac{r}{100} > 1$, so its logarithm is positive and we may divide by it: $t = \\frac{\\log 2}{\\log (1 + r/100)}$.",
          "$A_0$ does not appear in this, so the doubling time is the same whatever the starting amount.",
        ].join("\n"),
        alternatives: [
          "Write $b = 1 + \\frac{r}{100}$ and argue that $b^t = 2$ means $t = \\log_b 2$ by the definition of a logarithm, then use the change of base law $\\log_b 2 = \\frac{\\log 2}{\\log b}$.",
        ],
        anchors: [
          {
            label: "complete",
            answer: [
              "Doubling means $A_0 (1 + r/100)^t = 2A_0$. Divide by $A_0$, which is not 0: $(1 + r/100)^t = 2$.",
              "Taking logs, $t \\log(1 + r/100) = \\log 2$, and $\\log(1 + r/100) > 0$ since $1 + r/100 > 1$.",
              "So $t = \\log 2 / \\log(1 + r/100)$, which has no $A_0$ in it: the doubling time does not depend on the start.",
            ].join("\n"),
            scores: { strategy: 2, justified: 2, conclusion: 2 },
            failsAt: null,
          },
          {
            label: "by the definition",
            answer: [
              "Let $b = 1 + r/100 > 1$. From $A_0 b^t = 2A_0$ and $A_0 > 0$, $b^t = 2$.",
              "By the definition of a logarithm $t = \\log_b 2$, and by change of base this is $\\frac{\\log 2}{\\log b}$.",
              "$A_0$ has cancelled, so every starting amount doubles in this time.",
            ].join("\n"),
            scores: { strategy: 2, justified: 2, conclusion: 2 },
            failsAt: null,
          },
          {
            label: "a worked case",
            answer: [
              "Take $A_0 = 100$ and $r = 10$: $100 \\times 1.1^t = 200$ gives $t = \\log 2 / \\log 1.1 \\approx 7.27$.",
              "So the formula holds whatever $A_0$ is.",
            ].join("\n"),
            scores: { strategy: 1, justified: 1, conclusion: 0 },
            failsAt: 2,
            failure: "quantifier-slip",
          },
          {
            label: "logs of a product split wrongly",
            answer: [
              "$\\log (A_0 (1 + r/100)^t) = t \\log (A_0 (1 + r/100))$, which equals $\\log (2A_0) = 2 \\log A_0$.",
              "So $t = \\log 2 / \\log(1 + r/100)$.",
            ].join("\n"),
            scores: { strategy: 1, justified: 0, conclusion: 1 },
            failsAt: 1,
            failure: "unjustified-step",
          },
        ],
        hints: ["Set the amount equal to $2A_0$.", "Divide out $A_0$ before you take logarithms."],
      },
    ),
  }),

  // The natural base.
  written({
    id: "ne-ln-power",
    concept: "ex.natural-log",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 25,
    slot: "ne-value",
    prompt: "What is $\\ln \\left(e^4\\right)$?",
    question: { kind: "number" },
    key: { kind: "number", value: 4 },
    wrong: ["54.6", "1", "0.25"],
    explanation: "ln is the logarithm to base e, which undoes a power of e: the power of e that gives e⁴ is 4.",
    hints: ["What base is ln?", "A logarithm undoes a power of its own base."],
    check: "round(__import__('math').log(__import__('math').e ** 4), 9)",
  }),
  written({
    id: "ne-ln-one",
    concept: "ex.natural-log",
    mode: "fluency",
    difficulty: -1,
    seconds: 25,
    slot: "ne-value",
    prompt: "What is $\\ln 1$?",
    question: { kind: "number" },
    key: { kind: "number", value: 0 },
    wrong: ["1", "2.72", "-1"],
    explanation: "e⁰ = 1, so the power of e that gives 1 is 0, as for every base.",
    hints: ["Which power of any base is 1?", "a⁰ = 1."],
    check: "__import__('math').log(1)",
  }),
  written({
    id: "ne-e-ln",
    concept: "ex.natural-log",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 25,
    slot: "ne-value",
    prompt: "What is $e^{\\ln 9}$?",
    question: { kind: "number" },
    key: { kind: "number", value: 9 },
    wrong: ["2.2", "2.72", "1"],
    explanation: "ln 9 is the power of e that gives 9, so raising e to it gives 9: the power undoes the logarithm.",
    hints: ["What does ln 9 mean, as a power of e?", "Each undoes the other."],
    check: "round(__import__('math').e ** __import__('math').log(9), 9)",
  }),
  written({
    id: "ne-python",
    concept: "ex.natural-log",
    mode: "fluency",
    difficulty: 0,
    seconds: 40,
    slot: "ne-model",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `import math
print(round(math.log(100), 2), math.log10(100))
`,
    },
    key: { kind: "output", expected: "4.61 2.0" },
    wrong: ["2.0 2.0", "4.61 4.61", "2 2"],
    explanation:
      "math.log with no base is the natural logarithm, ln 100 ≈ 4.61. math.log10 is the logarithm to base 10, and gives the float 2.0.",
    hints: ["Which base does math.log use when none is given?", "math.log10 returns a float."],
  }),
  written({
    id: "ne-continuous",
    concept: "ex.natural-log",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 75,
    slot: "ne-model",
    prompt: "A quantity follows $A = 200e^{0.05t}$. What is $A$ when $t = 20$, to the nearest whole number?",
    question: { kind: "number" },
    key: { kind: "number", value: 544, tolerance: 0.5 },
    explanation:
      "When t = 20, 0.05t = 1, so A = 200e ≈ 200 × 2.71828 ≈ 543.66, which is 544 to the nearest whole number.",
    hints: ["Work out the index 0.05 × 20 first.", "e¹ = e ≈ 2.718."],
    check: "round(200 * __import__('math').exp(0.05 * 20))",
  }),
  written({
    id: "ne-solve",
    concept: "ex.natural-log",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 75,
    slot: "ne-model",
    prompt: "$e^{2x} = 20$. What is $x$, to 2 decimal places?",
    question: { kind: "number" },
    key: { kind: "number", value: 1.5, tolerance: 0.005 },
    explanation: "Take ln of both sides: 2x = ln 20 ≈ 2.996, so x ≈ 1.498, which is 1.50 to 2 decimal places.",
    hints: ["Take the natural logarithm of both sides.", "Then divide by 2."],
    check: "round(__import__('math').log(20) / 2, 2)",
  }),
  written({
    id: "ne-root",
    concept: "ex.natural-log",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 60,
    slot: "ne-value",
    prompt: "What is $\\ln \\left(e^{6}\\right) - \\ln \\sqrt{e}$?",
    question: { kind: "number" },
    key: { kind: "number", value: 5.5 },
    explanation: "ln(e⁶) = 6, and √e = e^(1/2), so ln √e = 1/2. The difference is 6 − 0.5 = 5.5.",
    hints: ["Write √e as a power of e.", "ln undoes each power of e."],
    check:
      "round(__import__('math').log(__import__('math').e ** 6) - __import__('math').log(__import__('math').e ** 0.5), 9)",
  }),
  written({
    id: "ne-base-proof",
    concept: "ex.natural-log",
    mode: "reasoning",
    difficulty: 1,
    slot: "ne-model",
    ...proof(
      "Let $b > 0$. Prove that $b^x = e^{kx}$ for every $x$, where $k = \\ln b$, so that every exponential function can be written with the base $e$. Say what the sign of $k$ is when $0 < b < 1$.",
      {
        rubric: [
          {
            criterion: "strategy",
            guide: "Writes $b$ itself as a power of $e$, $b = e^{\\ln b}$, and raises it to the power $x$.",
            concepts: ["ex.natural-log"],
          },
          {
            criterion: "justified",
            guide:
              "Justifies $b = e^{\\ln b}$ by the definition of $\\ln$ as the inverse of $e^x$ (valid as $b > 0$), and $(e^{\\ln b})^x = e^{x \\ln b}$ by the law for a power of a power.",
            concepts: ["ex.natural-log", "ex.laws"],
          },
          {
            criterion: "conclusion",
            guide:
              "Concludes $b^x = e^{kx}$ with $k = \\ln b$, and that $k < 0$ when $0 < b < 1$, since $\\ln b < \\ln 1 = 0$, so the function decays.",
          },
        ],
        solution: [
          "Since $b > 0$, $\\ln b$ is defined, and by the definition of $\\ln$ as the inverse of $e^x$, $e^{\\ln b} = b$.",
          "So $b^x = \\left(e^{\\ln b}\\right)^x = e^{x \\ln b}$, by the law for a power of a power.",
          "With $k = \\ln b$, this is $b^x = e^{kx}$ for every $x$.",
          "When $0 < b < 1$, $b$ is less than $1 = e^0$, so its natural logarithm is less than 0: $k < 0$, and $e^{kx}$ decays.",
        ].join("\n"),
        alternatives: [
          "Take $\\ln$ of both sides of the claim: $\\ln (b^x) = x \\ln b$ by the power law, and $\\ln (e^{kx}) = kx$; these are equal exactly when $k = \\ln b$, and since $\\ln$ is one to one the two powers are then equal.",
        ],
        anchors: [
          {
            label: "complete",
            answer: [
              "As $b > 0$, $b = e^{\\ln b}$, because $\\ln$ undoes $e^x$.",
              "Then $b^x = (e^{\\ln b})^x = e^{x \\ln b} = e^{kx}$ with $k = \\ln b$.",
              "If $0 < b < 1$ then $\\ln b < \\ln 1 = 0$, so $k$ is negative.",
            ].join("\n"),
            scores: { strategy: 2, justified: 2, conclusion: 2 },
            failsAt: null,
          },
          {
            label: "by taking logs",
            answer: [
              "$\\ln(b^x) = x \\ln b$ by the power law, and $\\ln(e^{kx}) = kx$.",
              "These agree for every $x$ when $k = \\ln b$, and two positive numbers with the same $\\ln$ are equal, so $b^x = e^{x \\ln b}$.",
              "For $0 < b < 1$, $\\ln b < 0$, so $k < 0$.",
            ].join("\n"),
            scores: { strategy: 2, justified: 2, conclusion: 2 },
            failsAt: null,
          },
          {
            label: "one base",
            answer: [
              "$2^x = e^{x \\ln 2}$, since $e^{\\ln 2} = 2$.",
              "So every $b^x = e^{kx}$ with $k = \\ln b$.",
            ].join("\n"),
            scores: { strategy: 1, justified: 1, conclusion: 0 },
            failsAt: 2,
            failure: "quantifier-slip",
          },
          {
            label: "sign left out",
            answer: [
              "As $b > 0$, $b = e^{\\ln b}$, because $\\ln$ undoes $e^x$; so $b^x = (e^{\\ln b})^x = e^{x \\ln b}$ by the law for a power of a power, and $k = \\ln b$.",
              "So every exponential function can be written with base $e$.",
            ].join("\n"),
            scores: { strategy: 2, justified: 2, conclusion: 1 },
            failsAt: 2,
            failure: "missing-case",
          },
        ],
        hints: ["Write $b$ as a power of $e$.", "What is $\\ln b$ when $b < 1$?"],
      },
    ),
  }),
];
