import "server-only";
import { proof } from "@/content/make";
import { written } from "@/engine/learn/items";

/** The questions written for Linear equations, each served as written. */
export const questions = [
  // Solving linear equations.
  written({
    id: "eq-two-step",
    concept: "alg.linear-equations",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 40,
    slot: "eq-undo",
    prompt: "Solve $5x - 8 = 27$. What is $x$?",
    question: { kind: "number" },
    key: { kind: "number", value: 7 },
    wrong: ["3.8", "5.4", "35"],
    explanation: "Add 8 to both sides: 5x = 35. Divide both sides by 5: x = 7. Check: 5 × 7 − 8 = 27.",
    hints: ["Undo the last thing done to x first: the − 8.", "Then divide both sides by 5."],
    check: "(27 + 8)/5",
  }),
  written({
    id: "eq-both",
    concept: "alg.linear-equations",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "eq-both",
    prompt: "Solve $6x + 5 = 2x + 33$. What is $x$?",
    question: { kind: "number" },
    key: { kind: "number", value: 7 },
    wrong: ["4.75", "9.5", "28"],
    explanation:
      "Take 2x from both sides: 4x + 5 = 33. Take 5 from both sides: 4x = 28. So x = 7. Check: 47 on both sides.",
    hints: ["Take 2x from both sides, so x is on one side only.", "Then undo the + 5 and the × 4."],
    check: "(33 - 5)/(6 - 2)",
  }),
  written({
    id: "eq-brackets",
    concept: "alg.linear-equations",
    mode: "fluency",
    difficulty: 0.5,
    seconds: 55,
    slot: "eq-brackets",
    prompt: "Solve $4(x - 3) = 2(x + 5)$. What is $x$?",
    question: { kind: "number" },
    key: { kind: "number", value: 11 },
    wrong: ["4", "8.5", "-11"],
    explanation: "Expand: 4x − 12 = 2x + 10. Take 2x from both sides: 2x − 12 = 10. Add 12: 2x = 22, so x = 11.",
    hints: ["Expand both brackets first.", "Multiply every term inside each bracket."],
    check: "(10 + 12)/(4 - 2)",
  }),
  written({
    id: "eq-negative",
    concept: "alg.linear-equations",
    mode: "fluency",
    difficulty: 0.5,
    seconds: 45,
    slot: "eq-fractions",
    prompt: "Solve $5 - 2x = 12$. What is $x$?",
    question: { kind: "number" },
    key: { kind: "number", value: -3.5 },
    wrong: ["3.5", "-8.5", "8.5"],
    explanation:
      "Take 5 from both sides: −2x = 7. Divide both sides by −2: x = −3.5. Check: 5 − 2 × (−3.5) = 5 + 7 = 12.",
    hints: ["Take 5 from both sides first.", "Divide by −2, sign and all."],
    check: "(5 - 12)/2",
  }),
  written({
    id: "eq-fractions",
    concept: "alg.linear-equations",
    mode: "reasoning",
    seconds: 75,
    difficulty: 0.5,
    slot: "eq-fractions",
    prompt: "Solve $\\frac{x}{2} + \\frac{x}{5} = 14$. What is $x$?",
    question: { kind: "number" },
    key: { kind: "number", value: 20 },
    explanation:
      "Multiply both sides by 10, the lowest common multiple of 2 and 5: 5x + 2x = 140, so 7x = 140 and x = 20. Check: 10 + 4 = 14.",
    hints: [
      "Multiply both sides by a number that 2 and 5 both divide.",
      "Every term gets multiplied, the 14 included.",
    ],
    check: "14*10/7",
  }),
  written({
    id: "eq-decimal",
    concept: "alg.linear-equations",
    mode: "reasoning",
    seconds: 75,
    difficulty: 0.5,
    slot: "eq-both",
    prompt: "Solve $0.2x + 1.5 = 0.7x - 2$. What is $x$?",
    question: { kind: "number" },
    key: { kind: "number", value: 7 },
    explanation:
      "Take 0.2x from both sides: 1.5 = 0.5x − 2. Add 2: 3.5 = 0.5x. Divide by 0.5: x = 7. Multiplying by 10 first, to get 2x + 15 = 7x − 20, avoids the decimals.",
    hints: ["Get the x terms on the side with more x.", "Multiplying both sides by 10 clears the decimals."],
    check: "(1.5 + 2)/(0.7 - 0.2)",
  }),
  written({
    id: "eq-fraction-answer",
    concept: "alg.linear-equations",
    mode: "reasoning",
    seconds: 105,
    difficulty: 0.5,
    slot: "eq-fractions",
    prompt: "Solve $3(2x + 1) = 2(x + 4)$. Give $x$ as a fraction or a decimal.",
    question: { kind: "expression" },
    key: { kind: "expression", expected: "\\frac{5}{4}", form: "number" },
    explanation: "Expand: 6x + 3 = 2x + 8. Take 2x and 3 from both sides: 4x = 5. So x = 5/4, which is 1.25.",
    hints: ["Expand both brackets.", "The answer need not be a whole number."],
    check: "5/4",
  }),
  written({
    id: "eq-none",
    concept: "alg.linear-equations",
    mode: "reasoning",
    seconds: 75,
    difficulty: 0.5,
    slot: "eq-special",
    prompt: "How many solutions does $4(x + 2) = 4x + 5$ have?",
    question: { kind: "number" },
    key: { kind: "number", value: 0 },
    explanation:
      "Expanding gives 4x + 8 = 4x + 5, and taking 4x from both sides leaves 8 = 5. That is false whatever x is, so no number is a solution.",
    hints: ["Expand, then take 4x from both sides.", "Is what is left ever true?"],
  }),
  written({
    id: "eq-while",
    concept: "alg.linear-equations",
    mode: "reasoning",
    seconds: 90,
    difficulty: 0,
    slot: "eq-python",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `x = 0
while 3 * x + 7 != 22:
    x = x + 1
print(x)
`,
    },
    key: { kind: "output", expected: "5" },
    explanation:
      "The loop adds 1 to x for as long as 3x + 7 is not 22. It first equals 22 when x = 5, which is the solution of 3x + 7 = 22, so the loop stops and 5 is printed.",
    hints: ["Which equation is the loop trying to make true?", "Solve 3x + 7 = 22."],
  }),
  written({
    id: "eq-proof",
    concept: "alg.linear-equations",
    mode: "reasoning",
    difficulty: 1,
    slot: "eq-special",
    ...proof(
      "Let $a$, $b$, $c$ and $d$ be numbers with $a \\neq c$. Prove that the equation $ax + b = cx + d$ has exactly one solution, and find it.",
      {
        rubric: [
          {
            criterion: "justified",
            guide:
              "Does the same to both sides to reach $(a - c)x = d - b$, collecting the $x$ terms with the distributive law, and divides by $a - c$, saying why that is allowed: $a \\neq c$ makes $a - c$ non-zero.",
            concepts: ["alg.like-terms", "alg.factorise"],
          },
          {
            criterion: "cases",
            guide:
              "Shows both halves of exactly one: every solution must equal $\\frac{d - b}{a - c}$, and this value is a solution, either by substituting it or by noting that every step can be reversed.",
          },
          {
            criterion: "conclusion",
            guide: "States the solution, $x = \\frac{d - b}{a - c}$, and that it is the only one.",
          },
        ],
        solution: [
          "Suppose $x$ is a solution, so $ax + b = cx + d$.",
          "Taking $cx$ and $b$ from both sides gives $ax - cx = d - b$, that is $(a - c)x = d - b$.",
          "Since $a \\neq c$, the number $a - c$ is not 0, so we may divide both sides by it: $x = \\frac{d - b}{a - c}$.",
          "So any solution must be this number. Conversely, each step can be undone, since adding and dividing by a non-zero number can be reversed, so this number does solve the equation.",
          "So the equation has exactly one solution, $x = \\frac{d - b}{a - c}$.",
        ].join("\n"),
        anchors: [
          {
            label: "complete",
            answer: [
              "Take $cx$ and $b$ from both sides: $(a - c)x = d - b$.",
              "As $a \\neq c$, $a - c \\neq 0$, so $x = \\frac{d - b}{a - c}$, and every solution is this number.",
              "Each step can be reversed, so it is a solution. So there is exactly one.",
            ].join("\n"),
            scores: { justified: 2, cases: 2, conclusion: 2 },
            failsAt: null,
          },
          {
            label: "divides without saying why it may",
            answer: [
              "$ax - cx = d - b$, so $(a - c)x = d - b$.",
              "So $x = \\frac{d - b}{a - c}$, the only solution.",
            ].join("\n"),
            scores: { justified: 1, cases: 1, conclusion: 2 },
            failsAt: 2,
            failure: "unjustified-step",
          },
          {
            label: "one example",
            answer:
              "Take $2x + 1 = x + 4$. Then $x = 3$, and that is the only answer.\nSo the equation has exactly one solution.",
            scores: { justified: 0, cases: 0, conclusion: 0 },
            failsAt: 2,
            failure: "quantifier-slip",
          },
        ],
        hints: [
          "Gather the x terms on one side and the rest on the other.",
          "Why is it allowed to divide by a − c?",
          "Exactly one means two things: there is a solution, and there is no other.",
        ],
      },
    ),
  }),

  // Forming equations.
  written({
    id: "fe-consecutive",
    concept: "alg.forming-equations",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 50,
    slot: "fe-numbers",
    prompt: "Three consecutive whole numbers add up to 81. What is the largest of them?",
    question: { kind: "number" },
    key: { kind: "number", value: 28 },
    wrong: ["27", "26", "29"],
    explanation:
      "Let the smallest be n. Then n + (n + 1) + (n + 2) = 81, so 3n + 3 = 81 and n = 26. The numbers are 26, 27 and 28, and the largest is 28.",
    hints: ["Call the smallest n and write the other two in terms of it.", "The question asks for the largest."],
    check: "(81 - 3)//3 + 2",
  }),
  written({
    id: "fe-ages",
    concept: "alg.forming-equations",
    mode: "fluency",
    difficulty: 0.5,
    seconds: 60,
    slot: "fe-numbers",
    prompt:
      "Ravi is three times as old as Meera. In 10 years he will be twice as old as she will be. How old is Meera now?",
    question: { kind: "number" },
    key: { kind: "number", value: 10 },
    wrong: ["5", "20", "30"],
    explanation:
      "Let Meera be m years old, so Ravi is 3m. In 10 years they will be m + 10 and 3m + 10, and 3m + 10 = 2(m + 10). So 3m + 10 = 2m + 20, and m = 10.",
    hints: [
      "Write both ages now, then both ages in 10 years.",
      "Twice as old means Ravi's age equals 2 times Meera's, both in 10 years.",
    ],
    check: "(20 - 10)//(3 - 2)",
  }),
  written({
    id: "fe-rectangle",
    concept: "alg.forming-equations",
    mode: "fluency",
    difficulty: 0,
    seconds: 50,
    slot: "fe-shapes",
    prompt: "A rectangle is 4 cm longer than it is wide, and its perimeter is 36 cm. How wide is it, in centimetres?",
    question: { kind: "number" },
    key: { kind: "number", value: 7 },
    wrong: ["8", "16", "11"],
    explanation:
      "Let the width be w cm, so the length is w + 4. The perimeter is 2w + 2(w + 4) = 4w + 8 = 36, so 4w = 28 and w = 7. The length is 11.",
    hints: ["Write the length in terms of the width.", "The perimeter goes round all four sides."],
    check: "(36 - 8)//4",
  }),
  written({
    id: "fe-think",
    concept: "alg.forming-equations",
    mode: "fluency",
    difficulty: 0,
    seconds: 50,
    slot: "fe-numbers",
    prompt:
      "I think of a number. Doubling it and adding 9 gives the same answer as multiplying it by 5 and taking away 6. What is my number?",
    question: { kind: "number" },
    key: { kind: "number", value: 5 },
    wrong: ["1", "-5", "15"],
    explanation:
      "Let the number be n. Then 2n + 9 = 5n − 6. Take 2n from both sides: 9 = 3n − 6. Add 6: 15 = 3n, so n = 5. Check: 19 both ways.",
    hints: ["Write each half of the sentence as an expression in n.", "Then set them equal and solve."],
    check: "(9 + 6)//(5 - 2)",
  }),
  written({
    id: "fe-sharing",
    concept: "alg.forming-equations",
    mode: "reasoning",
    seconds: 75,
    difficulty: 0.5,
    slot: "fe-numbers",
    prompt:
      "₹900 is shared between Asha, Ben and Chitra. Asha gets twice as much as Ben, and Chitra gets ₹100 more than Ben. How many rupees does Asha get?",
    question: { kind: "number" },
    key: { kind: "number", value: 400 },
    explanation:
      "Let Ben get b rupees. Asha gets 2b and Chitra b + 100, so b + 2b + b + 100 = 900, giving 4b = 800 and b = 200. Asha gets 2 × 200 = 400.",
    hints: ["Let the amount Ben gets be b.", "The question asks about Asha, not Ben."],
    check: "2*(900 - 100)//4",
  }),
  written({
    id: "fe-rise",
    concept: "alg.forming-equations",
    mode: "reasoning",
    seconds: 75,
    difficulty: 0.5,
    slot: "fe-shapes",
    prompt: "After a 20% rise, a bus fare is ₹54. What was it before the rise, in rupees?",
    question: { kind: "number" },
    key: { kind: "number", value: 45 },
    explanation:
      "Let the old fare be f rupees. A 20% rise multiplies by 1.2, so 1.2f = 54 and f = 54 ÷ 1.2 = 45. Taking 20% off 54 gives 43.20, which is wrong, because the 20% was of the old fare.",
    hints: ["Write the new fare as a multiple of the old one.", "Divide, do not take 20% away."],
    check: "54/1.2",
  }),
  written({
    id: "fe-marks",
    concept: "alg.forming-equations",
    mode: "reasoning",
    seconds: 75,
    difficulty: 0.5,
    slot: "fe-numbers",
    prompt:
      "A test has 20 questions. Each right answer scores 4 marks and each wrong one loses 1 mark. Priya answered every question and scored 55. How many did she get right?",
    question: { kind: "number" },
    key: { kind: "number", value: 15 },
    explanation:
      "Let r be the number right, so 20 − r were wrong. Her score is 4r − (20 − r) = 5r − 20 = 55, so 5r = 75 and r = 15. Check: 60 − 5 = 55.",
    hints: ["If r are right, how many are wrong?", "Wrong answers take marks away."],
    check: "(55 + 20)//5",
  }),
  written({
    id: "fe-rope",
    concept: "alg.forming-equations",
    mode: "reasoning",
    seconds: 75,
    difficulty: 0,
    slot: "fe-shapes",
    prompt:
      "A 30 m rope is cut into three pieces. The second piece is twice as long as the first, and the third is 6 m longer than the first. How long is the first piece, in metres?",
    question: { kind: "number" },
    key: { kind: "number", value: 6 },
    explanation:
      "Let the first piece be x m. The others are 2x and x + 6, so x + 2x + x + 6 = 30, giving 4x = 24 and x = 6. The pieces are 6, 12 and 12 m.",
    hints: ["Write all three pieces in terms of the first.", "They add up to the whole rope."],
    check: "(30 - 6)//4",
  }),
  written({
    id: "fe-python",
    concept: "alg.forming-equations",
    mode: "reasoning",
    seconds: 90,
    difficulty: 0,
    slot: "fe-python",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `for n in range(1, 50):
    if n + (n + 1) + (n + 2) == 81:
        print(n)
`,
    },
    key: { kind: "output", expected: "26" },
    explanation:
      "The loop tries every n from 1 to 49 and prints the ones where three consecutive numbers from n add up to 81. Only n = 26 works, since 3n + 3 = 81 gives n = 26.",
    hints: ["Which equation does the if test?", "Solve 3n + 3 = 81."],
  }),
  written({
    id: "fe-proof",
    concept: "alg.forming-equations",
    mode: "reasoning",
    difficulty: 1,
    slot: "fe-numbers",
    ...proof("Prove that no three consecutive whole numbers add up to 100.", {
      rubric: [
        {
          criterion: "strategy",
          guide:
            "Names the numbers with one letter for a general whole number, such as $n$, $n + 1$ and $n + 2$, and forms the equation $3n + 3 = 100$ that such numbers would have to satisfy.",
          concepts: ["alg.expressions"],
        },
        {
          criterion: "justified",
          guide:
            "Solves the equation correctly, to $n = \\frac{97}{3}$, or shows another way that $3n + 3$, a multiple of 3, cannot be 100.",
          concepts: ["alg.linear-equations"],
        },
        {
          criterion: "conclusion",
          guide:
            "Concludes that, as $\\frac{97}{3}$ is not a whole number, or as 100 is not a multiple of 3, no whole number $n$ works, so no three consecutive whole numbers add to 100.",
        },
      ],
      solution: [
        "Suppose three consecutive whole numbers $n$, $n + 1$ and $n + 2$ add up to 100.",
        "Then $3n + 3 = 100$, so $3n = 97$ and $n = \\frac{97}{3}$.",
        "But $\\frac{97}{3}$ is not a whole number, since 97 is not a multiple of 3.",
        "So there is no such whole number $n$, and no three consecutive whole numbers add up to 100.",
      ].join("\n"),
      alternatives: ["The sum is $3n + 3 = 3(n + 1)$, a multiple of 3, and 100 is not a multiple of 3."],
      anchors: [
        {
          label: "complete",
          answer: [
            "Let them be $n$, $n + 1$, $n + 2$. Then $3n + 3 = 100$.",
            "So $n = \\frac{97}{3}$, which is not a whole number.",
            "So no three consecutive whole numbers add to 100.",
          ].join("\n"),
          scores: { strategy: 2, justified: 2, conclusion: 2 },
          failsAt: null,
        },
        {
          label: "via multiples of 3",
          answer: [
            "The sum of $n$, $n + 1$, $n + 2$ is $3(n + 1)$, a multiple of 3.",
            "100 is not a multiple of 3, so the sum is never 100.",
          ].join("\n"),
          scores: { strategy: 2, justified: 2, conclusion: 2 },
          failsAt: null,
        },
        {
          label: "a search",
          answer: "32 + 33 + 34 = 99 and 33 + 34 + 35 = 102.\nThe sums jump past 100, so it cannot be done.",
          scores: { strategy: 0, justified: 1, conclusion: 1 },
          failsAt: 2,
          failure: "unjustified-step",
        },
        {
          label: "solved, wrong conclusion",
          answer: [
            "Let them be $n$, $n + 1$, $n + 2$, so $3n + 3 = 100$.",
            "Then $n = 32.3$ recurring.",
            "So the numbers are about 32, 33 and 34.",
          ].join("\n"),
          scores: { strategy: 2, justified: 2, conclusion: 0 },
          failsAt: 3,
          failure: "non-sequitur",
        },
      ],
      hints: [
        "Call the smallest of the three n.",
        "What equation would n have to satisfy?",
        "Is its solution a whole number?",
      ],
    }),
  }),
];
