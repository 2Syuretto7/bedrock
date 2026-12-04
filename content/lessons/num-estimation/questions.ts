import "server-only";
import { proof } from "@/content/make";
import { written } from "@/engine/learn/items";

/** The questions written for Estimation and scientific notation, each served as written. */
export const questions = [
  written({
    id: "est-sigfig",
    concept: "num.rounding",
    mode: "fluency",
    difficulty: 0,
    seconds: 30,
    slot: "est-sigfig",
    prompt: "Round 0.0034172 to 2 significant figures.",
    question: { kind: "number" },
    key: { kind: "number", value: 0.0034 },
    wrong: ["0.003", "0.0035", "0.00342"],
    explanation:
      "The first significant figure is the 3, the first digit that is not zero. Keep two, 3 and 4, and look at the next digit, 1: it is less than 5, so round down to 0.0034.",
    hints: ["Find the first digit that is not zero.", "Keep two digits from there, and look at the next one."],
  }),
  written({
    id: "est-exponent",
    concept: "num.scientific-notation",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 30,
    slot: "est-exponent",
    prompt: "0.00052 written as $a \\times 10^{n}$: what is $n$?",
    question: { kind: "number" },
    key: { kind: "number", value: -4 },
    wrong: ["-3", "-5", "4"],
    explanation: "0.00052 = 5.2 × 0.0001, and 0.0001 = 10⁻⁴. So 0.00052 = 5.2 × 10⁻⁴.",
    hints: [
      "Move the point until one digit, not zero, is in front of it.",
      "Moving it to the right makes the power negative.",
    ],
  }),
  written({
    id: "est-product",
    concept: "num.scientific-notation",
    mode: "fluency",
    difficulty: 0,
    seconds: 40,
    slot: "est-product",
    prompt:
      "$(3 \\times 10^{4}) \\times (4 \\times 10^{5})$ in scientific notation is $a \\times 10^{n}$. What is $n$?",
    question: { kind: "number" },
    key: { kind: "number", value: 10 },
    wrong: ["9", "20", "11"],
    explanation:
      "Multiply the numbers and add the powers: 3 × 4 = 12 and 4 + 5 = 9, so the product is 12 × 10⁹. But 12 is not below 10, so write it as 1.2 × 10, which makes 1.2 × 10¹⁰.",
    hints: ["Multiply 3 by 4 and add the powers.", "Is the number in front still less than 10?"],
  }),
  written({
    id: "est-gpu",
    concept: "num.estimation",
    mode: "reasoning",
    seconds: 75,
    difficulty: 0,
    slot: "est-gpu",
    version: "2",
    prompt:
      "A model has 7 billion parameters, each stored in 2 bytes. How many gigabytes (GB) of memory do the parameters need?",
    question: { kind: "number" },
    key: { kind: "number", value: 14 },
    check: "7e9 * 2 / 1e9",
    explanation:
      "7 × 10⁹ parameters × 2 bytes = 14 × 10⁹ bytes. Giga means 10⁹, so that is 14 GB, which fits on a 24 GB GPU, with room for little else.",
    hints: ["Multiply 7 × 10⁹ by 2.", "Which prefix means 10⁹?"],
  }),
  written({
    id: "est-python",
    concept: "num.scientific-notation",
    mode: "reasoning",
    seconds: 105,
    difficulty: 0.5,
    slot: "est-python",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `print(round(45720, -3))
print(f"{0.00052:.1e}")
print(7e9 * 2)
`,
    },
    key: {
      kind: "output",
      expected: `46000
5.2e-04
14000000000.0`,
    },
    explanation:
      "round with −3 digits rounds to the nearest thousand: 46000. The format .1e shows scientific notation with one digit after the point. 7e9 is a float, so the product is a float, and Python prints floats this size in full.",
    hints: ["round(x, −3) rounds to the nearest thousand.", "7e9 is a float, so the product is too."],
  }),
  written({
    id: "est-year",
    concept: "num.estimation",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "est-year",
    prompt: "Roughly how many seconds are there in a year? Give the nearest power of ten as $10^{n}$: what is $n$?",
    question: { kind: "number" },
    key: { kind: "number", value: 7 },
    wrong: ["6", "8", "9"],
    explanation:
      "365 × 24 × 3600 ≈ 400 × 20 × 4000 = 32,000,000, about 3 × 10⁷. The exact number is 31,536,000, so the nearest power of ten is 10⁷.",
    hints: ["Round 365, 24 and 3,600 to one significant figure each.", "Multiply, then find the nearest power of ten."],
  }),
  written({
    id: "est-prime",
    concept: "num.estimation",
    mode: "reasoning",
    seconds: 90,
    difficulty: 1,
    slot: "est-prime",
    prompt:
      "RSA keys are built from primes of about 1,000 bits, so each is roughly $2^{1000}$. Using $2^{10} \\approx 10^{3}$, write $2^{1000}$ as roughly $10^{n}$. What is $n$?",
    question: { kind: "number" },
    key: { kind: "number", value: 300 },
    explanation:
      "2¹⁰⁰⁰ is 100 copies of 2¹⁰ multiplied together. Each is about 10³, so the product is about 10³ × 10³ × … × 10³ with 100 factors: 10³⁰⁰.",
    hints: ["2¹⁰⁰⁰ is 100 copies of 2¹⁰ multiplied together.", "Each copy is about 10³. Multiplying adds the powers."],
  }),
  written({
    id: "est-error",
    concept: "num.rounding",
    mode: "reasoning",
    seconds: 75,
    difficulty: 0.5,
    slot: "est-error",
    prompt:
      "You estimate a year as 30,000,000 seconds. The true number is 31,536,000. What is the relative error, in per cent, to the nearest whole number?",
    question: { kind: "number" },
    key: { kind: "number", value: 5, tolerance: 0.5 },
    explanation:
      "The absolute error is |30,000,000 − 31,536,000| = 1,536,000. Divided by the true value, 31,536,000, that is about 0.049, or 5 per cent.",
    hints: ["Find the absolute error first.", "Divide it by 31,536,000, then multiply by 100."],
  }),
  written({
    id: "est-proof-product",
    concept: "num.scientific-notation",
    mode: "reasoning",
    difficulty: 1.2,
    slot: "est-product",
    ...proof(
      "Let $x = a \\times 10^{m}$ and $y = b \\times 10^{n}$ be in scientific notation, with $1 \\le a < 10$, $1 \\le b < 10$ and $m$, $n$ whole numbers. Prove that $xy$ in scientific notation is either $ab \\times 10^{m+n}$ or $\\tfrac{ab}{10} \\times 10^{m+n+1}$, and say when each one applies.",
      {
        rubric: [
          {
            criterion: "justified",
            guide:
              "Rearranges $xy = (a \\times 10^{m})(b \\times 10^{n}) = ab \\times 10^{m+n}$, using that the order of multiplying does not matter and $10^{m} \\times 10^{n} = 10^{m+n}$.",
          },
          {
            criterion: "cases",
            guide:
              "Bounds $1 \\le ab < 100$ and splits: when $ab < 10$, $ab \\times 10^{m+n}$ is already in scientific notation; when $ab \\ge 10$, $1 \\le \\tfrac{ab}{10} < 10$ and $ab \\times 10^{m+n} = \\tfrac{ab}{10} \\times 10^{m+n+1}$.",
          },
          {
            criterion: "conclusion",
            guide: "Says which form applies when: the first when $ab < 10$, the second when $ab \\ge 10$.",
          },
        ],
        solution: [
          "The order of multiplying does not matter, so $xy = a \\times b \\times 10^{m} \\times 10^{n} = ab \\times 10^{m+n}$, since $10^{m} \\times 10^{n} = 10^{m+n}$.",
          "From $1 \\le a < 10$ and $1 \\le b < 10$, $1 \\le ab < 100$.",
          "If $ab < 10$, then $1 \\le ab < 10$, so $ab \\times 10^{m+n}$ is in scientific notation.",
          "If $ab \\ge 10$, then $1 \\le \\tfrac{ab}{10} < 10$, and $ab \\times 10^{m+n} = \\tfrac{ab}{10} \\times 10 \\times 10^{m+n} = \\tfrac{ab}{10} \\times 10^{m+n+1}$, which is in scientific notation.",
          "So $xy = ab \\times 10^{m+n}$ when $ab < 10$, and $xy = \\tfrac{ab}{10} \\times 10^{m+n+1}$ when $ab \\ge 10$.",
        ].join("\n"),
        anchors: [
          {
            label: "complete",
            answer: [
              "$xy = ab \\times 10^m \\times 10^n = ab \\times 10^{m+n}$.",
              "Since $1 \\le a, b < 10$, $1 \\le ab < 100$.",
              "If $ab < 10$ this is already scientific notation.",
              "If $ab \\ge 10$, then $1 \\le ab/10 < 10$ and $xy = \\tfrac{ab}{10} \\times 10^{m+n+1}$.",
            ].join("\n"),
            scores: { justified: 2, cases: 2, conclusion: 2 },
            failsAt: null,
          },
          {
            label: "forgets the carry",
            answer:
              "$xy = a \\times b \\times 10^m \\times 10^n = ab \\times 10^{m+n}$.\nSo $xy$ is $ab \\times 10^{m+n}$ in scientific notation.",
            scores: { justified: 2, cases: 0, conclusion: 0 },
            failsAt: 2,
            failure: "missing-case",
          },
          {
            label: "one example",
            answer:
              "$(4 \\times 10^2)(5 \\times 10^3) = 20 \\times 10^5 = 2 \\times 10^6$.\nSo when $ab$ is 10 or more, divide it by 10 and add 1 to the power.",
            scores: { justified: 1, cases: 1, conclusion: 1 },
            failsAt: 2,
            failure: "quantifier-slip",
          },
        ],
        hints: [
          "Multiply the two numbers and gather the powers of ten together.",
          "How big can a times b be, given the limits on a and b?",
          "If a times b is 10 or more, it is not allowed in front of the power of ten. What can you do about it?",
        ],
      },
    ),
  }),
  written({
    id: "est-proof-rounded-sum",
    concept: "num.estimation",
    mode: "reasoning",
    difficulty: 1.2,
    slot: "est-error",
    ...proof(
      "Two positive numbers $x$ and $y$ are each rounded to the nearest whole number, giving $X$ and $Y$. Prove that the estimate $X + Y$ differs from the true sum $x + y$ by at most 1.",
      {
        rubric: [
          {
            criterion: "definitions",
            guide:
              "Uses what rounding to the nearest whole number means: it moves a number by at most a half, so $x - \\tfrac{1}{2} \\le X \\le x + \\tfrac{1}{2}$, and the same for $Y$.",
          },
          {
            criterion: "justified",
            guide:
              "Adds the two bounds to get $x + y - 1 \\le X + Y \\le x + y + 1$, or bounds the two errors and adds them.",
          },
          {
            criterion: "conclusion",
            guide: "Concludes that the absolute error $|(X + Y) - (x + y)|$ is at most 1.",
          },
        ],
        solution: [
          "Rounding to the nearest whole number moves a number by at most a half: the nearest whole number is never more than half a step away.",
          "So $x - \\tfrac{1}{2} \\le X \\le x + \\tfrac{1}{2}$ and $y - \\tfrac{1}{2} \\le Y \\le y + \\tfrac{1}{2}$.",
          "Adding the two, $x + y - 1 \\le X + Y \\le x + y + 1$.",
          "So $X + Y$ is within 1 of $x + y$: the absolute error of the estimate is at most 1.",
        ].join("\n"),
        anchors: [
          {
            label: "complete",
            answer: [
              "Each rounded number is within a half of the true one: $|X - x| \\le \\tfrac{1}{2}$ and $|Y - y| \\le \\tfrac{1}{2}$.",
              "So $x + y - 1 \\le X + Y \\le x + y + 1$, adding the bounds.",
              "So the estimate is off by at most 1.",
            ].join("\n"),
            scores: { definitions: 2, justified: 2, conclusion: 2 },
            failsAt: null,
          },
          {
            label: "no bound on each error",
            answer: "Each rounding is off by some amount.\nAdding two of them gives an error of at most 1.",
            scores: { definitions: 0, justified: 1, conclusion: 1 },
            failsAt: 2,
            failure: "unjustified-step",
          },
          {
            label: "one example",
            answer:
              "$2.4 + 3.4 = 5.8$, and the estimate is $2 + 3 = 5$, which is 0.8 out.\nSo the error is always at most 1.",
            scores: { definitions: 0, justified: 0, conclusion: 1 },
            failsAt: 2,
            failure: "quantifier-slip",
          },
        ],
        hints: [
          "How far can rounding to the nearest whole number move a number?",
          "Write that as a pair of inequalities for X, and another pair for Y.",
          "Add the inequalities together.",
        ],
      },
    ),
  }),
];
