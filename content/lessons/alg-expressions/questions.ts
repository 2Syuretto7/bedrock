import "server-only";
import { proof } from "@/content/make";
import { written } from "@/engine/learn/items";

/** The questions written for Expressions and like terms, each served as written. */
export const questions = [
  // Expressions and substitution.
  written({
    id: "ex-words",
    concept: "alg.expressions",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 40,
    slot: "ex-words",
    prompt: "Write an expression for seven less than three times a number $n$.",
    question: { kind: "expression" },
    key: { kind: "expression", expected: "3n-7" },
    wrong: ["7-3n", "3(n-7)", "3n+7"],
    explanation:
      "Three times the number is 3n, and seven less than that takes 7 away from it: 3n − 7. The order matters, since 7 − 3n is a different number.",
    hints: ["Write three times the number first.", "Seven less than something takes 7 away from it."],
    check: "3*n - 7",
  }),
  written({
    id: "ex-substitute",
    concept: "alg.expressions",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 45,
    slot: "ex-substitute",
    prompt: "Work out $2x^2 - 5x + 1$ when $x = 3$.",
    question: { kind: "number" },
    key: { kind: "number", value: 4 },
    wrong: ["22", "34", "-2"],
    explanation: "Square first, then multiply: 2 × 9 = 18. Then 5 × 3 = 15, and 18 − 15 + 1 = 4.",
    hints: [
      "The power belongs to x alone: square 3 before multiplying by 2.",
      "Then work out 5x and put the three terms together.",
    ],
    check: "2*3**2 - 5*3 + 1",
  }),
  written({
    id: "ex-negative",
    concept: "alg.expressions",
    mode: "fluency",
    difficulty: 0,
    seconds: 40,
    slot: "ex-substitute",
    prompt: "Work out $5 - x^2$ when $x = -3$.",
    question: { kind: "number" },
    key: { kind: "number", value: -4 },
    wrong: ["14", "-1", "11"],
    explanation: "x² = (−3)² = 9, since a negative times a negative is positive. So 5 − 9 = −4.",
    hints: ["Put −3 in brackets before squaring it.", "What is (−3)²?"],
    check: "5 - (-3)**2",
  }),
  written({
    id: "ex-two-letters",
    concept: "alg.expressions",
    mode: "fluency",
    difficulty: 0.5,
    seconds: 50,
    slot: "ex-substitute",
    prompt: "Work out $2a - 3b + ab$ when $a = 4$ and $b = -2$.",
    question: { kind: "number" },
    key: { kind: "number", value: 6 },
    wrong: ["-6", "22", "-10"],
    explanation: "2a = 8. 3b = −6, so −3b = +6. ab = 4 × (−2) = −8. Together 8 + 6 − 8 = 6.",
    hints: ["Work out each term on its own, keeping its sign.", "Taking away −6 is adding 6."],
    check: "2*4 - 3*(-2) + 4*(-2)",
  }),
  written({
    id: "ex-formula",
    concept: "alg.expressions",
    mode: "reasoning",
    seconds: 75,
    difficulty: 0,
    slot: "ex-substitute",
    prompt:
      "A cup of chai cools so that $t$ minutes after it is poured, its temperature in degrees Celsius is $T = 20 + \\frac{60}{t + 2}$. What is its temperature 10 minutes after it is poured?",
    question: { kind: "number" },
    key: { kind: "number", value: 25 },
    explanation:
      "With t = 10, the bottom of the fraction is 10 + 2 = 12, so the fraction is 60 ÷ 12 = 5, and T = 20 + 5 = 25.",
    hints: [
      "The bottom of a fraction is worked out as if it were in brackets.",
      "Put 10 in for t and work out t + 2 first.",
    ],
    check: "20 + 60/(10 + 2)",
  }),
  written({
    id: "ex-python",
    concept: "alg.expressions",
    mode: "reasoning",
    seconds: 90,
    difficulty: 0,
    slot: "ex-python",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `x = 4
y = -1
print(3 * x - y, x ** 2 + 2 * x * y, -x ** 2)
`,
    },
    key: { kind: "output", expected: "13 8 -16" },
    explanation:
      "3 × 4 − (−1) = 13. 4² + 2 × 4 × (−1) = 16 − 8 = 8. And -x ** 2 squares first and then negates, as algebra does, giving −16.",
    hints: ["Put the values in one expression at a time.", "In -x ** 2, which comes first, the power or the minus?"],
  }),
  written({
    id: "ex-perimeter",
    concept: "alg.expressions",
    mode: "reasoning",
    seconds: 90,
    difficulty: 0,
    slot: "ex-words",
    prompt:
      "A rectangle is $w$ cm wide and 3 cm longer than it is wide. Write an expression for its perimeter in centimetres, as simply as you can.",
    question: { kind: "expression" },
    key: { kind: "expression", expected: "4w+6", form: "expanded" },
    explanation:
      "The length is w + 3. The perimeter goes round all four sides: w + (w + 3) + w + (w + 3), and collecting like terms gives 4w + 6.",
    hints: ["Write the length in terms of w.", "Add all four sides, then collect the terms in w and the numbers."],
    check: "4*w + 6",
  }),
  written({
    id: "ex-proof-four",
    concept: "alg.expressions",
    mode: "reasoning",
    difficulty: 1,
    slot: "ex-proof",
    ...proof("Prove that the sum of any four consecutive whole numbers is never a multiple of 4.", {
      rubric: [
        {
          criterion: "strategy",
          guide:
            "Names the smallest number with one letter for a general whole number, such as $n$, and writes the four numbers as $n$, $n + 1$, $n + 2$ and $n + 3$. Checking examples, however many, earns nothing.",
          concepts: ["alg.expressions"],
        },
        {
          criterion: "justified",
          guide:
            "Collects like terms correctly to $4n + 6$, and writes it as $4(n + 1) + 2$, or otherwise shows the remainder on dividing by 4 is 2.",
          concepts: ["alg.like-terms"],
        },
        {
          criterion: "conclusion",
          guide:
            "Concludes that, as the sum is a multiple of 4 plus 2 for every $n$, it leaves remainder 2 when divided by 4 and so is never a multiple of 4.",
          concepts: ["num.division-algorithm"],
        },
      ],
      solution: [
        "Let the smallest of the four numbers be $n$. Then the numbers are $n$, $n + 1$, $n + 2$ and $n + 3$.",
        "Their sum is $n + (n + 1) + (n + 2) + (n + 3) = 4n + 6$, collecting like terms.",
        "Since $6 = 4 + 2$, the sum is $4n + 6 = 4(n + 1) + 2$.",
        "So the sum is 2 more than a multiple of 4: it leaves remainder 2 when divided by 4.",
        "A multiple of 4 leaves remainder 0, so the sum is never a multiple of 4, whatever $n$ is.",
      ].join("\n"),
      alternatives: [
        "Pair the numbers from the outside in: $n + (n + 3) = 2n + 3$ and $(n + 1) + (n + 2) = 2n + 3$, so the sum is $2(2n + 3)$, twice an odd number, which is never a multiple of 4.",
      ],
      anchors: [
        {
          label: "complete",
          answer: [
            "Call the numbers $n$, $n + 1$, $n + 2$, $n + 3$, for a whole number $n$.",
            "Their sum is $4n + 6 = 4(n + 1) + 2$, and $n + 1$ is a whole number.",
            "That leaves remainder 2 on dividing by 4, so it is never a multiple of 4.",
          ].join("\n"),
          scores: { strategy: 2, justified: 2, conclusion: 2 },
          failsAt: null,
        },
        {
          label: "examples only",
          answer:
            "1 + 2 + 3 + 4 = 10, not a multiple of 4.\n5 + 6 + 7 + 8 = 26, not a multiple of 4.\nSo it is never a multiple of 4.",
          scores: { strategy: 0, justified: 0, conclusion: 0 },
          failsAt: 3,
          failure: "quantifier-slip",
        },
        {
          label: "slip in collecting",
          answer: [
            "The numbers are $n$, $n + 1$, $n + 2$, $n + 3$.",
            "The sum is $4n + 3$.",
            "That is 3 more than a multiple of 4, so it is not a multiple of 4.",
          ].join("\n"),
          scores: { strategy: 2, justified: 0, conclusion: 1 },
          failsAt: 2,
          failure: "unjustified-step",
        },
        {
          label: "right sum, the last step unexplained",
          answer: [
            "Let the numbers be $n$, $n + 1$, $n + 2$, $n + 3$.",
            "They add up to $4n + 6$.",
            "So the sum is not a multiple of 4.",
          ].join("\n"),
          scores: { strategy: 2, justified: 1, conclusion: 1 },
          failsAt: 3,
          failure: "unjustified-step",
        },
      ],
      hints: [
        "Call the smallest number n. What are the other three?",
        "Add the four expressions and collect like terms.",
        "Write the sum as a multiple of 4 plus something.",
      ],
    }),
  }),

  // Collecting like terms.
  written({
    id: "lt-collect",
    concept: "alg.like-terms",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 40,
    slot: "ex-like",
    prompt: "Simplify $5a + 2b - 3a + 6b$.",
    question: { kind: "expression" },
    key: { kind: "expression", expected: "2a+8b", form: "expanded" },
    wrong: ["8a+8b", "2a+4b", "10ab"],
    explanation:
      "The terms in a are 5a and −3a, which make 2a. The terms in b are 2b and 6b, which make 8b. So the expression is 2a + 8b.",
    hints: ["Which terms are like terms?", "Each term keeps the sign in front of it: the a terms are 5a and −3a."],
    check: "2*a + 8*b",
  }),
  written({
    id: "lt-constants",
    concept: "alg.like-terms",
    mode: "fluency",
    difficulty: 0,
    seconds: 40,
    slot: "ex-like",
    prompt: "Simplify $3x + 8 - 7x - 2$.",
    question: { kind: "expression" },
    key: { kind: "expression", expected: "-4x+6", form: "expanded" },
    wrong: ["4x+6", "-4x+10", "2x"],
    explanation:
      "3x − 7x = −4x, and 8 − 2 = 6. The numbers and the x terms are different kinds, so they stay apart: −4x + 6.",
    hints: ["Collect the x terms, then the plain numbers.", "3x take away 7x is negative."],
    check: "-4*x + 6",
  }),
  written({
    id: "lt-squares",
    concept: "alg.like-terms",
    mode: "fluency",
    difficulty: 0.5,
    seconds: 45,
    slot: "ex-like",
    prompt: "Simplify $2x^2 + 5x - x^2 - 3x$.",
    question: { kind: "expression" },
    key: { kind: "expression", expected: "x^2+2x", form: "expanded" },
    wrong: ["3x", "x^2+8x", "3x^2+2x"],
    explanation:
      "x² and x are not like terms, so collect them separately: 2x² − x² = x², and 5x − 3x = 2x. The answer is x² + 2x.",
    hints: ["Are x² and x like terms?", "2x² − x² is one lot of x²."],
    check: "x**2 + 2*x",
  }),
  written({
    id: "lt-product",
    concept: "alg.like-terms",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 35,
    slot: "ex-multiply",
    prompt: "Simplify $5a \\times 3b$.",
    question: { kind: "expression" },
    key: { kind: "expression", expected: "15ab" },
    wrong: ["8ab", "15a", "5a+3b"],
    explanation:
      "Gather the numbers and the letters: 5 × 3 × a × b = 15ab. Multiplying, unlike adding, works for any two terms.",
    hints: ["Multiply the numbers together, then the letters.", "Is this adding or multiplying?"],
    check: "15*a*b",
  }),
  written({
    id: "lt-square-product",
    concept: "alg.like-terms",
    mode: "fluency",
    difficulty: 0,
    seconds: 35,
    slot: "ex-multiply",
    prompt: "Simplify $4x \\times 3x$.",
    question: { kind: "expression" },
    key: { kind: "expression", expected: "12x^2" },
    wrong: ["12x", "7x^2", "7x"],
    explanation:
      "4 × 3 = 12 and x × x = x², so 4x × 3x = 12x². Adding them would give 7x, which is a different operation.",
    hints: ["What is x × x?", "Multiply the numbers and the letters separately."],
    check: "12*x**2",
  }),
  written({
    id: "lt-perimeter",
    concept: "alg.like-terms",
    mode: "reasoning",
    seconds: 90,
    difficulty: 0,
    slot: "ex-like",
    prompt:
      "A triangle has sides $2x + 3$, $x - 1$ and $4x$ centimetres long. Write its perimeter in centimetres, as simply as you can.",
    question: { kind: "expression" },
    key: { kind: "expression", expected: "7x+2", form: "expanded" },
    explanation:
      "The perimeter is (2x + 3) + (x − 1) + 4x. The x terms make 2x + x + 4x = 7x, and the numbers 3 − 1 = 2, so 7x + 2.",
    hints: ["Add the three sides.", "Collect the x terms, then the numbers."],
    check: "7*x + 2",
  }),
  written({
    id: "lt-ab",
    concept: "alg.like-terms",
    mode: "reasoning",
    seconds: 105,
    difficulty: 0.5,
    slot: "ex-multiply",
    prompt: "Simplify $6ab - 2ba + 3a - a$.",
    question: { kind: "expression" },
    key: { kind: "expression", expected: "4ab+2a", form: "expanded" },
    explanation:
      "ba is the same as ab, since multiplying does not care about order, so 6ab − 2ba = 4ab. And 3a − a = 2a. The answer is 4ab + 2a.",
    hints: ["Is ba the same as ab?", "a on its own is 1a."],
    check: "4*a*b + 2*a",
  }),
  written({
    id: "lt-python",
    concept: "alg.like-terms",
    mode: "reasoning",
    seconds: 105,
    difficulty: 0,
    slot: "ex-python",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `x = 5
y = -2
long = 4 * x + 3 * y - x + 5 * y
short = 3 * x + 8 * y
print(long, short, long == short)
`,
    },
    key: { kind: "output", expected: "-1 -1 True" },
    explanation:
      "long is 20 − 6 − 5 − 10 = −1, and short is 15 − 16 = −1. They are equal, as they must be: short is long with its like terms collected.",
    hints: ["Work out long term by term.", "What does == give when the two sides are equal?"],
  }),
  written({
    id: "lt-proof-odd",
    concept: "alg.like-terms",
    mode: "reasoning",
    difficulty: 1,
    slot: "ex-proof",
    ...proof("Prove that the sum of any two odd numbers is even.", {
      rubric: [
        {
          criterion: "definitions",
          guide:
            "Writes the two odd numbers as $2a + 1$ and $2b + 1$ with two different letters for whole numbers, and uses that an even number is 2 times a whole number. One letter for both numbers proves only the case where they are equal.",
          concepts: ["alg.expressions"],
        },
        {
          criterion: "justified",
          guide: "Collects like terms correctly: $(2a + 1) + (2b + 1) = 2a + 2b + 2 = 2(a + b + 1)$.",
          concepts: ["alg.like-terms", "num.laws"],
        },
        {
          criterion: "conclusion",
          guide:
            "Says that $a + b + 1$ is a whole number, so the sum is 2 times a whole number and so even, for every pair of odd numbers.",
        },
      ],
      solution: [
        "Let the two odd numbers be $2a + 1$ and $2b + 1$, where $a$ and $b$ are whole numbers.",
        "Their sum is $(2a + 1) + (2b + 1) = 2a + 2b + 2$, collecting like terms.",
        "By the distributive law, $2a + 2b + 2 = 2(a + b + 1)$.",
        "Since $a$ and $b$ are whole numbers, so is $a + b + 1$.",
        "So the sum is 2 times a whole number, which is even.",
      ].join("\n"),
      anchors: [
        {
          label: "complete",
          answer: [
            "Odd numbers are $2a + 1$ and $2b + 1$ for whole numbers $a$ and $b$.",
            "The sum is $2a + 2b + 2 = 2(a + b + 1)$.",
            "$a + b + 1$ is a whole number, so the sum is even.",
          ].join("\n"),
          scores: { definitions: 2, justified: 2, conclusion: 2 },
          failsAt: null,
        },
        {
          label: "one letter for both",
          answer: [
            "An odd number is $2k + 1$.",
            "Two of them add to $(2k + 1) + (2k + 1) = 4k + 2 = 2(2k + 1)$.",
            "That is even.",
          ].join("\n"),
          scores: { definitions: 0, justified: 2, conclusion: 1 },
          failsAt: 2,
          failure: "missing-case",
        },
        {
          label: "examples only",
          answer:
            "3 + 5 = 8 and 7 + 9 = 16 and 1 + 1 = 2.\nThey are all even, so two odd numbers always add to an even number.",
          scores: { definitions: 0, justified: 0, conclusion: 0 },
          failsAt: 2,
          failure: "quantifier-slip",
        },
        {
          label: "complete, the whole number left unsaid",
          answer: [
            "Let the odd numbers be $2a + 1$ and $2b + 1$.",
            "Adding, $2a + 2b + 2 = 2(a + b + 1)$.",
            "This is 2 times something, so it is even.",
          ].join("\n"),
          scores: { definitions: 2, justified: 2, conclusion: 1 },
          failsAt: null,
        },
      ],
      hints: [
        "How can you write any odd number with a letter?",
        "Use two different letters, since the two odd numbers need not be equal.",
        "Add, collect like terms, and look for a factor of 2.",
      ],
    }),
  }),
];
