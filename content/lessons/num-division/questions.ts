import "server-only";
import { proof } from "@/content/make";
import { written } from "@/engine/learn/items";

/** The questions written for Division with remainders, each served as written. */
export const questions = [
  written({
    id: "div-remainder",
    concept: "num.division-algorithm",
    mode: "fluency",
    difficulty: -1.5,
    seconds: 20,
    slot: "div-remainder",
    prompt: "What is the remainder when 100 is divided by 7?",
    question: { kind: "number" },
    key: { kind: "number", value: 2 },
    wrong: ["14", "5", "9"],
    explanation:
      "14 × 7 = 98 is the largest multiple of 7 that fits in 100, so 100 = 14 × 7 + 2 and the remainder is 2.",
    hints: ["Find the largest multiple of 7 that is at most 100.", "The remainder is what is left above it."],
  }),
  written({
    id: "div-negative",
    concept: "num.division-algorithm",
    mode: "fluency",
    difficulty: 0.5,
    seconds: 40,
    slot: "div-negative",
    prompt: "Using the theorem, what is the remainder when $-17$ is divided by 5?",
    question: { kind: "number" },
    key: { kind: "number", value: 3 },
    wrong: ["-2", "2", "-3"],
    explanation:
      "The remainder must satisfy 0 ≤ r < 5. The largest multiple of 5 at or below −17 is −20 = (−4) × 5, so −17 = (−4) × 5 + 3 and r = 3.",
    hints: ["Find the multiple of 5 at or below −17.", "The remainder is how far −17 is above that multiple."],
  }),
  written({
    id: "div-python",
    concept: "num.division-algorithm",
    mode: "reasoning",
    seconds: 90,
    difficulty: 0.5,
    slot: "div-negative",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `print(-7 // 2, -7 % 2)
print(divmod(100, 7))
`,
    },
    key: {
      kind: "output",
      expected: `-4 1
(14, 2)`,
    },
    explanation:
      "Python keeps 0 ≤ r < 2, so −7 = (−4) × 2 + 1: the quotient is −4 and the remainder 1. `divmod` returns both at once, the quotient and the remainder of 100 by 7.",
    hints: ["Which multiple of 2 is at or below −7?", "divmod gives the quotient and then the remainder."],
  }),
  written({
    id: "div-identity",
    concept: "num.division-algorithm",
    mode: "reasoning",
    seconds: 75,
    difficulty: 0.5,
    slot: "div-identity",
    version: "2",
    prompt: "For an int `a`, Python gives `a // 7` as `-3` and `a % 7` as `2`. What is `a`?",
    question: { kind: "number" },
    key: { kind: "number", value: -19 },
    check: "-3 * 7 + 2",
    explanation:
      "a == (a // b) * b + a % b holds for every int a and every positive int b: it is the division theorem, a = qb + r, written in Python. So a = (−3) × 7 + 2 = −19. Check: −19 // 7 is −3, since −19 / 7 is about −2.7 and // rounds down, and −19 − (−21) leaves 2.",
    hints: ["Think of a = qb + r.", "q is a // b and r is a % b: put them back together."],
  }),
  written({
    id: "div-digit-sum",
    concept: "num.divisibility",
    mode: "fluency",
    difficulty: 0,
    seconds: 40,
    slot: "div-digit-sum",
    prompt: "What is the remainder when 8,374 is divided by 9?",
    question: { kind: "number" },
    key: { kind: "number", value: 4 },
    wrong: ["22", "930", "3"],
    explanation:
      "A number leaves the same remainder on division by 9 as its digit sum. 8 + 3 + 7 + 4 = 22, and 22 = 2 × 9 + 4, so the remainder is 4.",
    hints: ["Add the digits.", "If the sum is still large, divide it by 9 or add its digits again."],
  }),
  written({
    id: "div-missing-digit",
    concept: "num.divisibility",
    mode: "reasoning",
    seconds: 75,
    difficulty: 0.5,
    slot: "div-digit-sum",
    prompt: "The four-digit number 4$d$72 is divisible by 9. What is the digit $d$?",
    question: { kind: "number" },
    key: { kind: "number", value: 5 },
    explanation:
      "The digit sum is 4 + d + 7 + 2 = 13 + d, which must be a multiple of 9. The only digit that works is d = 5, making 18.",
    hints: ["The digit sum must be a multiple of 9.", "Which multiple of 9 can 13 + d reach with d from 0 to 9?"],
  }),
  written({
    id: "div-clock",
    concept: "num.modular",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "div-clock",
    prompt: "A 12-hour clock shows 9 o'clock. What does it show 100 hours later? Give the hour as a number.",
    question: { kind: "number" },
    key: { kind: "number", value: 1 },
    wrong: ["4", "13", "10"],
    explanation:
      "Only the remainder of the total on division by 12 matters: 9 + 100 = 109 = 9 × 12 + 1. So it shows 1 o'clock.",
    hints: ["Add the hours, then find the remainder on division by 12."],
  }),
  written({
    id: "div-last-digit",
    concept: "num.modular",
    mode: "reasoning",
    seconds: 75,
    difficulty: 1,
    slot: "div-last-digit",
    prompt: "What is the last digit of $7^{100}$?",
    question: { kind: "number" },
    key: { kind: "number", value: 1 },
    explanation:
      "The last digit is the remainder mod 10, and remainders multiply: the last digits of 7, 7², 7³, 7⁴ are 7, 9, 3, 1, then the cycle repeats every 4. 100 is a multiple of 4, so 7¹⁰⁰ ends in 1.",
    hints: [
      "The last digit is the remainder mod 10.",
      "Work out the last digits of 7, 7², 7³, 7⁴, … using only last digits, and look for a cycle.",
    ],
  }),
  written({
    id: "div-proof-sum",
    concept: "num.divisibility",
    mode: "reasoning",
    difficulty: 0.6,
    slot: "div-digit-sum",
    ...proof("Prove that for whole numbers $d$, $a$ and $b$, if $d \\mid a$ and $d \\mid b$, then $d \\mid (a + b)$.", {
      rubric: [
        {
          criterion: "definitions",
          guide:
            "Uses the definition exactly: $d \\mid a$ means $a = qd$ for some integer $q$, with a different letter for the multiplier of $b$.",
        },
        {
          criterion: "justified",
          guide: "Adds the two equations and takes out the factor $d$ with the distributive law, saying so.",
        },
        {
          criterion: "conclusion",
          guide:
            "Notes that the multiplier $q + p$ is an integer, so $a + b$ is a multiple of $d$, and concludes $d \\mid (a + b)$.",
        },
      ],
      solution: [
        "Since $d \\mid a$, there is an integer $q$ with $a = qd$.",
        "Since $d \\mid b$, there is an integer $p$ with $b = pd$.",
        "Adding, $a + b = qd + pd = (q + p)d$, by the distributive law.",
        "$q + p$ is an integer, since a sum of integers is an integer.",
        "So $a + b$ is an integer multiple of $d$, which means $d \\mid (a + b)$.",
      ].join("\n"),
      anchors: [
        {
          label: "complete",
          answer:
            "Write $a = qd$ and $b = pd$ for integers $q$ and $p$.\nThen $a + b = (q + p)d$ by the distributive law.\n$q + p$ is an integer, so $d \\mid (a + b)$.",
          scores: { definitions: 2, justified: 2, conclusion: 2 },
          failsAt: null,
        },
        {
          label: "one letter for both multipliers",
          answer: "Write $a = qd$ and $b = qd$.\nThen $a + b = 2qd$, so $d \\mid (a + b)$.",
          scores: { definitions: 0, justified: 1, conclusion: 1 },
          failsAt: 1,
          failure: "equivocation",
        },
        {
          label: "one example",
          answer: "$3 \\mid 6$ and $3 \\mid 9$, and $3 \\mid 15$.\nSo it is always true.",
          scores: { definitions: 0, justified: 0, conclusion: 0 },
          failsAt: 2,
          failure: "quantifier-slip",
        },
      ],
      hints: [
        "Write what d divides a means as an equation.",
        "Use a different letter for the multiplier of b.",
        "Add the two equations and look for a common factor.",
      ],
    }),
  }),
  written({
    id: "div-proof-squares",
    concept: "num.modular",
    mode: "reasoning",
    difficulty: 1.2,
    slot: "div-last-digit",
    ...proof("Prove that the square of every whole number leaves remainder 0 or 1 when divided by 4.", {
      rubric: [
        {
          criterion: "cases",
          guide:
            "Covers every whole number, usually by splitting into even, $n = 2k$, and odd, $n = 2k + 1$, and handles both cases.",
        },
        {
          criterion: "justified",
          guide: "Squares each form correctly and writes the result as 4 times a whole number, plus 0 or plus 1.",
        },
        {
          criterion: "conclusion",
          guide:
            "Reads off the remainder by the division theorem in each case, since $0 \\le r < 4$, and concludes it is 0 or 1.",
        },
      ],
      solution: [
        "Every whole number $n$ is even or odd: $n = 2k$ or $n = 2k + 1$ for a whole number $k$.",
        "If $n = 2k$, then $n^2 = 4k^2 = 4 \\times k^2 + 0$.",
        "Since $0 \\le 0 < 4$, the division theorem says the remainder on division by 4 is 0.",
        "If $n = 2k + 1$, then $n^2 = 4k^2 + 4k + 1 = 4(k^2 + k) + 1$.",
        "Since $0 \\le 1 < 4$, the remainder is 1.",
        "In both cases the remainder is 0 or 1.",
      ].join("\n"),
      alternatives: [
        "Split by the remainder of $n$ on division by 4, $n = 4k + r$ with $r = 0, 1, 2$ or $3$, and square each case.",
      ],
      anchors: [
        {
          label: "complete",
          answer: [
            "Each whole number is $2k$ or $2k + 1$.",
            "$(2k)^2 = 4k^2$, which leaves remainder 0 on division by 4.",
            "$(2k + 1)^2 = 4k^2 + 4k + 1 = 4(k^2 + k) + 1$, which leaves remainder 1.",
            "So every square leaves remainder 0 or 1.",
          ].join("\n"),
          scores: { cases: 2, justified: 2, conclusion: 2 },
          failsAt: null,
        },
        {
          label: "even numbers only",
          answer: "Let $n = 2k$.\nThen $n^2 = 4k^2$, a multiple of 4, so the remainder is 0.",
          scores: { cases: 0, justified: 2, conclusion: 0 },
          failsAt: 2,
          failure: "missing-case",
        },
        {
          label: "a few examples",
          answer:
            "$1^2 = 1$, $2^2 = 4$, $3^2 = 9 = 2 \\times 4 + 1$ and $4^2 = 16$.\nThe remainders are 1, 0, 1 and 0, so it is always 0 or 1.",
          scores: { cases: 0, justified: 1, conclusion: 0 },
          failsAt: 2,
          failure: "quantifier-slip",
        },
      ],
      hints: [
        "Every whole number is even or odd. Write each kind with a letter.",
        "Square 2k + 1 and group the terms that have a factor of 4.",
        "What does the division theorem say the remainder is when a number is 4 times something, plus 1?",
      ],
    }),
  }),
  written({
    id: "div-proof-add-divisor",
    concept: "num.division-algorithm",
    mode: "reasoning",
    difficulty: 1.2,
    slot: "div-identity",
    ...proof(
      "Let $b \\ge 1$ be a whole number. Prove that for every integer $a$, the numbers $a$ and $a + b$ leave the same remainder on division by $b$.",
      {
        rubric: [
          {
            criterion: "strategy",
            guide: "Writes $a = qb + r$ with $0 \\le r < b$, by the division theorem.",
          },
          {
            criterion: "justified",
            guide:
              "Shows $a + b = (q + 1)b + r$, where $q + 1$ is an integer and $r$ is the same, still with $0 \\le r < b$.",
          },
          {
            criterion: "conclusion",
            guide:
              "Uses that the division theorem's pair is the only one, so the remainder of $a + b$ on division by $b$ is $r$, the same as that of $a$.",
          },
        ],
        solution: [
          "By the division theorem, $a = qb + r$ for integers $q$ and $r$ with $0 \\le r < b$, and $r$ is the remainder of $a$.",
          "Then $a + b = qb + r + b = (q + 1)b + r$.",
          "Here $q + 1$ is an integer and $0 \\le r < b$, so $q + 1$ and $r$ meet the conditions of the division theorem for $a + b$.",
          "The theorem says there is only one such pair, so the remainder of $a + b$ is $r$: the same as the remainder of $a$.",
        ].join("\n"),
        anchors: [
          {
            label: "complete",
            answer: [
              "Write $a = qb + r$ with $0 \\le r < b$.",
              "Then $a + b = (q + 1)b + r$, and $r$ is still between 0 and $b - 1$.",
              "The quotient and remainder are unique, so $a + b$ has remainder $r$ too.",
            ].join("\n"),
            scores: { strategy: 2, justified: 2, conclusion: 2 },
            failsAt: null,
          },
          {
            label: "forgets the range of the remainder",
            answer: "$a + b = qb + r + b = (q + 1)b + r$.\nSo $a + b$ also leaves remainder $r$.",
            scores: { strategy: 1, justified: 1, conclusion: 0 },
            failsAt: 2,
            failure: "unjustified-step",
          },
          {
            label: "one example",
            answer:
              "$17 = 2 \\times 7 + 3$ and $24 = 3 \\times 7 + 3$: both leave remainder 3.\nSo adding $b$ never changes the remainder.",
            scores: { strategy: 0, justified: 0, conclusion: 1 },
            failsAt: 2,
            failure: "quantifier-slip",
          },
        ],
        hints: [
          "Start from the division theorem for a and b.",
          "Add b to both sides and gather the multiples of b.",
          "Is the remainder still in the range the division theorem asks for? What does the theorem say about how many such pairs there are?",
        ],
      },
    ),
  }),
];
