import "server-only";
import { proof } from "@/content/make";
import { written } from "@/engine/learn/items";

/** The questions written for The laws of arithmetic, each served as written. */
export const questions = [
  written({
    id: "laws-99",
    concept: "num.laws",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "laws-99",
    // The lesson works 47 × 99 as its example, so the question asks for another.
    version: "2",
    prompt: "Work out $63 \\times 99$ without long multiplication.",
    question: { kind: "number" },
    key: { kind: "number", value: 6237 },
    wrong: ["6363", "6300", "6227"],
    explanation: "63 × 99 = 63 × (100 − 1) = 6300 − 63 = 6237, by the distributive law.",
    hints: ["Write 99 as 100 − 1.", "Multiply 63 by each part, then subtract."],
  }),
  written({
    id: "laws-25",
    concept: "num.laws",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 40,
    slot: "laws-99",
    // The lesson works 25 × 36 as its example, so the question asks for another.
    version: "2",
    prompt: "Work out $25 \\times 28$ in your head.",
    question: { kind: "number" },
    key: { kind: "number", value: 700 },
    wrong: ["560", "7000", "725"],
    explanation: "28 = 4 × 7, so 25 × 28 = 25 × (4 × 7) = (25 × 4) × 7 = 100 × 7 = 700, by the associative law.",
    hints: ["Which number makes 100 with 25?", "Split 28 into a product that contains it."],
  }),
  written({
    id: "laws-expand",
    concept: "num.laws",
    mode: "fluency",
    difficulty: 0,
    seconds: 40,
    slot: "laws-expand",
    prompt: "Expand $3(2a - 5)$. Leave no brackets in your answer.",
    question: { kind: "expression" },
    key: { kind: "expression", expected: "6a-15", form: "expanded" },
    wrong: ["6a-5", "2a-15", "6a+15"],
    explanation: "The distributive law multiplies each term in the bracket by 3: 3 × 2a − 3 × 5 = 6a − 15.",
    hints: ["Multiply each term inside the bracket by 3.", "Keep the minus sign with the 5."],
  }),
  written({
    id: "laws-which-law",
    concept: "num.sign-proof",
    mode: "reasoning",
    difficulty: 0.5,
    slot: "laws-which-law",
    version: "2",
    prompt: "In the proof, which law takes the second line, $(-1) \\times \\big(1 + (-1)\\big)$, to the third? Type its name.",
    question: { kind: "word" },
    key: { kind: "word", expected: "distributive law", accept: ["distributive", "distributivity", "distributive property"] },
    explanation: "Multiplying (−1) by the sum 1 + (−1) and splitting it into (−1) × 1 + (−1) × (−1) is the distributive law, a(b + c) = ab + ac, with a = −1, b = 1 and c = −1.",
    hints: [
      "Compare the line before with the line after.",
      "A product of one number with a sum became a sum of two products.",
    ],
  }),
  written({
    id: "laws-order",
    concept: "num.order-of-operations",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 40,
    slot: "laws-order",
    prompt: "Work out $8 - 2 \\times 3 + 4^2 \\div 2$.",
    question: { kind: "number" },
    key: { kind: "number", value: 10 },
    wrong: ["17", "6", "-6"],
    explanation: "Powers first: 4² = 16. Then multiplication and division: 2 × 3 = 6 and 16 ÷ 2 = 8. Then from the left: 8 − 6 + 8 = 10.",
    hints: [
      "Do the power first, then the multiplication and division.",
      "Finish with addition and subtraction from the left.",
    ],
  }),
  written({
    id: "laws-squares",
    concept: "num.order-of-operations",
    mode: "fluency",
    difficulty: 0.5,
    seconds: 30,
    slot: "laws-order",
    prompt: "Work out $-3^2 + (-3)^2$.",
    question: { kind: "number" },
    key: { kind: "number", value: 0 },
    wrong: ["18", "-18", "9"],
    explanation: "−3² means −(3²) = −9, because the power comes before the minus sign. (−3)² = 9. So the sum is −9 + 9 = 0.",
    hints: [
      "In −3², does the minus or the power come first?",
      "In (−3)², the bracket makes the whole of −3 the base.",
    ],
  }),
  written({
    id: "laws-associative",
    concept: "num.laws",
    mode: "reasoning",
    difficulty: 0.5,
    slot: "laws-associative",
    version: "2",
    prompt: "Is division associative? Group $48$, $4$ and $2$ both ways: what is $(48 \\div 4) \\div 2$ minus $48 \\div (4 \\div 2)$?",
    question: { kind: "number" },
    key: { kind: "number", value: -18 },
    check: "(48 / 4) / 2 - 48 / (4 / 2)",
    explanation: "(48 ÷ 4) ÷ 2 = 12 ÷ 2 = 6, but 48 ÷ (4 ÷ 2) = 48 ÷ 2 = 24, so the difference is 6 − 24 = −18. Where the brackets go changes the answer, so division is not associative. Multiplication is: (48 × 4) × 2 and 48 × (4 × 2) are both 384.",
    hints: ["Work out the brackets first, each way.", "Then take the second answer from the first."],
  }),
  written({
    id: "laws-python",
    concept: "num.order-of-operations",
    mode: "reasoning",
    difficulty: 0.5,
    slot: "laws-associative",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `print(8 - 4 - 2)
print(2 ** 3 ** 2)
print((2 ** 3) ** 2)
print(100 / 10 / 5)
`,
    },
    key: {
      kind: "output",
      expected: `2
512
64
2.0`,
    },
    explanation: "Subtraction and division go from the left: (8 − 4) − 2 = 2 and (100 / 10) / 5 = 2.0, a float because of /. Powers go from the right, so 2 ** 3 ** 2 is 2 ** 9 = 512, while the brackets make (2 ** 3) ** 2 = 8 ** 2 = 64.",
    hints: ["- and / are worked out from the left.", "** is worked out from the right."],
  }),
  written({
    id: "laws-proof-negative-times",
    concept: "num.sign-proof",
    mode: "reasoning",
    difficulty: 1,
    slot: "laws-which-law",
    ...proof(
      "Using only the laws of arithmetic from this lesson, prove that $(-a) \\times b = -(ab)$ for all numbers $a$ and $b$. You may use that $0 \\times b = 0$, which the lesson proved, and that a number has only one opposite.",
      {
        rubric: [
          {
            criterion: "strategy",
            guide: "Shows that $(-a) \\times b$ adds to $ab$ to make 0, so it must be the opposite of $ab$; any other route that works earns full marks too.",
          },
          {
            criterion: "justified",
            guide: "Names the law behind each step: the distributive law to combine $(-a)b + ab$ into $(-a + a)b$, opposites to reach $0 \\times b$, and zero times anything is zero.",
          },
          {
            criterion: "conclusion",
            guide: "Uses that a number has only one opposite to conclude $(-a) \\times b = -(ab)$, rather than stopping at a sum of 0.",
          },
        ],
        solution: [
          "$(-a) \\times b + a \\times b = (-a + a) \\times b$, by the distributive law.",
          "$(-a + a) \\times b = 0 \\times b$, since $-a$ is the opposite of $a$.",
          "$0 \\times b = 0$, since zero times anything is zero.",
          "So $(-a) \\times b$ is a number that adds to $ab$ to make 0.",
          "A number has only one opposite, so $(-a) \\times b = -(ab)$.",
        ].join("\n"),
        alternatives: ["Start from $0 = 0 \\times b = (a + (-a)) \\times b = ab + (-a)b$ and read off that $(-a)b$ is the opposite of $ab$."],
        anchors: [
          {
            label: "complete",
            answer: [
              "$(-a)b + ab = (-a + a)b$ by the distributive law.",
              "$= 0 \\times b$, since $-a + a = 0$.",
              "$= 0$, since zero times anything is zero.",
              "So $(-a)b$ adds to $ab$ to give 0, and the only such number is $-(ab)$.",
            ].join("\n"),
            scores: { strategy: 2, justified: 2, conclusion: 2 },
            failsAt: null,
          },
          {
            label: "assumes the sign rule",
            answer: "A minus times a plus is a minus.\nSo $(-a) \\times b = -(ab)$.",
            scores: { strategy: 0, justified: 0, conclusion: 1 },
            failsAt: 1,
            failure: "circular-step",
          },
          {
            label: "stops at a sum of zero",
            answer: [
              "$(-a)b + ab = (-a + a)b$ by the distributive law.",
              "$= 0 \\times b = 0$.",
              "So $(-a)b + ab = 0$, which proves it.",
            ].join("\n"),
            scores: { strategy: 2, justified: 2, conclusion: 0 },
            failsAt: 3,
            failure: "unjustified-step",
          },
        ],
        hints: [
          "Show that (−a) × b and ab add up to 0.",
          "Combine the two products into one with the distributive law.",
          "Which number adds to ab to make 0, and how many such numbers are there?",
        ],
      },
    ),
  }),
  written({
    id: "laws-proof-square",
    concept: "num.laws",
    mode: "reasoning",
    difficulty: 0.8,
    slot: "laws-expand",
    ...proof(
      "Prove that $(a + b)^2 = a^2 + 2ab + b^2$ for all numbers $a$ and $b$, naming the law behind each step. Here $x^2$ means $x \\times x$.",
      {
        rubric: [
          {
            criterion: "justified",
            guide: "Each step names its law: the distributive law to multiply out, the commutative law to turn $ba$ into $ab$, and the distributive law again to collect $ab + ab$ as $2ab$.",
          },
          {
            criterion: "clarity",
            guide: "One equality to a line, in order, so a reader can follow every step from $(a + b)(a + b)$ to the answer.",
          },
          {
            criterion: "conclusion",
            guide: "Ends with $(a + b)^2 = a^2 + 2ab + b^2$ for all $a$ and $b$, the claim itself.",
          },
        ],
        solution: [
          "$(a + b)^2 = (a + b) \\times (a + b)$, by what a square means.",
          "$= (a + b) \\times a + (a + b) \\times b$, by the distributive law.",
          "$= a \\times a + b \\times a + a \\times b + b \\times b$, by the distributive law on each product.",
          "$= a^2 + ab + ab + b^2$, since $b \\times a = a \\times b$ by the commutative law.",
          "$= a^2 + 2ab + b^2$, since $ab + ab = 2 \\times ab$ by the distributive law.",
          "So $(a + b)^2 = a^2 + 2ab + b^2$ for all $a$ and $b$.",
        ].join("\n"),
        anchors: [
          {
            label: "complete",
            answer: [
              "$(a + b)^2 = (a + b)(a + b)$.",
              "$= a(a + b) + b(a + b)$ by the distributive law.",
              "$= a^2 + ab + ba + b^2$ by the distributive law again.",
              "$= a^2 + ab + ab + b^2$ by the commutative law, $ba = ab$.",
              "$= a^2 + 2ab + b^2$, collecting the two $ab$ terms.",
            ].join("\n"),
            scores: { justified: 2, clarity: 2, conclusion: 2 },
            failsAt: null,
          },
          {
            label: "checks one pair of numbers",
            answer: "Try $a = 1$ and $b = 2$: $(1 + 2)^2 = 9$ and $1 + 4 + 4 = 9$.\nIt works, so it is true.",
            scores: { justified: 0, clarity: 1, conclusion: 0 },
            failsAt: 2,
            failure: "quantifier-slip",
          },
          {
            label: "right steps, no reasons",
            answer: "$(a + b)^2 = (a + b)(a + b)$\n$= a^2 + ab + ba + b^2$\n$= a^2 + 2ab + b^2$",
            scores: { justified: 1, clarity: 1, conclusion: 2 },
            failsAt: 2,
            failure: "unjustified-step",
          },
        ],
        hints: [
          "Write the square as a product of two brackets.",
          "Use the distributive law to multiply out one bracket at a time.",
          "ba and ab are equal. Which law says so?",
        ],
      },
    ),
  }),
];
