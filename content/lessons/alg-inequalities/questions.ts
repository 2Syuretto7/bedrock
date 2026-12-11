import "server-only";
import { intervalCheck, pickIntervalCheck } from "@/content/intervals";
import { proof } from "@/content/make";
import { written } from "@/engine/learn/items";

/** The questions written for Inequalities, each served as written. */
export const questions = [
  // Solving an inequality.
  written({
    id: "in-largest",
    concept: "alg.inequalities",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 45,
    slot: "in-solve",
    prompt: "What is the largest integer $x$ for which $4x + 3 < 27$?",
    question: { kind: "number" },
    key: { kind: "number", value: 5 },
    wrong: ["6", "7", "24"],
    explanation:
      "Take 3 from both sides: 4x < 24. Divide by 4: x < 6. The inequality is strict, so 6 itself does not work, and the largest integer is 5.",
    hints: ["Solve it as if it were an equation, keeping the sign.", "Is 6 allowed when x must be less than 6?"],
    check: "max(x for x in range(-100, 100) if 4*x + 3 < 27)",
  }),

  written({
    id: "in-smallest",
    concept: "alg.inequalities",
    mode: "fluency",
    difficulty: 0.5,
    seconds: 50,
    slot: "in-flip",
    prompt: "What is the smallest integer $x$ for which $7 - 2x < 1$?",
    question: { kind: "number" },
    key: { kind: "number", value: 4 },
    wrong: ["3", "-3", "2"],
    explanation:
      "Take 7 from both sides: −2x < −6. Divide by −2 and turn the sign round: x > 3. The smallest integer greater than 3 is 4.",
    hints: ["Dividing by a negative number turns the sign round.", "Is 3 itself allowed?"],
    check: "min(x for x in range(-100, 100) if 7 - 2*x < 1)",
  }),

  written({
    id: "in-flip",
    concept: "alg.inequalities",
    mode: "fluency",
    difficulty: 0,
    seconds: 40,
    slot: "in-flip",
    prompt: "Solving $-4x \\geq 12$ gives $x \\leq k$. What is $k$?",
    question: { kind: "number" },
    key: { kind: "number", value: -3 },
    wrong: ["3", "-48", "-8"],
    explanation: "Divide both sides by −4 and turn the sign round: x ≤ 12 ÷ (−4) = −3.",
    hints: ["Divide both sides by −4.", "12 divided by −4 is negative."],
    check: "12 / -4",
  }),

  written({
    id: "in-count",
    concept: "alg.inequalities",
    mode: "fluency",
    difficulty: 0.5,
    seconds: 55,
    slot: "in-double",
    prompt: "How many integers $x$ satisfy $-5 \\leq 3x + 1 < 13$?",
    question: { kind: "number" },
    key: { kind: "number", value: 6 },
    wrong: ["5", "7", "4"],
    explanation:
      "Take 1 from all three parts: −6 ≤ 3x < 12. Divide by 3: −2 ≤ x < 4. The integers are −2, −1, 0, 1, 2 and 3: six of them, since −2 is let in and 4 is left out.",
    hints: ["Do the same to all three parts.", "Which end is included, and which is not?"],
    check: "len([x for x in range(-100, 100) if -5 <= 3*x + 1 < 13])",
  }),

  written({
    id: "in-python",
    concept: "alg.inequalities",
    mode: "reasoning",
    seconds: 105,
    difficulty: 0,
    slot: "in-python",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `count = 0
for x in range(-10, 11):
    if 3 * x - 4 > 5:
        count = count + 1
print(count)
`,
    },
    key: { kind: "output", expected: "7" },
    explanation:
      "3x − 4 > 5 means 3x > 9, so x > 3. In range(-10, 11), which stops at 10, the values that pass are 4 to 10: seven of them.",
    hints: ["Solve the inequality first.", "What is the last value range(-10, 11) gives?"],
  }),

  written({
    id: "in-break",
    concept: "alg.inequalities",
    mode: "reasoning",
    seconds: 90,
    difficulty: 0,
    slot: "in-python",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `for x in range(20):
    if 5 * x - 7 > 30:
        print(x)
        break
`,
    },
    key: { kind: "output", expected: "8" },
    explanation:
      "5x − 7 > 30 means 5x > 37, so x > 7.4. Counting up from 0, the first whole number above 7.4 is 8, and break stops the loop after printing it.",
    hints: ["Solve 5x − 7 > 30.", "The loop prints the first x that passes, then stops."],
  }),

  written({
    id: "in-budget",
    concept: "alg.inequalities",
    mode: "reasoning",
    seconds: 75,
    difficulty: 0,
    slot: "in-solve",
    prompt:
      "A phone plan costs ₹199 a month plus ₹2 for each GB of data used. With ₹300 to spend in a month, what is the largest whole number of GB you can use?",
    question: { kind: "number" },
    key: { kind: "number", value: 50 },
    explanation:
      "With g GB the cost is 199 + 2g, and it must be at most 300: 199 + 2g ≤ 300. So 2g ≤ 101 and g ≤ 50.5. The largest whole number is 50.",
    hints: ["Write the cost of g GB, and say it is at most 300.", "Solve, then round the right way."],
    check: "(300 - 199)//2",
  }),

  written({
    id: "in-half",
    concept: "alg.inequalities",
    mode: "reasoning",
    seconds: 75,
    difficulty: 0.5,
    slot: "in-flip",
    prompt: "Solve $4 - \\frac{x}{2} \\geq 1$. What is the largest value $x$ can take?",
    question: { kind: "number" },
    key: { kind: "number", value: 6 },
    explanation:
      "Take 4 from both sides: −x ÷ 2 ≥ −3. Multiply by −2 and turn the sign round: x ≤ 6. The sign is ≤, so 6 itself is allowed.",
    hints: ["Multiplying by a negative number turns the sign round.", "Is the largest value included?"],
    check: "(4 - 1)*2",
  }),

  written({
    id: "in-double-flip",
    concept: "alg.inequalities",
    mode: "reasoning",
    seconds: 75,
    difficulty: 1,
    slot: "in-double",
    prompt: "What is the smallest integer $x$ for which $5 \\leq 3 - 2x < 11$?",
    question: { kind: "number" },
    key: { kind: "number", value: -3 },
    explanation:
      "Take 3 from all three parts: 2 ≤ −2x < 8. Divide by −2, turning both signs round: −1 ≥ x > −4, that is −4 < x ≤ −1. The integers are −3, −2 and −1, and the smallest is −3.",
    hints: ["Do the same to all three parts.", "Dividing by −2 turns both signs round."],
    check: "min(x for x in range(-100, 100) if 5 <= 3 - 2*x < 11)",
  }),

  written({
    id: "in-proof",
    concept: "alg.inequalities",
    mode: "reasoning",
    difficulty: 1,
    slot: "in-flip",
    ...proof("Prove that if $0 < a < b$, then $\\frac{1}{b} < \\frac{1}{a}$.", {
      rubric: [
        {
          criterion: "strategy",
          guide:
            "Multiplies or divides both sides of $a < b$ by a suitable number, such as $\\frac{1}{ab}$, or another route that works, such as showing $\\frac{1}{a} - \\frac{1}{b} > 0$.",
        },
        {
          criterion: "justified",
          guide:
            "Says why the inequality keeps its direction: $ab > 0$ because $a$ and $b$ are both positive, so $\\frac{1}{ab} > 0$. Leaving the sign unexamined loses this mark.",
          concepts: ["alg.inequalities", "num.negative-multiplication"],
        },
        {
          criterion: "conclusion",
          guide: "Simplifies $\\frac{a}{ab} < \\frac{b}{ab}$ to $\\frac{1}{b} < \\frac{1}{a}$, which is the claim.",
          concepts: ["num.fractions"],
        },
      ],
      solution: [
        "Since $a > 0$ and $b > 0$, their product $ab$ is positive, and so is $\\frac{1}{ab}$.",
        "Multiplying both sides of $a < b$ by the positive number $\\frac{1}{ab}$ keeps the inequality the same way round: $\\frac{a}{ab} < \\frac{b}{ab}$.",
        "Simplifying each side, $\\frac{1}{b} < \\frac{1}{a}$.",
      ].join("\n"),
      alternatives: [
        "Show $\\frac{1}{a} - \\frac{1}{b} = \\frac{b - a}{ab}$, which is positive as $b - a > 0$ and $ab > 0$.",
      ],
      anchors: [
        {
          label: "complete",
          answer: [
            "$a$ and $b$ are positive, so $ab > 0$.",
            "Divide both sides of $a < b$ by $ab$, which keeps the sign: $\\frac{1}{b} < \\frac{1}{a}$.",
          ].join("\n"),
          scores: { strategy: 2, justified: 2, conclusion: 2 },
          failsAt: null,
        },
        {
          label: "the sign never examined",
          answer: ["Divide both sides of $a < b$ by $ab$.", "That gives $\\frac{1}{b} < \\frac{1}{a}$."].join("\n"),
          scores: { strategy: 2, justified: 0, conclusion: 1 },
          failsAt: 1,
          failure: "unjustified-step",
        },
        {
          label: "one example",
          answer:
            "Take $a = 2$ and $b = 4$. Then $\\frac{1}{4} < \\frac{1}{2}$.\nSo the reciprocal of the bigger number is smaller.",
          scores: { strategy: 0, justified: 0, conclusion: 0 },
          failsAt: 2,
          failure: "quantifier-slip",
        },
      ],
      hints: [
        "What could you multiply both sides of a < b by, to turn a into 1/b?",
        "Is that number positive or negative, and why does it matter?",
        "Simplify both sides.",
      ],
    }),
  }),

  // Interval notation.
  written({
    id: "iv-from",
    concept: "alg.interval-notation",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 30,
    slot: "iv-write",
    prompt: "Which interval is every $x$ with $-3 \\leq x < 5$?",
    question: { kind: "word" },
    key: { kind: "word", expected: "$[-3,5)$" },
    wrong: ["$(-3,5]$", "$[-3,5]$", "$(-3,5)$"],
    explanation:
      "−3 is allowed, as the sign is ≤, so its bracket is square. 5 is not, as the sign is <, so its bracket is round.",
    hints: ["A square bracket means the end is in, a round one that it is out."],
    check: intervalCheck("-3 <= x < 5"),
  }),
  written({
    id: "iv-read",
    concept: "alg.interval-notation",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 30,
    slot: "iv-write",
    prompt: "Which inequality says that $x$ is in the interval $(-\\infty, 2]$?",
    question: { kind: "word" },
    key: { kind: "word", expected: "$x \\leq 2$" },
    wrong: ["$x < 2$", "$x \\geq 2$", "$x > 2$"],
    explanation:
      "The interval runs from no end on the left up to 2, and its square bracket says 2 is in. So it is every x up to and including 2: x ≤ 2.",
    hints: ["Which way does the interval run from 2?", "Is 2 itself in it?"],
    check: pickIntervalCheck("$(-\\infty,2]$", [
      ["$x \\leq 2$", "x <= 2"],
      ["$x < 2$", "x < 2"],
      ["$x \\geq 2$", "x >= 2"],
      ["$x > 2$", "x > 2"],
    ]),
  }),
  written({
    id: "iv-or",
    concept: "alg.interval-notation",
    mode: "fluency",
    difficulty: 0.5,
    seconds: 45,
    slot: "iv-combine",
    prompt: "Which set holds every $x$ with $x < -2$ or $x \\geq 1$?",
    question: { kind: "word" },
    key: { kind: "word", expected: "$(-\\infty,-2)\\cup[1,\\infty)$" },
    wrong: ["$[-2,1)$", "$(-\\infty,-2]\\cup(1,\\infty)$", "$(-2,1]$"],
    explanation:
      "Or keeps the numbers that pass either condition: everything below −2, with −2 left out, and everything from 1 up, with 1 in. The two pieces are joined by ∪. The numbers from −2 up to 1 are the ones left out.",
    hints: ["Or keeps every number that passes at least one condition.", "Check each end: is it in or out?"],
    check: intervalCheck("x < -2 or x >= 1"),
  }),
  written({
    id: "iv-count",
    concept: "alg.interval-notation",
    mode: "fluency",
    difficulty: 0,
    seconds: 35,
    slot: "iv-write",
    prompt: "How many integers are in the interval $[-4, 3)$?",
    question: { kind: "number" },
    key: { kind: "number", value: 7 },
    wrong: ["8", "6", "5"],
    explanation:
      "The square bracket lets −4 in and the round one leaves 3 out, so the integers are −4, −3, −2, −1, 0, 1 and 2: seven of them.",
    hints: ["Which end is in, and which is out?", "Count from −4 up to the last integer before 3."],
    check: "len([x for x in range(-50, 50) if -4 <= x < 3])",
  }),
  written({
    id: "iv-end",
    concept: "alg.interval-notation",
    mode: "reasoning",
    difficulty: 0,
    seconds: 60,
    slot: "iv-write",
    prompt: "The solutions of $7 - 2x \\geq 1$ are the interval $(-\\infty, k]$. What is $k$?",
    question: { kind: "number" },
    key: { kind: "number", value: 3 },
    explanation:
      "Take 7 from both sides: −2x ≥ −6. Divide by −2 and turn the sign round: x ≤ 3. That is every number up to and including 3, the interval from −∞ to 3 with a square bracket.",
    hints: ["Solve the inequality first.", "Dividing by a negative number turns the sign round."],
    check: "(7 - 1)/2",
  }),
  written({
    id: "iv-overlap",
    concept: "alg.interval-notation",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 60,
    slot: "iv-combine",
    prompt: "The numbers in both $[-3, 5)$ and $(1, 9]$ make one interval. How long is it?",
    question: { kind: "number" },
    key: { kind: "number", value: 4 },
    explanation:
      "To be in both, x must be at least −3 and more than 1, so more than 1; and less than 5 and at most 9, so less than 5. The overlap is (1, 5), which is 4 long.",
    hints: ["Draw both on one number line.", "Which left end and which right end does the overlap have?"],
    check: "min(5, 9) - max(-3, 1)",
  }),
  written({
    id: "iv-both",
    concept: "alg.interval-notation",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 75,
    slot: "iv-combine",
    prompt: "How many integers $x$ satisfy both $3x - 1 > 5$ and $x + 4 \\leq 12$?",
    question: { kind: "number" },
    key: { kind: "number", value: 6 },
    explanation:
      "3x − 1 > 5 gives x > 2, and x + 4 ≤ 12 gives x ≤ 8. Both hold on (2, 8], whose integers are 3, 4, 5, 6, 7 and 8: six of them.",
    hints: ["Solve each inequality on its own.", "And keeps only the overlap. Which ends are in?"],
    check: "len([x for x in range(-100, 100) if 3*x - 1 > 5 and x + 4 <= 12])",
  }),
  written({
    id: "iv-python",
    concept: "alg.interval-notation",
    mode: "reasoning",
    difficulty: 0,
    seconds: 90,
    slot: "iv-combine",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `count = 0
for x in range(-10, 11):
    if x > -3 and x <= 4:
        count = count + 1
print(count)
`,
    },
    key: { kind: "output", expected: "7" },
    explanation:
      "The condition is the interval (−3, 4]: −3 is left out and 4 is let in. The whole numbers in it are −2 to 4, seven of them, and all are in range(-10, 11).",
    hints: ["Write the condition as an interval.", "Which ends does it include?"],
  }),
  written({
    id: "iv-proof",
    concept: "alg.interval-notation",
    mode: "reasoning",
    difficulty: 1,
    slot: "iv-combine",
    ...proof(
      "Prove that if $x$ is in the interval $[1, 3]$, then $2x + 1$ is in $[3, 7]$; and that every number $y$ in $[3, 7]$ is $2x + 1$ for some $x$ in $[1, 3]$.",
      {
        rubric: [
          {
            criterion: "definitions",
            guide:
              "Reads the intervals as inequalities: $x$ in $[1, 3]$ means $1 \\leq x \\leq 3$, and $y$ in $[3, 7]$ means $3 \\leq y \\leq 7$, with both ends in.",
            concepts: ["alg.interval-notation"],
          },
          {
            criterion: "justified",
            guide:
              "Each move keeps the direction and says why: multiplying all three parts by 2, a positive number, and adding 1 to all three. For the second claim, takes $x = \\frac{y - 1}{2}$, checks $2x + 1 = y$, and shows $1 \\leq x \\leq 3$ by taking 1 and halving.",
            concepts: ["alg.inequalities", "alg.rearrange"],
          },
          {
            criterion: "cases",
            guide:
              "Proves both claims: that every $2x + 1$ lands in $[3, 7]$, and that every $y$ in $[3, 7]$ is reached. Only one of the two scores 0.",
          },
          {
            criterion: "conclusion",
            guide: "States both results.",
          },
        ],
        solution: [
          "Let $x$ be in $[1, 3]$, so $1 \\leq x \\leq 3$.",
          "Multiplying all three parts by 2, which is positive, keeps the order: $2 \\leq 2x \\leq 6$. Adding 1 to all three keeps it too: $3 \\leq 2x + 1 \\leq 7$. So $2x + 1$ is in $[3, 7]$.",
          "Now let $y$ be in $[3, 7]$, so $3 \\leq y \\leq 7$, and put $x = \\frac{y - 1}{2}$. Then $2x + 1 = (y - 1) + 1 = y$.",
          "Taking 1 from all three parts, $2 \\leq y - 1 \\leq 6$, and halving, which keeps the order, $1 \\leq x \\leq 3$. So $x$ is in $[1, 3]$.",
          "So $2x + 1$ takes $[1, 3]$ into $[3, 7]$, and every number of $[3, 7]$ is reached.",
        ].join("\n"),
        anchors: [
          {
            label: "complete",
            answer: [
              "If $1 \\leq x \\leq 3$, doubling (by a positive number) gives $2 \\leq 2x \\leq 6$, and adding 1 gives $3 \\leq 2x + 1 \\leq 7$.",
              "If $3 \\leq y \\leq 7$, let $x = \\frac{y - 1}{2}$, so $2x + 1 = y$.",
              "Then $2 \\leq y - 1 \\leq 6$, and halving keeps the order: $1 \\leq x \\leq 3$.",
              "So both claims hold.",
            ].join("\n"),
            scores: { definitions: 2, justified: 2, cases: 2, conclusion: 2 },
            failsAt: null,
          },
          {
            label: "one direction only",
            answer: [
              "$1 \\leq x \\leq 3$, so $2 \\leq 2x \\leq 6$, and $3 \\leq 2x + 1 \\leq 7$.",
              "So $2x + 1$ is in $[3, 7]$, which proves it.",
            ].join("\n"),
            scores: { definitions: 2, justified: 2, cases: 0, conclusion: 1 },
            failsAt: 2,
            failure: "missing-case",
          },
          {
            label: "the ends only",
            answer: [
              "At $x = 1$, $2x + 1 = 3$, and at $x = 3$, $2x + 1 = 7$.",
              "So every $x$ in $[1, 3]$ goes into $[3, 7]$, and every $y$ in $[3, 7]$ comes from one.",
            ].join("\n"),
            scores: { definitions: 1, justified: 0, cases: 0, conclusion: 1 },
            failsAt: 2,
            failure: "quantifier-slip",
          },
          {
            label: "reads the brackets as open",
            answer: [
              "$1 < x < 3$, so $2 < 2x < 6$ and $3 < 2x + 1 < 7$.",
              "If $3 < y < 7$, then $x = \\frac{y - 1}{2}$ has $1 < x < 3$ and $2x + 1 = y$.",
              "So both claims hold.",
            ].join("\n"),
            scores: { definitions: 0, justified: 2, cases: 1, conclusion: 1 },
            failsAt: 1,
            failure: "unjustified-step",
          },
        ],
        hints: [
          "Write each interval as an inequality with three parts.",
          "For the first claim, do the same to all three parts. Does each move keep the direction?",
          "For the second, which x gives 2x + 1 = y?",
        ],
      },
    ),
  }),

  // Inequalities with absolute values.
  written({
    id: "ab-centre",
    concept: "alg.absolute-inequalities",
    mode: "fluency",
    difficulty: 0.5,
    seconds: 45,
    slot: "ab-distance",
    prompt: "Which inequality has the interval $(-1, 7)$ as its solutions?",
    question: { kind: "word" },
    key: { kind: "word", expected: "$|x-3|<4$" },
    wrong: ["$|x-4|<3$", "$|x+3|<4$", "$|x-3|\\leq 4$"],
    explanation:
      "The centre of (−1, 7) is halfway between the ends, 3, and each end is 4 from it. The ends are left out, so the distance is less than 4: |x − 3| < 4.",
    hints: ["Where is the middle of the interval?", "How far is each end from the middle, and is it in?"],
    check: pickIntervalCheck("$(-1,7)$", [
      ["$|x-3|<4$", "abs(x - 3) < 4"],
      ["$|x-4|<3$", "abs(x - 4) < 3"],
      ["$|x+3|<4$", "abs(x + 3) < 4"],
      ["$|x-3|\\leq 4$", "abs(x - 3) <= 4"],
    ]),
  }),
  written({
    id: "ab-count",
    concept: "alg.absolute-inequalities",
    mode: "fluency",
    difficulty: 0,
    seconds: 40,
    slot: "ab-solve",
    prompt: "How many integers $x$ satisfy $|x + 2| \\leq 3$?",
    question: { kind: "number" },
    key: { kind: "number", value: 7 },
    wrong: ["6", "5", "4"],
    explanation:
      "|x + 2| is the distance from x to −2, and it is at most 3 from −5 to 1, ends included: −5, −4, −3, −2, −1, 0 and 1, seven integers.",
    hints: ["x + 2 is x − (−2). What is the centre?", "Are the ends included?"],
    check: "len([x for x in range(-50, 50) if abs(x + 2) <= 3])",
  }),
  written({
    id: "ab-outside",
    concept: "alg.absolute-inequalities",
    mode: "fluency",
    difficulty: 0,
    seconds: 40,
    slot: "ab-solve",
    prompt: "Which set holds every $x$ with $|x| > 4$?",
    question: { kind: "word" },
    key: { kind: "word", expected: "$(-\\infty,-4)\\cup(4,\\infty)$" },
    wrong: ["$(-4,4)$", "$(4,\\infty)$", "$(-\\infty,-4]\\cup[4,\\infty)$"],
    explanation:
      "|x| is the distance from x to 0, so the numbers more than 4 from 0 lie on both sides: below −4 and above 4, with neither end in.",
    hints: ["A distance from 0 can be on either side of 0.", "Is a distance of exactly 4 allowed?"],
    check: intervalCheck("abs(x) > 4"),
  }),
  written({
    id: "ab-how-far",
    concept: "alg.absolute-inequalities",
    mode: "fluency",
    difficulty: -1,
    seconds: 30,
    slot: "ab-solve",
    prompt: "What is the distance from $-3$ to $5$, written $|-3 - 5|$?",
    question: { kind: "number" },
    key: { kind: "number", value: 8 },
    wrong: ["2", "-8", "-2"],
    explanation:
      "−3 − 5 = −8, and its absolute value is 8: on the number line, −3 and 5 are 8 apart. A distance is never negative.",
    hints: ["Work out the inside first, then drop its sign."],
    check: "abs(-3 - 5)",
  }),
  written({
    id: "ab-bags",
    concept: "alg.absolute-inequalities",
    mode: "reasoning",
    difficulty: 0,
    seconds: 60,
    slot: "ab-distance",
    prompt:
      "A bag of rice passes its check when its weight $w$ grams has $|w - 500| \\leq 8$. Of bags weighing 491, 493, 499, 507, 508 and 509 grams, how many pass?",
    question: { kind: "number" },
    key: { kind: "number", value: 4 },
    explanation:
      "A bag passes when it is within 8 grams of 500, from 492 to 508 with both ends in. 493, 499, 507 and 508 pass; 491 and 509 are 9 grams away.",
    hints: ["Write the condition without the bars.", "Is a bag exactly 8 grams off allowed?"],
    check: "len([w for w in [491, 493, 499, 507, 508, 509] if abs(w - 500) <= 8])",
  }),
  written({
    id: "ab-positive",
    concept: "alg.absolute-inequalities",
    mode: "reasoning",
    difficulty: 1,
    seconds: 75,
    slot: "ab-solve",
    prompt: "What is the smallest positive integer $x$ with $|2x - 7| > 5$?",
    question: { kind: "number" },
    key: { kind: "number", value: 7 },
    explanation:
      "|2x − 7| > 5 means 2x − 7 > 5 or 2x − 7 < −5, that is x > 6 or x < 1. No positive integer is below 1, so the smallest is the first above 6: 7.",
    hints: ["More than 5 away means one of two inequalities.", "Which of the two pieces has positive integers in it?"],
    check: "min(x for x in range(1, 100) if abs(2*x - 7) > 5)",
  }),
  written({
    id: "ab-from-interval",
    concept: "alg.absolute-inequalities",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 60,
    slot: "ab-distance",
    prompt: "The interval $[-7, 3]$ is the set of solutions of $|x - a| \\leq b$. What is $a + b$?",
    question: { kind: "number" },
    key: { kind: "number", value: 3 },
    explanation:
      "The centre a is halfway between −7 and 3, which is −2, and b is the distance from the centre to an end, 5. So a + b = −2 + 5 = 3, the right-hand end.",
    hints: ["a is the middle of the interval.", "b is how far each end is from the middle."],
    check: "(-7 + 3)/2 + (3 - (-7))/2",
  }),
  written({
    id: "ab-zero",
    concept: "alg.absolute-inequalities",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 45,
    slot: "ab-distance",
    prompt: "How many numbers $x$ satisfy $|2x - 6| \\leq 0$?",
    question: { kind: "number" },
    key: { kind: "number", value: 1 },
    explanation:
      "A distance is never negative, so |2x − 6| ≤ 0 means |2x − 6| = 0, that is 2x − 6 = 0. Only x = 3 does it: one number.",
    hints: ["Can an absolute value be less than 0?", "So what must |2x − 6| be?"],
    check: "len([x for x in [__import__('fractions').Fraction(k, 4) for k in range(-400, 401)] if abs(2*x - 6) <= 0])",
  }),
  written({
    id: "ab-proof",
    concept: "alg.absolute-inequalities",
    mode: "reasoning",
    difficulty: 1.5,
    slot: "ab-distance",
    ...proof("Prove that if $|x - 3| < 1$, then $|x^2 - 9| < 7$.", {
      rubric: [
        {
          criterion: "strategy",
          guide:
            "Turns $|x - 3| < 1$ into $2 < x < 4$, bounds $x^2$ or $x^2 - 9$ on both sides, and turns the two-sided bound back into an absolute value. Bounding $|x - 3|$ and $|x + 3|$ and multiplying them is another route.",
          concepts: ["alg.absolute-inequalities"],
        },
        {
          criterion: "justified",
          guide:
            "Each step keeps the direction for a stated reason: squaring keeps the order because $x$, 2 and 4 are positive; taking 9 from every part keeps it. The bound $-5 < x^2 - 9 < 7$ gives $-7 < x^2 - 9 < 7$ because $-7 < -5$.",
          concepts: ["alg.inequalities", "alg.absolute-inequalities"],
        },
        {
          criterion: "conclusion",
          guide: "Ends with $|x^2 - 9| < 7$, read back from $-7 < x^2 - 9 < 7$.",
        },
      ],
      solution: [
        "Since $|x - 3| < 1$, $x$ is within 1 of 3: $2 < x < 4$.",
        "All of 2, $x$ and 4 are positive, and squaring positive numbers keeps their order, so $4 < x^2 < 16$.",
        "Taking 9 from every part, $-5 < x^2 - 9 < 7$.",
        "Since $-7 < -5$, also $-7 < x^2 - 9 < 7$, which says $|x^2 - 9| < 7$.",
      ].join("\n"),
      alternatives: [
        "Write $|x^2 - 9| = |x - 3| \\, |x + 3|$. From $2 < x < 4$, $5 < x + 3 < 7$, so $|x + 3| < 7$, and the product is less than $1 \\times 7$.",
      ],
      anchors: [
        {
          label: "complete",
          answer: [
            "$|x - 3| < 1$ means $2 < x < 4$.",
            "These are positive, so squaring keeps the order: $4 < x^2 < 16$.",
            "So $-5 < x^2 - 9 < 7$, and as $-7 < -5$, $-7 < x^2 - 9 < 7$.",
            "That is $|x^2 - 9| < 7$.",
          ].join("\n"),
          scores: { strategy: 2, justified: 2, conclusion: 2 },
          failsAt: null,
        },
        {
          label: "one side only",
          answer: ["$2 < x < 4$, so $x^2 < 16$ and $x^2 - 9 < 7$.", "So $|x^2 - 9| < 7$."].join("\n"),
          scores: { strategy: 1, justified: 1, conclusion: 1 },
          failsAt: 2,
          failure: "missing-case",
        },
        {
          label: "one value",
          answer: ["Take $x = 3.5$: $|x - 3| = 0.5 < 1$ and $|x^2 - 9| = 3.25 < 7$.", "So it is true."].join("\n"),
          scores: { strategy: 0, justified: 0, conclusion: 1 },
          failsAt: 2,
          failure: "quantifier-slip",
        },
        {
          label: "squares the bars",
          answer: ["$|x - 3| < 1$, so squaring, $|x^2 - 9| < 1$.", "And $1 < 7$, so $|x^2 - 9| < 7$."].join("\n"),
          scores: { strategy: 0, justified: 0, conclusion: 1 },
          failsAt: 1,
          failure: "unjustified-step",
        },
      ],
      hints: [
        "Write |x − 3| < 1 without the bars.",
        "What does that tell you about x², and why?",
        "A bound on both sides of x² − 9 gives a bound on its absolute value.",
      ],
    }),
  }),
];
