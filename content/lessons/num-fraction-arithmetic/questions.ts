import "server-only";
import { proof } from "@/content/make";
import { written } from "@/engine/learn/items";

/** The questions written for Adding, multiplying and dividing fractions, each served as written. */
export const questions = [
  written({
    id: "fa-add",
    concept: "num.fraction-add",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 45,
    slot: "fa-add",
    prompt: "Work out $\\tfrac{2}{3} + \\tfrac{3}{4}$. Give it as a fraction in simplest form.",
    question: { kind: "expression" },
    key: { kind: "expression", expected: "\\frac{17}{12}", form: "fraction" },
    wrong: ["\\frac{5}{7}", "\\frac{5}{12}", "\\frac{17}{24}"],
    explanation: "lcm(3, 4) = 12. 2/3 = 8/12 and 3/4 = 9/12, so the sum is 17/12, which is 1 and 5/12.",
    hints: ["The lcm of 3 and 4 is 12.", "Rename both over 12, then add the numerators."],
  }),
  written({
    id: "fa-subtract",
    concept: "num.fraction-add",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "fa-add",
    prompt: "Work out $\\tfrac{5}{6} - \\tfrac{7}{10}$.",
    question: { kind: "expression" },
    key: { kind: "expression", expected: "\\frac{2}{15}", form: "fraction" },
    wrong: ["\\frac{1}{2}", "\\frac{4}{15}", "\\frac{1}{15}"],
    explanation: "lcm(6, 10) = 30. 5/6 = 25/30 and 7/10 = 21/30, so the difference is 4/30, which simplifies to 2/15.",
    hints: ["The lcm of 6 and 10 is 30.", "Simplify the answer at the end."],
  }),
  written({
    id: "fa-wrong",
    concept: "num.fraction-add",
    mode: "reasoning",
    seconds: 90,
    difficulty: 0,
    slot: "fa-wrong",
    version: "2",
    prompt:
      "A student writes $\\tfrac{1}{2} + \\tfrac{1}{3} = \\tfrac{2}{5}$. You can see it is wrong without working out the sum: the answer is less than $\\tfrac{1}{2}$, one of the fractions being added. How much less than $\\tfrac{1}{2}$ is it?",
    question: { kind: "expression" },
    key: { kind: "expression", expected: "\\frac{1}{10}", form: "fraction" },
    explanation:
      "1/2 − 2/5 = 5/10 − 4/10 = 1/10. So the student's answer is 1/10 less than 1/2, but adding a positive amount to 1/2 must give more than 1/2, so it cannot be right. Adding tops and bottoms adds pieces of different sizes. The right sum is 3/6 + 2/6 = 5/6.",
    hints: ["Rename 1/2 and 2/5 over 10.", "What must happen to 1/2 when you add something positive to it?"],
  }),
  written({
    id: "fa-mixed",
    concept: "num.fraction-add",
    mode: "reasoning",
    seconds: 105,
    difficulty: 0.5,
    slot: "fa-mixed",
    prompt: "Work out $2\\tfrac{1}{2} + 1\\tfrac{2}{3}$. Give it as a single fraction in simplest form.",
    question: { kind: "expression" },
    key: { kind: "expression", expected: "\\frac{25}{6}", form: "fraction" },
    explanation: "2 and 1/2 is 5/2, and 1 and 2/3 is 5/3. Over 6: 15/6 + 10/6 = 25/6, which is 4 and 1/6.",
    hints: ["2 and 1/2 is 5/2. Turn 1 and 2/3 into thirds.", "Then add over a denominator of 6."],
  }),
  written({
    id: "fa-negative",
    concept: "num.fraction-add",
    mode: "fluency",
    difficulty: 0.5,
    seconds: 45,
    slot: "fa-mixed",
    prompt: "Work out $\\tfrac{1}{4} - \\tfrac{2}{3}$.",
    question: { kind: "expression" },
    key: { kind: "expression", expected: "-\\frac{5}{12}", form: "fraction" },
    wrong: ["\\frac{5}{12}", "-1", "-\\frac{1}{12}"],
    explanation: "Over 12: 3/12 − 8/12 = −5/12. Taking away more than you have goes below zero, as on the number line.",
    hints: ["Rename both over 12.", "3 − 8 is below zero."],
  }),
  written({
    id: "fa-multiply",
    concept: "num.fraction-multiply",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 40,
    slot: "fa-multiply",
    prompt: "Work out $\\tfrac{4}{9} \\times \\tfrac{3}{8}$.",
    question: { kind: "expression" },
    key: { kind: "expression", expected: "\\frac{1}{6}", form: "fraction" },
    wrong: ["\\frac{32}{27}", "\\frac{7}{17}", "\\frac{1}{3}"],
    explanation:
      "Multiply straight across: 4 × 3 over 9 × 8 is 12/72, which is 1/6. Cancelling first is quicker: 4 with 8 leaves 1/2, and 3 with 9 leaves 1/3, so 1/3 × 1/2 = 1/6.",
    hints: ["Cancel 4 with 8, and 3 with 9.", "Then multiply what is left straight across."],
  }),
  written({
    id: "fa-of",
    concept: "num.fraction-multiply",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 40,
    slot: "fa-multiply",
    prompt: "A dataset has 240 images, and $\\tfrac{3}{5}$ of them are photographs. How many photographs is that?",
    question: { kind: "number" },
    key: { kind: "number", value: 144 },
    wrong: ["96", "400", "48"],
    explanation: "Of means times. A fifth of 240 is 48, so three fifths is 3 × 48 = 144.",
    hints: ["Find one fifth of 240 first.", "Then take three of them."],
  }),
  written({
    id: "fa-divide",
    concept: "num.fraction-divide",
    mode: "fluency",
    difficulty: 0,
    seconds: 40,
    slot: "fa-divide",
    prompt: "Work out $\\tfrac{3}{4} \\div \\tfrac{5}{8}$.",
    question: { kind: "expression" },
    key: { kind: "expression", expected: "\\frac{6}{5}", form: "fraction" },
    wrong: ["\\frac{15}{32}", "\\frac{5}{6}", "\\frac{3}{5}"],
    explanation: "Multiply by the reciprocal: 3/4 × 8/5 = 24/20 = 6/5. Check: 6/5 × 5/8 = 30/40 = 3/4.",
    hints: ["Turn 5/8 upside down.", "Multiply, then simplify."],
  }),
  written({
    id: "fa-how-many",
    concept: "num.fraction-divide",
    mode: "reasoning",
    seconds: 75,
    difficulty: 0,
    slot: "fa-how-many",
    prompt: "A lab has 6 litres of a solution. How many bottles of $\\tfrac{3}{8}$ of a litre can it fill?",
    question: { kind: "number" },
    key: { kind: "number", value: 16 },
    explanation:
      "How many 3/8 are there in 6 is 6 ÷ 3/8 = 6 × 8/3 = 48/3 = 16. Check: 16 bottles of 3/8 litre hold 48/8 = 6 litres.",
    hints: ["How many 3/8 are there in 6?", "6 ÷ 3/8 = 6 × 8/3."],
  }),
  written({
    id: "fa-python",
    concept: "num.fraction-divide",
    mode: "reasoning",
    seconds: 135,
    difficulty: 0.5,
    slot: "fa-python",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `from fractions import Fraction

print(Fraction(2, 3) + Fraction(3, 4))
print(Fraction(3, 4) / Fraction(5, 8))
print(2 / 3 + 3 / 4)
`,
    },
    key: {
      kind: "output",
      expected: `17/12
6/5
1.4166666666666665`,
    },
    explanation:
      "Fractions give the exact answers you found by hand. With floats, 2/3 and 3/4 become decimals first, and 2/3 is rounded, so the sum is a float near 1.41666..., with its last digit off.",
    hints: ["The first two lines are the sums you worked out by hand.", "The last line works with floats."],
  }),
  written({
    id: "fa-proof-add",
    concept: "num.fraction-add",
    mode: "reasoning",
    difficulty: 0.8,
    slot: "fa-wrong",
    ...proof(
      "Prove that $\\frac{a}{b} + \\frac{c}{d} = \\frac{ad + cb}{bd}$ for whole numbers $a$ and $c$ and positive whole numbers $b$ and $d$.",
      {
        rubric: [
          {
            criterion: "strategy",
            guide: "Renames both fractions over the common denominator $bd$ before adding them.",
          },
          {
            criterion: "justified",
            guide:
              "Justifies each renaming by equivalent fractions, multiplying top and bottom by the same number that is not 0, and the sum by the rule for fractions with the same denominator.",
          },
          {
            criterion: "conclusion",
            guide: "Arrives at $\\frac{ad + cb}{bd}$, the claim.",
          },
        ],
        solution: [
          "Since $b$ and $d$ are not 0, $bd$ is not 0, so it can serve as a common denominator.",
          "Multiplying top and bottom by $d$, $\\frac{a}{b} = \\frac{ad}{bd}$, by equivalent fractions.",
          "Multiplying top and bottom by $b$, $\\frac{c}{d} = \\frac{cb}{db} = \\frac{cb}{bd}$, by equivalent fractions and the commutative law.",
          "Fractions with the same denominator add by adding their numerators: $\\frac{ad}{bd} + \\frac{cb}{bd} = \\frac{ad + cb}{bd}$.",
          "So $\\frac{a}{b} + \\frac{c}{d} = \\frac{ad + cb}{bd}$.",
        ].join("\n"),
        anchors: [
          {
            label: "complete",
            answer: [
              "By equivalent fractions, $\\frac{a}{b} = \\frac{ad}{bd}$, multiplying top and bottom by $d \\ne 0$.",
              "Likewise $\\frac{c}{d} = \\frac{cb}{bd}$, multiplying top and bottom by $b \\ne 0$.",
              "Same denominator, so add the numerators: the sum is $\\frac{ad + cb}{bd}$.",
            ].join("\n"),
            scores: { strategy: 2, justified: 2, conclusion: 2 },
            failsAt: null,
          },
          {
            label: "adds tops and bottoms",
            answer: "$\\frac{a}{b} + \\frac{c}{d} = \\frac{a + c}{b + d}$.\nThen multiply out to get the answer.",
            scores: { strategy: 0, justified: 0, conclusion: 0 },
            failsAt: 1,
            failure: "non-sequitur",
          },
          {
            label: "right steps, no reasons",
            answer: "$\\frac{a}{b} + \\frac{c}{d} = \\frac{ad}{bd} + \\frac{cb}{bd} = \\frac{ad + cb}{bd}$.",
            scores: { strategy: 2, justified: 1, conclusion: 2 },
            failsAt: 1,
            failure: "unjustified-step",
          },
        ],
        hints: [
          "Find a denominator that both b and d divide.",
          "Use equivalent fractions to rename each fraction over that denominator.",
          "Once the denominators match, how do fractions add?",
        ],
      },
    ),
  }),
  written({
    id: "fa-proof-divide",
    concept: "num.fraction-divide",
    mode: "reasoning",
    difficulty: 1,
    slot: "fa-how-many",
    ...proof(
      "Let $x$ be a positive number, and let $c$ and $d$ be positive whole numbers with $c < d$. Prove that $x \\div \\frac{c}{d}$ is bigger than $x$.",
      {
        rubric: [
          {
            criterion: "strategy",
            guide: "Turns the division into multiplying by the reciprocal, $x \\times \\frac{d}{c}$.",
          },
          {
            criterion: "justified",
            guide:
              "Shows that $\\frac{d}{c}$ is more than 1 because $d > c$, and that multiplying a positive number by more than 1 makes it bigger, for example by writing $x \\times \\frac{d}{c} = x + x \\times \\frac{d - c}{c}$.",
          },
          {
            criterion: "conclusion",
            guide: "Concludes that $x \\div \\frac{c}{d} > x$.",
          },
        ],
        solution: [
          "To divide by a fraction, multiply by its reciprocal: $x \\div \\frac{c}{d} = x \\times \\frac{d}{c}$.",
          "Since $d > c$, write $d = c + (d - c)$, where $d - c > 0$.",
          "Then $\\frac{d}{c} = \\frac{c}{c} + \\frac{d - c}{c} = 1 + \\frac{d - c}{c}$, adding fractions with the same denominator.",
          "So $x \\times \\frac{d}{c} = x + x \\times \\frac{d - c}{c}$, by the distributive law.",
          "$x$, $d - c$ and $c$ are all positive, so $x \\times \\frac{d - c}{c}$ is positive.",
          "So $x \\div \\frac{c}{d}$ is $x$ plus a positive number, which is bigger than $x$.",
        ].join("\n"),
        anchors: [
          {
            label: "complete",
            answer: [
              "$x \\div \\frac{c}{d} = x \\times \\frac{d}{c}$, multiplying by the reciprocal.",
              "$\\frac{d}{c} = 1 + \\frac{d - c}{c}$, and $\\frac{d - c}{c} > 0$ since $d > c$.",
              "So $x \\times \\frac{d}{c} = x + x \\times \\frac{d - c}{c} > x$, as $x > 0$.",
            ].join("\n"),
            scores: { strategy: 2, justified: 2, conclusion: 2 },
            failsAt: null,
          },
          {
            label: "one example",
            answer:
              "$6 \\div \\frac{1}{2} = 12$, which is bigger than 6.\nSo dividing by a fraction less than 1 makes a number bigger.",
            scores: { strategy: 0, justified: 0, conclusion: 0 },
            failsAt: 2,
            failure: "quantifier-slip",
          },
          {
            label: "multiplying always makes bigger",
            answer:
              "$x \\div \\frac{c}{d} = x \\times \\frac{d}{c}$.\nMultiplying makes numbers bigger, so this is bigger than $x$.",
            scores: { strategy: 2, justified: 0, conclusion: 1 },
            failsAt: 2,
            failure: "non-sequitur",
          },
        ],
        hints: [
          "Turn the division into a multiplication.",
          "Is d/c bigger or smaller than 1, and why?",
          "Write d/c as 1 plus something, then multiply out.",
        ],
      },
    ),
  }),
  written({
    id: "fa-proof-smaller",
    concept: "num.fraction-multiply",
    mode: "reasoning",
    difficulty: 1.1,
    slot: "fa-multiply",
    ...proof(
      "Let $\\tfrac{p}{q}$ be a fraction with $p$ and $q$ whole numbers and $0 < p < q$, and let $x > 0$. Prove that $\\tfrac{p}{q} \\times x < x$: a proper fraction of a positive amount is less than the whole amount.",
      {
        rubric: [
          {
            criterion: "strategy",
            guide:
              "Puts both sides over the denominator $q$, $\\tfrac{p}{q} \\times x = \\tfrac{px}{q}$ and $x = \\tfrac{qx}{q}$, or compares $\\tfrac{p}{q}$ with $1 = \\tfrac{q}{q}$.",
          },
          {
            criterion: "justified",
            guide:
              "Uses $p < q$ and $x > 0$ to get $px < qx$, and that dividing both by the positive number $q$ keeps the order.",
          },
          {
            criterion: "conclusion",
            guide: "Concludes $\\tfrac{p}{q} \\times x < x$.",
          },
        ],
        solution: [
          "Multiplying by a fraction, $\\tfrac{p}{q} \\times x = \\tfrac{px}{q}$, and $x = \\tfrac{qx}{q}$.",
          "Since $p < q$ and $x > 0$, multiplying both by $x$ keeps the order: $px < qx$.",
          "Dividing both by the positive number $q$ keeps the order too: $\\tfrac{px}{q} < \\tfrac{qx}{q}$.",
          "So $\\tfrac{p}{q} \\times x < x$.",
        ].join("\n"),
        anchors: [
          {
            label: "complete",
            answer: [
              "$\\tfrac{p}{q} \\times x = \\tfrac{px}{q}$ and $x = \\tfrac{qx}{q}$.",
              "$p < q$ and $x > 0$, so $px < qx$.",
              "$q > 0$, so dividing by it keeps the order: $\\tfrac{px}{q} < \\tfrac{qx}{q} = x$.",
            ].join("\n"),
            scores: { strategy: 2, justified: 2, conclusion: 2 },
            failsAt: null,
          },
          {
            label: "ignores the sign of x",
            answer: "Since $p < q$, $px < qx$.\nSo $\\tfrac{px}{q} < \\tfrac{qx}{q} = x$.",
            scores: { strategy: 2, justified: 1, conclusion: 2 },
            failsAt: 1,
            failure: "unjustified-step",
          },
          {
            label: "one example",
            answer:
              "$\\tfrac{1}{2} \\times 10 = 5$, which is less than 10.\nSo a proper fraction always makes an amount smaller.",
            scores: { strategy: 0, justified: 0, conclusion: 1 },
            failsAt: 2,
            failure: "quantifier-slip",
          },
        ],
        hints: [
          "Write both sides as fractions over q.",
          "Compare the numerators px and qx. What do you need to know about x?",
          "Does dividing by a positive number change which side is bigger?",
        ],
      },
    ),
  }),
];
