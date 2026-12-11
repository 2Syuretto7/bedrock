import "server-only";
import { proof } from "@/content/make";
import { written } from "@/engine/learn/items";

/** The questions written for Formulas and algebraic fractions, each served as written. */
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

  // Algebraic fractions.
  written({
    id: "af-no-value",
    concept: "alg.algebraic-fractions",
    mode: "fluency",
    difficulty: -1,
    seconds: 30,
    slot: "af-simplify",
    prompt: "For which $x$ does $\\frac{2x + 1}{x - 4}$ have no value?",
    question: { kind: "number" },
    key: { kind: "number", value: 4 },
    wrong: ["-4", "-0.5", "0"],
    explanation:
      "A fraction has no value where its bottom is 0, and x − 4 = 0 at x = 4. The top being 0, at x = −0.5, makes the fraction 0, which is a value.",
    hints: ["A division has no value when it divides by 0.", "Where is the bottom 0?"],
    check: "[x for x in range(-50, 50) if x - 4 == 0][0]",
  }),
  written({
    id: "af-squares",
    concept: "alg.algebraic-fractions",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "af-simplify",
    prompt: "Simplify $\\frac{x^2 - 25}{x + 5}$.",
    question: { kind: "expression" },
    key: { kind: "expression", expected: "x-5" },
    wrong: ["x+5", "x^2-5", "x-25"],
    explanation:
      "By the difference of two squares, x² − 25 = (x − 5)(x + 5). The factor x + 5 is on the top and the bottom, so it cancels, leaving x − 5 for every x except −5.",
    hints: ["Factorise the top first.", "x² − 25 is a difference of two squares."],
    check: "(x**2 - 25)/(x + 5)",
  }),
  written({
    id: "af-common",
    concept: "alg.algebraic-fractions",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "af-simplify",
    prompt: "Simplify $\\frac{6x + 9}{4x + 6}$.",
    question: { kind: "expression" },
    key: { kind: "expression", expected: "\\frac{3}{2}" },
    wrong: ["\\frac{2}{3}", "\\frac{3x}{2}", "\\frac{x+9}{x+6}"],
    explanation:
      "Take out the highest common factor of each: 6x + 9 = 3(2x + 3) and 4x + 6 = 2(2x + 3). The factor 2x + 3 cancels, leaving 3 over 2, for every x except −1.5.",
    hints: ["Factorise the top and the bottom.", "Both have the same bracket left after taking out a number."],
    check: "(6*x + 9)/(4*x + 6)",
  }),
  written({
    id: "af-times",
    concept: "alg.algebraic-fractions",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "af-combine",
    prompt: "Simplify $\\frac{3x}{5} \\times \\frac{10}{x^2}$.",
    question: { kind: "expression" },
    key: { kind: "expression", expected: "\\frac{6}{x}" },
    wrong: ["\\frac{6}{x^2}", "6x", "\\frac{30}{x}"],
    explanation:
      "Multiply the tops and the bottoms: 30x over 5x². Divide the top and the bottom by 5x: 6 over x, for every x except 0.",
    hints: ["Multiply tops together and bottoms together.", "Then cancel what the top and the bottom share."],
    check: "3*x/5 * 10/x**2",
  }),
  written({
    id: "af-divide",
    concept: "alg.algebraic-fractions",
    mode: "fluency",
    difficulty: 0.5,
    seconds: 50,
    slot: "af-combine",
    prompt: "Simplify $\\frac{2}{x} \\div \\frac{8}{x^3}$.",
    question: { kind: "expression" },
    key: { kind: "expression", expected: "\\frac{x^2}{4}" },
    wrong: ["\\frac{16}{x^4}", "\\frac{4}{x^2}", "\\frac{x^3}{4}"],
    explanation:
      "Dividing by a fraction is multiplying by its reciprocal: 2 over x times x³ over 8 is 2x³ over 8x, which is x² over 4.",
    hints: ["Turn the second fraction upside down and multiply.", "Then cancel x and 2."],
    check: "(2/x)/(8/x**3)",
  }),
  written({
    id: "af-cross",
    concept: "alg.algebraic-fractions",
    mode: "fluency",
    difficulty: 0.5,
    seconds: 55,
    slot: "af-solve",
    prompt: "Solve $\\frac{4}{x - 1} = \\frac{3}{x + 2}$.",
    question: { kind: "number" },
    key: { kind: "number", value: -11 },
    wrong: ["11", "-3", "-5"],
    explanation:
      "Multiply both sides by (x − 1)(x + 2): 4(x + 2) = 3(x − 1), so 4x + 8 = 3x − 3 and x = −11. It is allowed, as neither bottom is 0 there: 4 ÷ (−12) and 3 ÷ (−9) are both −1/3.",
    hints: ["Multiply both sides by both bottoms.", "Expand each bracket fully before gathering terms."],
    check:
      "next(x for x in range(-60, 61) if x not in (1, -2) and __import__('fractions').Fraction(4, x - 1) == __import__('fractions').Fraction(3, x + 2))",
  }),
  written({
    id: "af-none",
    concept: "alg.algebraic-fractions",
    mode: "reasoning",
    difficulty: 1,
    seconds: 75,
    slot: "af-solve",
    prompt: "How many solutions has $\\frac{x}{x - 5} = \\frac{5}{x - 5} + 3$?",
    question: { kind: "number" },
    key: { kind: "number", value: 0 },
    explanation:
      "Multiply both sides by x − 5: x = 5 + 3(x − 5) = 3x − 10, so x = 5. But at x = 5 both fractions have no value, so 5 is not a solution, and there is no other. The equation has none.",
    hints: ["Clear the fractions, then solve.", "Is the answer you found allowed?"],
    check:
      "len([x for x in [__import__('fractions').Fraction(k, 4) for k in range(-400, 401)] if x != 5 and x / (x - 5) == 5 / (x - 5) + 3])",
  }),
  written({
    id: "af-subtract",
    concept: "alg.algebraic-fractions",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 90,
    slot: "af-combine",
    prompt: "Write $\\frac{3}{x} - \\frac{2}{x + 3}$ as a single fraction.",
    question: { kind: "expression" },
    key: { kind: "expression", expected: "\\frac{x+9}{x(x+3)}" },
    explanation:
      "Over the common denominator x(x + 3) the tops are 3(x + 3) and 2x, and 3x + 9 − 2x = x + 9. So the difference is (x + 9) over x(x + 3).",
    hints: [
      "What is the simplest bottom both fractions can be written over?",
      "Take the whole of the second top away.",
    ],
    check: "3/x - 2/(x + 3)",
  }),
  written({
    id: "af-resistors",
    concept: "alg.algebraic-fractions",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 105,
    slot: "af-formula",
    prompt:
      "Two resistors of $a$ and $b$ ohms side by side act as one of $R$ ohms, where $\\frac{1}{R} = \\frac{1}{a} + \\frac{1}{b}$. Make $R$ the subject.",
    question: { kind: "expression" },
    key: { kind: "expression", expected: "\\frac{ab}{a+b}" },
    explanation:
      "Add the right-hand side over the common denominator ab: 1/R = (b + a)/ab. Two equal numbers that are not 0 have equal reciprocals, so R = ab/(a + b).",
    hints: ["Write the right-hand side as one fraction.", "Then turn both sides upside down."],
    check: "a*b/(a + b)",
  }),
  written({
    id: "af-round-trip",
    concept: "alg.algebraic-fractions",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 90,
    slot: "af-formula",
    prompt:
      "A cyclist rides $d$ km to town at 12 km/h and back at 18 km/h. Average speed is total distance over total time. What is the average speed for the round trip, in km/h?",
    question: { kind: "number" },
    key: { kind: "number", value: 14.4 },
    explanation:
      "The time is d/12 + d/18 = 5d/36 hours for 2d km, so the average speed is 2d ÷ 5d/36 = 72/5 = 14.4. The d cancels, so the answer is the same however far town is. It is not 15, the mean of the two speeds, as more time is spent at the slower one.",
    hints: ["Write the total time as one fraction in d.", "Divide the total distance, 2d, by it."],
    check: "2/(1/12 + 1/18)",
  }),
  written({
    id: "af-proof",
    concept: "alg.algebraic-fractions",
    mode: "reasoning",
    difficulty: 1,
    slot: "af-combine",
    ...proof(
      "Let $x \\neq 0$ and $x \\neq -1$. Prove that $\\frac{1}{x} - \\frac{1}{x + 1} = \\frac{1}{x(x + 1)}$. Then use it to find $\\frac{1}{1 \\times 2} + \\frac{1}{2 \\times 3} + \\frac{1}{3 \\times 4} + \\dots + \\frac{1}{9 \\times 10}$, showing why your answer is right.",
      {
        rubric: [
          {
            criterion: "strategy",
            guide:
              "Writes the left-hand side over the common denominator $x(x + 1)$; for the sum, writes each term $\\frac{1}{k(k + 1)}$ as $\\frac{1}{k} - \\frac{1}{k + 1}$ and lets the terms cancel in pairs.",
            concepts: ["alg.algebraic-fractions"],
          },
          {
            criterion: "justified",
            guide:
              "The subtraction is right: the tops are $x + 1$ and $x$, and $(x + 1) - x = 1$. The common denominator is not 0 because $x \\neq 0$ and $x \\neq -1$. In the sum, it says why the middle terms go: each $-\\frac{1}{k + 1}$ meets the $+\\frac{1}{k + 1}$ that starts the next term.",
            concepts: ["alg.algebraic-fractions", "num.fraction-add"],
          },
          {
            criterion: "conclusion",
            guide:
              "States the identity for every allowed $x$, and the sum $1 - \\frac{1}{10} = \\frac{9}{10}$. A sum stated with no reason scores 0 here.",
          },
        ],
        solution: [
          "Over the common denominator $x(x + 1)$, which is not 0 since $x \\neq 0$ and $x \\neq -1$: $\\frac{1}{x} - \\frac{1}{x + 1} = \\frac{x + 1}{x(x + 1)} - \\frac{x}{x(x + 1)}$.",
          "The tops subtract to $(x + 1) - x = 1$, so the difference is $\\frac{1}{x(x + 1)}$.",
          "Putting $x = 1, 2, \\dots, 9$ in turn, the sum is $\\left(1 - \\frac{1}{2}\\right) + \\left(\\frac{1}{2} - \\frac{1}{3}\\right) + \\dots + \\left(\\frac{1}{9} - \\frac{1}{10}\\right)$.",
          "Each $-\\frac{1}{k + 1}$ is followed by $+\\frac{1}{k + 1}$, so every term but the first and the last cancels.",
          "The sum is $1 - \\frac{1}{10} = \\frac{9}{10}$.",
        ].join("\n"),
        anchors: [
          {
            label: "complete",
            answer: [
              "$\\frac{1}{x} - \\frac{1}{x + 1} = \\frac{(x + 1) - x}{x(x + 1)} = \\frac{1}{x(x + 1)}$, and $x(x + 1) \\neq 0$ as $x \\neq 0, -1$.",
              "So each term $\\frac{1}{k(k + 1)} = \\frac{1}{k} - \\frac{1}{k + 1}$.",
              "Adding for $k = 1$ to $9$, each $-\\frac{1}{k + 1}$ cancels the next term's $\\frac{1}{k + 1}$.",
              "Only $1 - \\frac{1}{10}$ is left: the sum is $\\frac{9}{10}$.",
            ].join("\n"),
            scores: { strategy: 2, justified: 2, conclusion: 2 },
            failsAt: null,
          },
          {
            label: "one value of x",
            answer: [
              "At $x = 2$: $\\frac{1}{2} - \\frac{1}{3} = \\frac{1}{6}$, and $\\frac{1}{2 \\times 3} = \\frac{1}{6}$.",
              "So the identity holds.",
              "Adding the nine fractions on a calculator gives $0.9$, so the sum is $\\frac{9}{10}$.",
            ].join("\n"),
            scores: { strategy: 0, justified: 0, conclusion: 1 },
            failsAt: 2,
            failure: "quantifier-slip",
          },
          {
            label: "subtracts the wrong way",
            answer: [
              "$\\frac{1}{x} - \\frac{1}{x + 1} = \\frac{x - (x + 1)}{x(x + 1)} = \\frac{-1}{x(x + 1)}$.",
              "So the identity is out by a sign, and the sum is $-\\frac{9}{10}$.",
            ].join("\n"),
            scores: { strategy: 2, justified: 0, conclusion: 0 },
            failsAt: 1,
            failure: "unjustified-step",
          },
          {
            label: "the sum stated, not shown",
            answer: [
              "$\\frac{1}{x} - \\frac{1}{x + 1} = \\frac{x + 1 - x}{x(x + 1)} = \\frac{1}{x(x + 1)}$.",
              "The sum is $\\frac{9}{10}$.",
            ].join("\n"),
            scores: { strategy: 1, justified: 1, conclusion: 0 },
            failsAt: null,
          },
        ],
        hints: [
          "Write both fractions over x(x + 1).",
          "Which value of x turns 1 over x(x + 1) into 1 over 2 times 3?",
          "Write out the first three terms of the sum as differences and look for what cancels.",
        ],
      },
    ),
  }),
];
