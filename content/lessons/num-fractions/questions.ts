import "server-only";
import { proof } from "@/content/make";
import { written } from "@/engine/learn/items";

/** The questions written for Fractions: equal shares, each served as written. */
export const questions = [
  written({
    id: "fr-share",
    concept: "num.fractions",
    mode: "fluency",
    difficulty: -1.5,
    seconds: 30,
    slot: "fr-share",
    prompt: "Three pizzas are shared equally among 4 friends. What fraction of a pizza does each friend get?",
    question: { kind: "expression" },
    key: { kind: "expression", expected: "\\frac{3}{4}", form: "fraction" },
    wrong: ["\\frac{4}{3}", "\\frac{1}{4}", "\\frac{3}{7}"],
    explanation:
      "Sharing 3 pizzas among 4 people is 3 ÷ 4, and that is what the fraction 3/4 means. Picture it: cut each pizza into quarters and give everyone one quarter from each pizza, three quarters each.",
    hints: ["Sharing is dividing.", "Write the division as a fraction: what is shared over how many share it."],
  }),
  written({
    id: "fr-improper",
    concept: "num.fractions",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 30,
    slot: "fr-improper",
    prompt: "Which mixed number is $\\tfrac{17}{5}$?",
    question: { kind: "choice", options: ["3 and 2/5", "2 and 3/5", "3 and 1/5", "5 and 2/3"] },
    key: { kind: "choice", correct: 0, options: 4 },
    explanation:
      "Divide 17 by 5: 17 = 3 × 5 + 2. So 17/5 is 3 whole ones and 2 fifths left over, 3 and 2/5. The quotient is the whole part and the remainder sits over the divisor.",
    hints: ["Divide 17 by 5 with remainder.", "The quotient is the whole part; the remainder goes over 5."],
  }),
  written({
    id: "fr-missing",
    concept: "num.equivalent-fractions",
    mode: "fluency",
    difficulty: -1,
    seconds: 30,
    slot: "fr-missing",
    prompt: "Fill the gap: $\\tfrac{3}{5} = \\tfrac{?}{40}$.",
    question: { kind: "number" },
    key: { kind: "number", value: 24 },
    wrong: ["38", "8", "15"],
    explanation:
      "To turn the denominator 5 into 40 you multiply by 8. Multiply the numerator by the same 8 and the value stays the same: 3/5 = 24/40.",
    hints: ["What do you multiply 5 by to get 40?", "Do the same to the numerator."],
  }),
  written({
    id: "fr-simplify",
    concept: "num.equivalent-fractions",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "fr-simplify",
    prompt: "Write $\\tfrac{84}{126}$ in its simplest form.",
    question: { kind: "expression" },
    key: { kind: "expression", expected: "\\frac{2}{3}", form: "fraction" },
    wrong: ["\\frac{14}{21}", "\\frac{3}{2}", "\\frac{1}{3}"],
    explanation:
      "84 = 2² × 3 × 7 and 126 = 2 × 3² × 7, so gcd(84, 126) = 2 × 3 × 7 = 42. Divide both by 42: 84/126 = 2/3.",
    hints: ["Factorise 84 and 126 into primes.", "Their gcd is the product of the primes they share."],
  }),
  written({
    id: "fr-coprime",
    concept: "num.equivalent-fractions",
    mode: "reasoning",
    seconds: 75,
    difficulty: 0.5,
    slot: "fr-simplify",
    prompt:
      "After you divide a numerator and a denominator by their gcd, what is the gcd of the two new numbers? (This is why the gcd always lands on the simplest form in one step.)",
    question: { kind: "number" },
    key: { kind: "number", value: 1 },
    explanation:
      "Dividing by the gcd takes out every prime factor the two numbers share. Nothing shared is left, so the new numerator and denominator have gcd 1, and no further simplifying is possible.",
    hints: ["Which prime factors did dividing by the gcd remove?", "Are any shared factors left?"],
  }),
  written({
    id: "fr-lcm",
    concept: "num.lcm",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "fr-lcm",
    prompt:
      "Two training jobs start together. One saves a checkpoint every 12 minutes and the other every 18 minutes. After how many minutes do they next save at the same moment?",
    question: { kind: "number" },
    key: { kind: "number", value: 36 },
    wrong: ["216", "6", "72"],
    explanation:
      "The jobs checkpoint together at times that are multiples of both 12 and 18. The multiples of 18 are 18, 36, 54 and so on, and the first that 12 also divides is 36. That is lcm(12, 18).",
    hints: ["List the multiples of 18.", "Which is the first one that 12 also divides?"],
  }),
  written({
    id: "fr-lcm-primes",
    concept: "num.lcm",
    mode: "reasoning",
    seconds: 75,
    difficulty: 0.5,
    slot: "fr-lcm",
    prompt: "What is $\\operatorname{lcm}(84, 120)$?",
    question: { kind: "number" },
    key: { kind: "number", value: 840 },
    explanation:
      "84 = 2² × 3 × 7 and 120 = 2³ × 3 × 5. Take every prime at its highest power in either: 2³ × 3 × 5 × 7 = 840. Check: gcd × lcm = 12 × 840 = 10,080 = 84 × 120.",
    hints: ["84 = 2² × 3 × 7. Factorise 120.", "Take each prime at its highest power in either number."],
  }),
  written({
    id: "fr-compare",
    concept: "num.lcm",
    mode: "fluency",
    difficulty: 0,
    seconds: 40,
    slot: "fr-lcm",
    prompt: "Which is larger, $\\tfrac{5}{8}$ or $\\tfrac{7}{12}$?",
    question: { kind: "choice", options: ["5/8", "7/12", "They are equal"] },
    key: { kind: "choice", correct: 0, options: 3 },
    explanation: "lcm(8, 12) = 24. 5/8 = 15/24 and 7/12 = 14/24, so 5/8 is larger, by 1/24.",
    hints: ["The lcm of 8 and 12 is 24.", "Rename both fractions over 24."],
  }),
  written({
    id: "fr-order",
    concept: "num.lcm",
    mode: "reasoning",
    seconds: 105,
    difficulty: 0.5,
    slot: "fr-order",
    version: "2",
    prompt:
      "Put $\\tfrac{2}{3}$, $\\tfrac{5}{8}$ and $\\tfrac{7}{10}$ in order, from smallest to largest. Which one is in the middle?",
    question: { kind: "expression" },
    key: { kind: "expression", expected: "\\frac{2}{3}", form: "fraction" },
    explanation:
      "lcm(3, 8, 10) = 120. 2/3 = 80/120, 5/8 = 75/120 and 7/10 = 84/120. In order from smallest: 5/8, 2/3, 7/10.",
    hints: ["The lcm of 3, 8 and 10 is 120.", "Rename all three over 120, then compare numerators."],
  }),
  written({
    id: "fr-python",
    concept: "num.fractions",
    mode: "reasoning",
    seconds: 60,
    difficulty: 0,
    slot: "fr-python",
    version: "2",
    prompt: "This line compares $\\tfrac{11}{15}$ with $\\tfrac{8}{11}$ by cross-multiplying. What does it print?",
    question: {
      kind: "output",
      code: `print(11 * 11 > 8 * 15)
`,
    },
    key: { kind: "output", expected: "True" },
    explanation:
      "Over the common denominator 15 × 11 = 165, 11/15 = 121/165 and 8/11 = 120/165. The code compares just those numerators: 11 × 11 = 121 and 8 × 15 = 120. 121 > 120, so it prints True: 11/15 is larger, by only 1/165.",
    hints: ["Work out each product.", "Which fraction does each product stand for?"],
  }),
  written({
    id: "fr-proof-cross",
    concept: "num.equivalent-fractions",
    mode: "reasoning",
    difficulty: 1.1,
    slot: "fr-python",
    ...proof(
      "Let $b$ and $d$ be positive whole numbers. Prove that $\\frac{a}{b} < \\frac{c}{d}$ exactly when $ad < cb$.",
      {
        rubric: [
          {
            criterion: "strategy",
            guide:
              "Renames both fractions over the common denominator $bd$ with equivalent fractions: $\\frac{a}{b} = \\frac{ad}{bd}$ and $\\frac{c}{d} = \\frac{cb}{bd}$.",
          },
          {
            criterion: "justified",
            guide:
              "Says why, over the same positive denominator, the fraction with the bigger numerator is the bigger one, and that $bd$ is positive because $b$ and $d$ are.",
          },
          {
            criterion: "cases",
            guide:
              'Proves both directions of "exactly when", or argues with statements each of which holds exactly when the next does.',
          },
        ],
        solution: [
          "Since $b$ and $d$ are positive, $bd$ is positive, so it can serve as a common denominator.",
          "By equivalent fractions, $\\frac{a}{b} = \\frac{a \\times d}{b \\times d}$ and $\\frac{c}{d} = \\frac{c \\times b}{d \\times b} = \\frac{cb}{bd}$.",
          "Over the same positive denominator the pieces are the same size, so the fraction with more pieces is the bigger one, and the one with fewer is the smaller.",
          "So $\\frac{ad}{bd} < \\frac{cb}{bd}$ exactly when $ad < cb$.",
          "These are the same numbers as $\\frac{a}{b}$ and $\\frac{c}{d}$, so $\\frac{a}{b} < \\frac{c}{d}$ exactly when $ad < cb$, in both directions.",
        ].join("\n"),
        alternatives: [
          "Multiply both sides of the inequality by the positive number $bd$, which keeps the order, and divide back by it for the other direction.",
        ],
        anchors: [
          {
            label: "complete",
            answer: [
              "$bd > 0$, so rename over $bd$: $\\frac{a}{b} = \\frac{ad}{bd}$ and $\\frac{c}{d} = \\frac{cb}{bd}$.",
              "With the same positive denominator, one fraction is smaller exactly when its numerator is smaller.",
              "So $\\frac{a}{b} < \\frac{c}{d}$ exactly when $ad < cb$.",
            ].join("\n"),
            scores: { strategy: 2, justified: 2, cases: 2 },
            failsAt: null,
          },
          {
            label: "one direction only",
            answer:
              "Over $bd$, the fractions are $\\frac{ad}{bd}$ and $\\frac{cb}{bd}$.\nIf $ad < cb$, the first has fewer pieces of the same size, so $\\frac{a}{b} < \\frac{c}{d}$.",
            scores: { strategy: 2, justified: 1, cases: 0 },
            failsAt: 2,
            failure: "missing-case",
          },
          {
            label: "multiplies across without a reason",
            answer: "Multiply both sides of $\\frac{a}{b} < \\frac{c}{d}$ by $b$ and by $d$.\nThat gives $ad < cb$.",
            scores: { strategy: 1, justified: 0, cases: 0 },
            failsAt: 1,
            failure: "unjustified-step",
          },
        ],
        hints: [
          "Rename both fractions over the denominator b × d.",
          "With the same denominator, how do you compare two fractions?",
          "Exactly when means two directions. Does your argument work both ways?",
        ],
      },
    ),
  }),
  written({
    id: "fr-proof-mixed",
    concept: "num.fractions",
    mode: "reasoning",
    difficulty: 1.2,
    slot: "fr-improper",
    ...proof(
      "Let $n$ and $d$ be whole numbers with $d \\ge 1$, and let $n = qd + r$ with $0 \\le r < d$, by the division theorem. Prove that $\\tfrac{n}{d} = q + \\tfrac{r}{d}$, and that $q \\le \\tfrac{n}{d} < q + 1$, so $q$ is the whole part of the mixed number.",
      {
        rubric: [
          {
            criterion: "justified",
            guide:
              "Shows $\\tfrac{n}{d} = q + \\tfrac{r}{d}$: by sharing $qd + r$ things equally among $d$, each getting $q$ and a $d$th share of the $r$ left over, or by checking $d \\times \\big(q + \\tfrac{r}{d}\\big) = qd + r = n$.",
          },
          {
            criterion: "definitions",
            guide: "Uses that $\\tfrac{r}{d}$ means $r \\div d$, so $0 \\le r < d$ gives $0 \\le \\tfrac{r}{d} < 1$.",
          },
          {
            criterion: "conclusion",
            guide: "Adds $q$ to get $q \\le \\tfrac{n}{d} < q + 1$, so $q$ is the whole part.",
          },
        ],
        solution: [
          "A fraction is a division: $\\tfrac{n}{d}$ is $n$ shared equally into $d$ parts.",
          "Share $n = qd + r$ things among $d$: the $qd$ things give each part $q$, and the $r$ left over give each part $\\tfrac{r}{d}$ more. So $\\tfrac{n}{d} = q + \\tfrac{r}{d}$.",
          "As a check, $d \\times \\big(q + \\tfrac{r}{d}\\big) = qd + r = n$.",
          "Since $0 \\le r < d$, sharing $r$ into $d$ parts gives at least 0 and less than 1 each: $0 \\le \\tfrac{r}{d} < 1$.",
          "Adding $q$, $q \\le \\tfrac{n}{d} < q + 1$, so $q$ is the whole part of the mixed number.",
        ].join("\n"),
        anchors: [
          {
            label: "complete",
            answer: [
              "$\\tfrac{n}{d} = \\tfrac{qd + r}{d}$: sharing $qd$ among $d$ gives $q$ each, and the $r$ left gives $\\tfrac{r}{d}$ each, so $\\tfrac{n}{d} = q + \\tfrac{r}{d}$.",
              "$0 \\le r < d$ means $0 \\le \\tfrac{r}{d} < 1$.",
              "So $q \\le \\tfrac{n}{d} < q + 1$.",
            ].join("\n"),
            scores: { justified: 2, definitions: 2, conclusion: 2 },
            failsAt: null,
          },
          {
            label: "assumes the split",
            answer:
              "The whole part of $\\tfrac{n}{d}$ is $q$ and what is left is $\\tfrac{r}{d}$.\nSo $\\tfrac{n}{d} = q + \\tfrac{r}{d}$ and $q \\le \\tfrac{n}{d} < q + 1$.",
            scores: { justified: 0, definitions: 0, conclusion: 1 },
            failsAt: 1,
            failure: "circular-step",
          },
          {
            label: "one example",
            answer:
              "$\\tfrac{7}{2} = 3 + \\tfrac{1}{2}$, since $7 = 3 \\times 2 + 1$, and $3 \\le 3.5 < 4$.\nSo every fraction works the same way.",
            scores: { justified: 0, definitions: 0, conclusion: 1 },
            failsAt: 2,
            failure: "quantifier-slip",
          },
        ],
        hints: [
          "A fraction is a division. Share qd + r things equally among d.",
          "How much does each part get from the qd, and how much from the r left over?",
          "What does 0 ≤ r < d tell you about r over d?",
        ],
      },
    ),
  }),
  written({
    id: "fr-proof-lcm-divides",
    concept: "num.lcm",
    mode: "reasoning",
    difficulty: 1.4,
    slot: "fr-lcm",
    ...proof(
      "Let $a$ and $b$ be whole numbers greater than 0, and $L = \\operatorname{lcm}(a, b)$. Prove that every common multiple of $a$ and $b$ is a multiple of $L$.",
      {
        rubric: [
          {
            criterion: "strategy",
            guide: "Divides a common multiple $m$ by $L$ with the division theorem: $m = qL + r$ with $0 \\le r < L$.",
          },
          {
            criterion: "justified",
            guide:
              "Shows $r = m - qL$ is a common multiple of $a$ and $b$: $m$ and $qL$ are both multiples of $a$, so their difference is, and the same for $b$.",
          },
          {
            criterion: "cases",
            guide:
              "Rules out $0 < r < L$: $r$ would then be a positive common multiple smaller than the lowest one, $L$. So $r = 0$.",
          },
          {
            criterion: "conclusion",
            guide: "Concludes $m = qL$, a multiple of $L$.",
          },
        ],
        solution: [
          "Let $m$ be a common multiple of $a$ and $b$. By the division theorem, $m = qL + r$ with $0 \\le r < L$.",
          "Then $r = m - qL$. Since $a$ divides $m$ and $a$ divides $L$, write $m = sa$ and $L = ta$; then $r = (s - qt)a$, a multiple of $a$. In the same way $r$ is a multiple of $b$.",
          "If $r > 0$, it would be a positive common multiple of $a$ and $b$ smaller than $L$, which is impossible, since $L$ is the smallest.",
          "So $r = 0$, and $m = qL$ is a multiple of $L$.",
        ].join("\n"),
        alternatives: [
          "By prime factors: a common multiple of $a$ and $b$ has every prime of $a$ and of $b$ to at least the higher of its two powers, which is its power in $L$, so by unique factorisation $L$ divides it.",
        ],
        anchors: [
          {
            label: "complete",
            answer: [
              "Take a common multiple $m$ and write $m = qL + r$ with $0 \\le r < L$.",
              "$a$ divides $m$ and $qL$, so it divides $r = m - qL$; so does $b$.",
              "If $r > 0$ it would be a common multiple below $L$, the lowest, which cannot be. So $r = 0$ and $m = qL$.",
            ].join("\n"),
            scores: { strategy: 2, justified: 2, cases: 2, conclusion: 2 },
            failsAt: null,
          },
          {
            label: "assumes the remainder is 0",
            answer:
              "Write $m = qL + r$ with $0 \\le r < L$.\nThe remainder is 0, because $L$ divides $m$.\nSo $m$ is a multiple of $L$.",
            scores: { strategy: 2, justified: 0, cases: 0, conclusion: 1 },
            failsAt: 2,
            failure: "circular-step",
          },
          {
            label: "one example",
            answer:
              "$\\operatorname{lcm}(4, 6) = 12$, and the common multiples 12, 24 and 36 are all multiples of 12.\nSo it always holds.",
            scores: { strategy: 0, justified: 0, cases: 0, conclusion: 1 },
            failsAt: 2,
            failure: "quantifier-slip",
          },
        ],
        hints: [
          "Divide the common multiple by L with the division theorem.",
          "Is the remainder a multiple of a? Of b?",
          "L is the lowest positive common multiple. What does that say about a remainder smaller than L?",
        ],
      },
    ),
  }),
];
