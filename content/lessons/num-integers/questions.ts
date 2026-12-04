import "server-only";
import { proof } from "@/content/make";
import { written } from "@/engine/learn/items";

/** The questions written for The integers and the number line, each served as written. */
export const questions = [
  written({
    id: "int-add",
    concept: "num.number-line",
    mode: "fluency",
    difficulty: -2,
    seconds: 15,
    slot: "int-add",
    prompt: "Work out $-7 + 12$.",
    question: { kind: "number" },
    key: { kind: "number", value: 5 },
    wrong: ["-19", "19", "-5"],
    explanation: "Start at −7 and move 12 to the right. Seven steps bring you to 0, and the other five to 5.",
    hints: ["Start at −7 and move right.", "How many steps reach 0, and how many are left after that?"],
  }),
  written({
    id: "int-subtract",
    concept: "num.number-line",
    mode: "fluency",
    difficulty: -1.5,
    seconds: 15,
    slot: "int-subtract",
    prompt: "Work out $3 - 8$.",
    question: { kind: "number" },
    key: { kind: "number", value: -5 },
    wrong: ["5", "11", "-11"],
    explanation: "3 − 8 = 3 + (−8): start at 3 and move 8 to the left. Three steps reach 0, five more reach −5.",
    hints: ["Rewrite it as 3 + (−8).", "Start at 3 and move 8 to the left."],
  }),
  written({
    id: "int-subtract-negative",
    concept: "num.integers",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 20,
    slot: "int-subtract",
    prompt: "Work out $-4 - (-9)$.",
    question: { kind: "number" },
    key: { kind: "number", value: 5 },
    wrong: ["-13", "13", "-5"],
    explanation: "Subtracting −9 is adding its opposite, +9. So −4 − (−9) = −4 + 9 = 5.",
    hints: ["Subtracting a number is adding its opposite.", "What is the opposite of −9?"],
  }),
  written({
    id: "int-distance",
    concept: "num.absolute-value",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 20,
    slot: "int-distance",
    prompt: "How far apart are −6 and 9 on the number line?",
    question: { kind: "number" },
    key: { kind: "number", value: 15 },
    wrong: ["3", "-15", "9"],
    explanation: "The distance is |9 − (−6)| = |15| = 15: six steps from −6 to 0, then nine more to 9.",
    hints: ["The distance is |a − b|.", "Or count: from −6 to 0, then from 0 to 9."],
  }),
  written({
    id: "int-times",
    concept: "num.negative-multiplication",
    mode: "fluency",
    difficulty: -1.5,
    seconds: 15,
    slot: "int-times",
    prompt: "Work out $(-3) \\times (-4)$.",
    question: { kind: "number" },
    key: { kind: "number", value: 12 },
    wrong: ["-12", "-7", "7"],
    explanation:
      "Two negatives make a positive: (−3) × (−4) = 12. The pattern forces it, since each step down in the second number adds 3, and the next lesson proves it from the distributive law.",
    hints: ["Do the signs match?", "Multiply the sizes, 3 × 4, then decide the sign."],
  }),
  written({
    id: "int-cube",
    concept: "num.negative-multiplication",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 20,
    slot: "int-times",
    prompt: "Work out $(-2)^3$.",
    question: { kind: "number" },
    key: { kind: "number", value: -8 },
    wrong: ["8", "-6", "6"],
    explanation:
      "(−2)³ = (−2) × (−2) × (−2). The first two make 4, and 4 × (−2) = −8. An odd number of negative factors leaves a negative.",
    hints: ["Multiply the first two factors, then the result by the third.", "Count the negative factors."],
  }),
  written({
    id: "int-always",
    concept: "num.absolute-value",
    mode: "reasoning",
    seconds: 75,
    difficulty: 0.5,
    slot: "int-always",
    version: "2",
    prompt:
      "Someone claims that $|a - b| = |a| - |b|$ for every pair of integers. Test the claim with $a = -5$ and $b = 3$: what is $|a - b| - (|a| - |b|)$?",
    question: { kind: "number" },
    key: { kind: "number", value: 6 },
    check: "abs(-5 - 3) - (abs(-5) - abs(3))",
    explanation:
      "a − b = −5 − 3 = −8, so |a − b| = 8. But |a| − |b| = 5 − 3 = 2. The two sides differ by 6, so the claim is false: the distance between two numbers is not the difference of their distances from 0.",
    hints: [
      "Work out a − b first, then take its absolute value.",
      "Then work out |a| and |b| on their own, and subtract.",
    ],
  }),
  written({
    id: "int-python",
    concept: "num.integers",
    mode: "reasoning",
    seconds: 105,
    difficulty: 0,
    slot: "int-python",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `print(abs(-3) + abs(4))
print(5 - -2)
print(-7 // 2)
`,
    },
    key: {
      kind: "output",
      expected: `7
7
-4`,
    },
    explanation:
      "`abs` gives the distance from zero, so 3 + 4 = 7. `5 - -2` subtracts −2, which adds 2, giving 7. And `//` rounds down, towards the left of the number line, so −7 // 2 is −4, not −3.",
    hints: ["abs gives the distance from zero.", "Rounding down means moving left on the number line."],
  }),
  written({
    id: "int-proof-minus-negative",
    concept: "num.number-line",
    mode: "reasoning",
    difficulty: 1,
    slot: "int-subtract",
    ...proof(
      "Prove that for every integer $a$ and every whole number $n \\ge 1$, the number $a - (-n)$ is $n$ steps to the right of $a$ on the number line.",
      {
        rubric: [
          {
            criterion: "definitions",
            guide: "Uses the principle that subtracting is adding the opposite, $a - b = a + (-b)$, with $b = -n$.",
          },
          {
            criterion: "justified",
            guide:
              "Shows that the opposite of $-n$ is $n$: $-n$ sits $n$ steps to the left of 0, and the opposite is the number the same distance from 0 on the other side.",
          },
          {
            criterion: "conclusion",
            guide:
              "Concludes $a - (-n) = a + n$, and that adding the positive number $n$ is a move of $n$ steps to the right.",
          },
        ],
        solution: [
          "Subtracting is adding the opposite, so $a - (-n) = a + \\big(-(-n)\\big)$.",
          "$-n$ sits $n$ steps to the left of 0. Its opposite is the number the same distance from 0 on the other side, which is $n$. So $-(-n) = n$.",
          "So $a - (-n) = a + n$.",
          "Adding a positive number is a move to the right, so $a + n$ is $n$ steps to the right of $a$.",
        ].join("\n"),
        anchors: [
          {
            label: "complete",
            answer: [
              "$a - (-n) = a + (-(-n))$, because subtracting is adding the opposite.",
              "$-n$ is $n$ steps left of 0, so its opposite, the same distance on the other side, is $n$.",
              "So $a - (-n) = a + n$, and adding $n > 0$ moves $n$ steps to the right of $a$.",
            ].join("\n"),
            scores: { definitions: 2, justified: 2, conclusion: 2 },
            failsAt: null,
          },
          {
            label: "two minuses make a plus",
            answer: "Two minuses make a plus, so $a - (-n) = a + n$.\nSo it is $n$ to the right of $a$.",
            scores: { definitions: 0, justified: 0, conclusion: 1 },
            failsAt: 1,
            failure: "unjustified-step",
          },
          {
            label: "skips the opposite of the opposite",
            answer: [
              "Subtracting is adding the opposite, so $a - (-n) = a + (-(-n))$.",
              "So $a - (-n) = a + n$.",
              "Adding $n$ moves $n$ steps right, so $a - (-n)$ is $n$ steps to the right of $a$.",
            ].join("\n"),
            scores: { definitions: 2, justified: 0, conclusion: 2 },
            failsAt: 2,
            failure: "unjustified-step",
          },
        ],
        hints: [
          "Write the subtraction as adding the opposite.",
          "What is the opposite of -n? Where does -n sit on the line?",
          "Which way does adding a positive number move you?",
        ],
      },
    ),
  }),
  written({
    id: "int-proof-order-flips",
    concept: "num.integers",
    mode: "reasoning",
    difficulty: 1.2,
    slot: "int-subtract",
    ...proof(
      "Prove that if $a$ and $b$ are integers with $a < b$, then $-b < -a$. Use the number line: $a < b$ means $b$ is to the right of $a$, so the move from $a$ to $b$, $b - a$, is positive.",
      {
        rubric: [
          {
            criterion: "definitions",
            guide:
              "Turns $a < b$ into a move: the move from $a$ to $b$ is $b - a$, and it is positive, say $k$ steps to the right.",
          },
          {
            criterion: "justified",
            guide:
              "Works out the move from $-b$ to $-a$, $(-a) - (-b) = -a + b = b - a$, with a reason for each step: subtracting is adding the opposite, the opposite of $-b$ is $b$, and the order of adding does not matter.",
          },
          {
            criterion: "conclusion",
            guide:
              "Concludes that the move from $-b$ to $-a$ is the same positive amount, so $-a$ is to the right of $-b$: $-b < -a$.",
          },
        ],
        solution: [
          "Since $a < b$, $b$ is to the right of $a$, so the move from $a$ to $b$, $b - a$, is positive.",
          "The move from $-b$ to $-a$ is $(-a) - (-b)$.",
          "Subtracting is adding the opposite, and the opposite of $-b$ is $b$, so $(-a) - (-b) = -a + b$.",
          "The order of adding does not matter, so $-a + b = b + (-a) = b - a$.",
          "So the move from $-b$ to $-a$ is $b - a$, which is positive: $-a$ is to the right of $-b$, and $-b < -a$.",
        ].join("\n"),
        anchors: [
          {
            label: "complete",
            answer: [
              "$a < b$ means the move from $a$ to $b$, $b - a$, is positive.",
              "The move from $-b$ to $-a$ is $(-a) - (-b) = -a + b$, since subtracting $-b$ adds its opposite, $b$.",
              "And $-a + b = b - a$, so this move is positive too.",
              "So $-a$ is to the right of $-b$, which means $-b < -a$.",
            ].join("\n"),
            scores: { definitions: 2, justified: 2, conclusion: 2 },
            failsAt: null,
          },
          {
            label: "one example",
            answer: "Take $a = 2$ and $b = 5$: $2 < 5$, and $-5 < -2$.\nSo it is always true.",
            scores: { definitions: 0, justified: 0, conclusion: 1 },
            failsAt: 2,
            failure: "quantifier-slip",
          },
          {
            label: "a picture, not a reason",
            answer: "Taking the opposite flips the number line over, so left becomes right.\nSo $-b < -a$.",
            scores: { definitions: 0, justified: 0, conclusion: 1 },
            failsAt: 1,
            failure: "unjustified-step",
          },
        ],
        hints: [
          "Say what a < b means as a move along the line.",
          "Work out the move from -b to -a, and simplify it.",
          "Is that move to the right or to the left?",
        ],
      },
    ),
  }),
  written({
    id: "int-proof-abs-opposite",
    concept: "num.absolute-value",
    mode: "reasoning",
    difficulty: 1,
    slot: "int-always",
    ...proof("Prove that $|{-a}| = |a|$ for every integer $a$, using the definition of absolute value.", {
      rubric: [
        {
          criterion: "definitions",
          guide:
            "Uses the definition exactly: $|x| = x$ when $x \\ge 0$ and $|x| = -x$ when $x < 0$, applied both to $x = -a$ and to $x = a$.",
        },
        {
          criterion: "cases",
          guide: "Covers every integer: $a > 0$, $a < 0$ and $a = 0$, working out both sides in each case.",
        },
        {
          criterion: "justified",
          guide:
            "Gives the facts each case uses: $-a$ is negative when $a$ is positive and positive when $a$ is negative, and $-(-a) = a$.",
        },
        {
          criterion: "conclusion",
          guide: "Concludes that the two sides agree in every case, so $|{-a}| = |a|$ for every integer $a$.",
        },
      ],
      solution: [
        "If $a > 0$: then $-a < 0$, so $|{-a}| = -(-a) = a$. And $|a| = a$, since $a \\ge 0$. They are equal.",
        "If $a < 0$: then $-a > 0$, so $|{-a}| = -a$. And $|a| = -a$, since $a < 0$. They are equal.",
        "If $a = 0$: then $-a = 0$, and both sides are $|0| = 0$.",
        "Every integer is positive, negative or 0, so $|{-a}| = |a|$ for every integer $a$.",
      ].join("\n"),
      alternatives: [
        "By distance: $|x|$ is the distance of $x$ from 0, and $-a$ is by definition the same distance from 0 as $a$, on the other side, so $|{-a}| = |a|$.",
      ],
      anchors: [
        {
          label: "complete",
          answer: [
            "Case $a > 0$: $-a < 0$, so $|{-a}| = -(-a) = a = |a|$.",
            "Case $a < 0$: $-a > 0$, so $|{-a}| = -a$, and $|a| = -a$ too.",
            "Case $a = 0$: both are 0.",
            "So $|{-a}| = |a|$ for every integer.",
          ].join("\n"),
          scores: { definitions: 2, cases: 2, justified: 2, conclusion: 2 },
          failsAt: null,
        },
        {
          label: "misses the negative case",
          answer: [
            "If $a > 0$, then $-a < 0$, so $|{-a}| = -(-a) = a = |a|$.",
            "If $a = 0$, both sides are 0.",
            "So $|{-a}| = |a|$ for every integer $a$.",
          ].join("\n"),
          scores: { definitions: 2, cases: 0, justified: 2, conclusion: 1 },
          failsAt: 3,
          failure: "missing-case",
        },
        {
          label: "examples only",
          answer: "$|{-3}| = 3 = |3|$ and $|{-(-4)}| = 4 = |{-4}|$.\nSo it is always true.",
          scores: { definitions: 0, cases: 0, justified: 0, conclusion: 1 },
          failsAt: 2,
          failure: "quantifier-slip",
        },
      ],
      hints: [
        "The definition of |x| has two cases, by the sign of x.",
        "Split by the sign of a: positive, negative or zero.",
        "In each case, decide the sign of -a before you use the definition on it.",
      ],
    }),
  }),
  written({
    id: "int-proof-sign-count",
    concept: "num.negative-multiplication",
    mode: "reasoning",
    difficulty: 1.2,
    slot: "int-times",
    ...proof(
      "Prove that a product of integers, none of them 0, is positive when it has an even number of negative factors and negative when it has an odd number. You may use the rules for two factors: a negative times a negative is positive, a positive times a negative is negative, and a positive times a positive is positive.",
      {
        rubric: [
          {
            criterion: "strategy",
            guide:
              "Pairs off the negative factors, or brings them in one at a time, so that only the rules for two factors are needed.",
          },
          {
            criterion: "justified",
            guide:
              "Uses that the order and grouping of factors do not change a product, that each pair of negative factors makes a positive, and that a product of positive numbers is positive.",
          },
          {
            criterion: "cases",
            guide:
              "Deals with both an even number of negative factors, none at all included, and an odd number, where one negative factor is left over and a positive times it is negative.",
          },
          {
            criterion: "conclusion",
            guide:
              "Concludes the sign rule for every product: positive for an even number of negative factors, negative for an odd number.",
          },
        ],
        solution: [
          "The order and grouping of the factors do not change the product, so put the negative factors first and pair them off from the left.",
          "Each pair is a negative times a negative, which is positive, and the other factors are positive already.",
          "If the number of negative factors is even, none is left over, so the product is a product of positive numbers, which is positive. With no negative factors at all this holds too.",
          "If it is odd, one negative factor is left over, so the product is a positive number times a negative one, which is negative.",
          "So the product is positive for an even number of negative factors and negative for an odd number.",
        ].join("\n"),
        anchors: [
          {
            label: "complete",
            answer: [
              "Reorder so the negative factors come first; the order does not change a product.",
              "Pair them off: each pair multiplies to a positive.",
              "Even number: everything pairs off, so we multiply positives and get a positive (also when there are none).",
              "Odd number: one negative is left, and a positive times a negative is negative.",
            ].join("\n"),
            scores: { strategy: 2, justified: 2, cases: 2, conclusion: 2 },
            failsAt: null,
          },
          {
            label: "even case only",
            answer: [
              "Pair the negative factors off; each pair makes a positive.",
              "When the number of negatives is even they all pair off, so the product is positive.",
              "So the sign rule holds for every product.",
            ].join("\n"),
            scores: { strategy: 2, justified: 2, cases: 0, conclusion: 1 },
            failsAt: 3,
            failure: "missing-case",
          },
          {
            label: "examples only",
            answer:
              "$(-1)(-2)(-3) = -6$ has three negatives and is negative; $(-1)(-2) = 2$ has two and is positive.\nSo odd means negative and even means positive.",
            scores: { strategy: 0, justified: 0, cases: 0, conclusion: 1 },
            failsAt: 2,
            failure: "quantifier-slip",
          },
        ],
        hints: [
          "The order of the factors does not change the product. Where could you put the negative ones?",
          "What does a pair of negative factors multiply to?",
          "After pairing, is a negative factor left over? It depends on whether their number is even or odd.",
        ],
      },
    ),
  }),
];
