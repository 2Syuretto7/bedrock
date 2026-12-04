import "server-only";
import { proof } from "@/content/make";
import { written } from "@/engine/learn/items";

/** The questions written for Formulas and inequalities, each served as written. */
export const questions = [
  // Changing the subject.
  written({
    id: "rf-t",
    concept: "alg.rearrange",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 45,
    slot: "rf-simple",
    prompt: "Make $t$ the subject of $v = u + at$.",
    question: { kind: "expression" },
    key: { kind: "expression", expected: "\\frac{v-u}{a}" },
    wrong: ["\\frac{v}{a}-u", "\\frac{v+u}{a}", "a(v-u)"],
    explanation: "Take u from both sides: v − u = at. Divide both sides by a: t = (v − u) ÷ a.",
    hints: ["Undo the + u first.", "Then undo the multiplication by a."],
    check: "(v - u)/a",
  }),
  written({
    id: "rf-c",
    concept: "alg.rearrange",
    mode: "fluency",
    difficulty: 0,
    seconds: 50,
    slot: "rf-simple",
    prompt: "Make $c$ the subject of $f = \\frac{9c}{5} + 32$.",
    question: { kind: "expression" },
    key: { kind: "expression", expected: "\\frac{5(f-32)}{9}" },
    wrong: ["\\frac{5f}{9}-32", "\\frac{9(f-32)}{5}", "\\frac{5(f+32)}{9}"],
    explanation:
      "Take 32 from both sides: f − 32 = 9c ÷ 5. Multiply both sides by 5: 5(f − 32) = 9c. Divide by 9: c = 5(f − 32) ÷ 9.",
    hints: ["Undo the + 32 first.", "Then undo the division by 5 and the multiplication by 9."],
    check: "5*(f - 32)/9",
  }),
  written({
    id: "rf-h",
    concept: "alg.rearrange",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "rf-simple",
    prompt: "A cone's volume is $v = \\frac{1}{3}bh$, where $b$ is the area of its base. Make $h$ the subject.",
    question: { kind: "expression" },
    key: { kind: "expression", expected: "\\frac{3v}{b}" },
    wrong: ["\\frac{v}{3b}", "3vb", "\\frac{b}{3v}"],
    explanation: "Multiply both sides by 3: 3v = bh. Divide both sides by b: h = 3v ÷ b.",
    hints: ["Undo the one third by multiplying both sides by 3.", "Then divide by b."],
    check: "3*v/b",
  }),
  written({
    id: "rf-r",
    concept: "alg.rearrange",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "rf-simple",
    prompt: "Make $r$ the subject of $s = \\frac{r}{4} - 3$.",
    question: { kind: "expression" },
    key: { kind: "expression", expected: "4s+12" },
    wrong: ["4s-12", "4s+3", "\\frac{s+3}{4}"],
    explanation: "Add 3 to both sides: s + 3 = r ÷ 4. Multiply both sides by 4: r = 4(s + 3) = 4s + 12.",
    hints: ["Undo the − 3 first.", "Then multiply both sides by 4, the whole of each side."],
    check: "4*s + 12",
  }),
  written({
    id: "rf-twice",
    concept: "alg.rearrange",
    mode: "reasoning",
    seconds: 105,
    difficulty: 1,
    slot: "rf-twice",
    prompt: "Make $x$ the subject of $y = \\frac{x + 4}{x - 2}$.",
    question: { kind: "expression" },
    key: { kind: "expression", expected: "\\frac{2y+4}{y-1}" },
    explanation:
      "Multiply both sides by x − 2: y(x − 2) = x + 4, so xy − 2y = x + 4. Gather the x terms: xy − x = 2y + 4. Factorise: x(y − 1) = 2y + 4. Divide by y − 1: x = (2y + 4) ÷ (y − 1).",
    hints: [
      "Multiply both sides by the bottom of the fraction first.",
      "Gather every term with x on one side, then take x out as a factor.",
    ],
    check: "(2*y + 4)/(y - 1)",
  }),
  written({
    id: "rf-mean",
    concept: "alg.rearrange",
    mode: "reasoning",
    seconds: 90,
    difficulty: 0,
    slot: "rf-twice",
    prompt: "The mean of two numbers $b$ and $c$ is $a = \\frac{b + c}{2}$. Make $b$ the subject.",
    question: { kind: "expression" },
    key: { kind: "expression", expected: "2a-c" },
    explanation: "Multiply both sides by 2: 2a = b + c. Take c from both sides: b = 2a − c.",
    hints: ["Undo the halving first.", "Then take c away from both sides."],
    check: "2*a - c",
  }),
  written({
    id: "rf-use",
    concept: "alg.rearrange",
    mode: "reasoning",
    seconds: 75,
    difficulty: 0,
    slot: "rf-use",
    prompt:
      "A car's speed $v$ after $t$ seconds is $v = u + at$, where $u$ is its starting speed and $a$ how fast it speeds up. How many seconds does it take to go from $u = 20$ to $v = 50$ metres per second when $a = 5$?",
    question: { kind: "number" },
    key: { kind: "number", value: 6 },
    explanation: "Rearranged, t = (v − u) ÷ a = (50 − 20) ÷ 5 = 6.",
    hints: ["Make t the subject first.", "Then put the numbers in."],
    check: "(50 - 20)/5",
  }),
  written({
    id: "rf-equal",
    concept: "alg.rearrange",
    mode: "reasoning",
    seconds: 75,
    difficulty: 0.5,
    slot: "rf-use",
    prompt: "At what temperature do the Celsius and Fahrenheit scales show the same number? Use $F = 1.8C + 32$.",
    question: { kind: "number" },
    key: { kind: "number", value: -40 },
    explanation:
      "The same number means F = C. Put C in for F: C = 1.8C + 32, so −0.8C = 32 and C = −40. Check: 1.8 × (−40) + 32 = −72 + 32 = −40.",
    hints: ["If the two readings are the same, F and C are the same number.", "Solve C = 1.8C + 32."],
    check: "-32/0.8",
  }),
  written({
    id: "rf-python",
    concept: "alg.rearrange",
    mode: "reasoning",
    seconds: 120,
    difficulty: 0,
    slot: "rf-use",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `for c in range(0, 101, 25):
    f = 9 * c / 5 + 32
    print(c, f)
`,
    },
    key: { kind: "output", expected: "0 32.0\n25 77.0\n50 122.0\n75 167.0\n100 212.0" },
    explanation:
      "The range gives 0, 25, 50, 75 and 100. For each, f = 9c ÷ 5 + 32. The / always gives a float, so f prints with .0 even when it is whole.",
    hints: ["Which values does range(0, 101, 25) give?", "What type does / give?"],
  }),

  // Inequalities.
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
    id: "rf-proof",
    concept: "alg.rearrange",
    mode: "reasoning",
    difficulty: 1,
    slot: "rf-twice",
    ...proof(
      "Let $x \\neq 1$ and $y = \\frac{x}{x - 1}$. Prove that $y$ is never $1$, and that $x = \\frac{y}{y - 1}$.",
      {
        rubric: [
          {
            criterion: "strategy",
            guide:
              "Clears the fraction by multiplying both sides by $x - 1$, gathers the terms in $x$ on one side and takes $x$ out as a factor, reaching $x(y - 1) = y$.",
            concepts: ["alg.rearrange", "alg.factorise"],
          },
          {
            criterion: "justified",
            guide:
              "Says why multiplying by $x - 1$ is allowed ($x \\neq 1$, so it is not zero), and why dividing by $y - 1$ is ($y \\neq 1$); each step does the same to both sides, and the expansion is right.",
            concepts: ["alg.rearrange", "alg.expand"],
          },
          {
            criterion: "cases",
            guide:
              "Deals with $y = 1$ before dividing: then $x(y - 1) = y$ would read $0 = 1$, which is false, so $y$ is never $1$. Dividing by $y - 1$ with no word on it scores 0.",
          },
          {
            criterion: "conclusion",
            guide: "States both results: $y$ is never $1$, and $x = \\frac{y}{y - 1}$.",
          },
        ],
        solution: [
          "Multiply both sides of $y = \\frac{x}{x - 1}$ by $x - 1$, which is not zero since $x \\neq 1$: $y(x - 1) = x$.",
          "Expanding, $xy - y = x$. Taking $x$ from both sides and adding $y$ to both, $xy - x = y$.",
          "Taking out the common factor $x$: $x(y - 1) = y$.",
          "If $y = 1$, this reads $x \\times 0 = 1$, that is $0 = 1$, which is false. So $y$ is never $1$.",
          "So $y - 1 \\neq 0$, and dividing both sides by it gives $x = \\frac{y}{y - 1}$.",
        ].join("\n"),
        anchors: [
          {
            label: "complete",
            answer: [
              "Multiply by $x - 1$, which is not zero: $xy - y = x$.",
              "So $xy - x = y$, and $x(y - 1) = y$.",
              "If $y = 1$ this says $0 = 1$, impossible, so $y \\neq 1$.",
              "Dividing by $y - 1$, which is not zero, $x = \\frac{y}{y - 1}$.",
            ].join("\n"),
            scores: { strategy: 2, justified: 2, cases: 2, conclusion: 2 },
            failsAt: null,
          },
          {
            label: "divides without asking",
            answer: ["$y(x - 1) = x$, so $xy - x = y$ and $x(y - 1) = y$.", "So $x = \\frac{y}{y - 1}$."].join("\n"),
            scores: { strategy: 2, justified: 1, cases: 0, conclusion: 1 },
            failsAt: 2,
            failure: "missing-case",
          },
          {
            label: "one example",
            answer:
              "Take $x = 3$: $y = \\frac{3}{2}$, and $\\frac{y}{y - 1} = 3$.\nSo $x = \\frac{y}{y - 1}$ always, and $y$ is never $1$.",
            scores: { strategy: 0, justified: 0, cases: 0, conclusion: 1 },
            failsAt: 2,
            failure: "quantifier-slip",
          },
          {
            label: "expands wrongly",
            answer: "$y(x - 1) = x$ gives $xy - 1 = x$.\nSo $x(y - 1) = 1$ and $x = \\frac{1}{y - 1}$.",
            scores: { strategy: 1, justified: 0, cases: 0, conclusion: 0 },
            failsAt: 1,
            failure: "unjustified-step",
          },
        ],
        hints: [
          "What can you multiply both sides by to clear the fraction, and why is that allowed?",
          "Gather the terms with x on one side, then take x out as a factor.",
          "Before dividing, ask what happens when y − 1 is zero.",
        ],
      },
    ),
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
];
