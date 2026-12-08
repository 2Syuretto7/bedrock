import "server-only";
import { proof } from "@/content/make";
import { written } from "@/engine/learn/items";

const MATH = "__import__('math')";

/** The questions written for Bézout and congruences, each served as written. */
export const questions = [
  // Bézout's identity.
  written({
    id: "bz-smallest",
    concept: "dm.bezout",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 40,
    slot: "bz-combos",
    prompt: "What is the smallest positive number of the form $84x + 30y$, with $x$ and $y$ integers?",
    question: { kind: "number" },
    key: { kind: "number", value: 6 },
    wrong: ["1", "30", "2"],
    explanation:
      "The smallest positive linear combination of 84 and 30 is their greatest common divisor, gcd(84, 30) = 6: for example 6 = 84 × (−1) + 30 × 3.",
    hints: [
      "Which number does every combination of 84 and 30 have to be a multiple of?",
      "Bézout says that number is itself a combination.",
    ],
    check: "min(84 * x + 30 * y for x in range(-60, 61) for y in range(-60, 61) if 84 * x + 30 * y > 0)",
  }),
  written({
    id: "bz-partner",
    concept: "dm.bezout",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "bz-combos",
    prompt: "$1 = 17x + 5y$ with $x = -2$. What is $y$?",
    question: { kind: "number" },
    key: { kind: "number", value: 7 },
    wrong: ["-7", "3", "6"],
    explanation: "17 × (−2) = −34, so 5y = 1 + 34 = 35 and y = 7.",
    hints: ["Work out 17x first.", "Then 5y is what is left to make 1."],
    check: "(1 - 17 * -2) // 5",
  }),
  written({
    id: "bz-reachable",
    concept: "dm.bezout",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "bz-combos",
    prompt: "How many of the numbers $1, 2, \\dots, 50$ can be written as $12x + 20y$ with $x$ and $y$ integers?",
    question: { kind: "number" },
    key: { kind: "number", value: 12 },
    wrong: ["4", "2", "25"],
    explanation:
      "The combinations of 12 and 20 are exactly the multiples of gcd(12, 20) = 4. From 1 to 50 there are 12 of them: 4, 8, …, 48.",
    hints: [
      "Every combination is a multiple of the greatest common divisor.",
      "And every multiple of it is a combination.",
    ],
    check: "len({12 * x + 20 * y for x in range(-30, 31) for y in range(-30, 31)} & set(range(1, 51)))",
  }),
  written({
    id: "bz-lemma-count",
    concept: "dm.bezout",
    mode: "fluency",
    difficulty: 0.5,
    seconds: 50,
    slot: "bz-lemma",
    prompt: "For how many whole numbers $m$ from 1 to 50 does 10 divide $6m$?",
    question: { kind: "number" },
    key: { kind: "number", value: 10 },
    wrong: ["5", "25", "8"],
    explanation:
      "10 divides 6m exactly when 5 divides 3m, dividing both by gcd(10, 6) = 2. As gcd(5, 3) = 1, Euclid's lemma says that is exactly when 5 divides m: m = 5, 10, …, 50, ten of them.",
    hints: ["Take out the common factor of 10 and 6 first.", "Then 5 divides 3m: what does Euclid's lemma say?"],
    check: "sum(1 for m in range(1, 51) if 6 * m % 10 == 0)",
  }),
  written({
    id: "bz-sum-xy",
    concept: "dm.bezout",
    mode: "fluency",
    difficulty: 0.5,
    seconds: 55,
    slot: "bz-combos",
    prompt: "$1 = 13x + 8y$ has exactly one solution in integers with $0 < x < 8$. What is $x + y$?",
    question: { kind: "number" },
    key: { kind: "number", value: -3 },
    wrong: ["3", "-2", "13"],
    explanation:
      "x must make 13x leave 1 on division by 8, and x = 5 does: 65 = 8 × 8 + 1. Then 8y = 1 − 65 = −64, so y = −8, and x + y = −3.",
    hints: ["13x − 1 must be a multiple of 8.", "Try x = 1 to 7."],
    check: "next(x + (1 - 13 * x) // 8 for x in range(1, 8) if (1 - 13 * x) % 8 == 0)",
  }),
  written({
    id: "bz-find-y",
    concept: "dm.bezout",
    mode: "reasoning",
    difficulty: 1,
    seconds: 120,
    slot: "bz-combos",
    prompt: "Find integers with $1 = 31x + 22y$ and $0 < x < 22$. What is $y$?",
    question: { kind: "number" },
    key: { kind: "number", value: -7 },
    explanation:
      "Euclid: 31 = 22 + 9, 22 = 2 × 9 + 4, 9 = 2 × 4 + 1. Back up: 1 = 9 − 2 × 4 = 9 − 2(22 − 2 × 9) = 5 × 9 − 2 × 22 = 5(31 − 22) − 2 × 22 = 5 × 31 − 7 × 22. So x = 5 and y = −7.",
    hints: ["Run Euclid's algorithm on 31 and 22.", "Then work back up, writing each remainder in terms of 31 and 22."],
    check: "next((1 - 31 * x) // 22 for x in range(1, 22) if (1 - 31 * x) % 22 == 0)",
  }),
  written({
    id: "bz-scale",
    concept: "dm.bezout",
    mode: "reasoning",
    difficulty: 1,
    seconds: 90,
    slot: "bz-lemma",
    prompt:
      "$x = 4$, $y = -3$ solves $7x + 9y = 1$. What is the smallest positive $x$ in a solution of $7x + 9y = 5$ in integers?",
    question: { kind: "number" },
    key: { kind: "number", value: 2 },
    explanation:
      "Multiplying by 5, x = 20 and y = −15 solve 7x + 9y = 5. Adding 9 to x and taking 7 from y keeps the sum, so the solutions have x = 20 + 9k, and the smallest positive is 20 − 18 = 2, with y = −1.",
    hints: ["Scale the solution you have.", "How can x change while 7x + 9y stays the same?"],
    check: "next(x for x in range(1, 20) if (5 - 7 * x) % 9 == 0)",
  }),
  written({
    id: "bz-prove-product",
    concept: "dm.bezout",
    mode: "reasoning",
    difficulty: 1,
    slot: "cg-prove",
    ...proof("Prove that if $\\gcd(a, n) = 1$ and $\\gcd(b, n) = 1$, then $\\gcd(ab, n) = 1$.", {
      rubric: [
        {
          criterion: "strategy",
          guide:
            "Uses Bézout's identity: writes 1 = ax + ny and 1 = bu + nv for some integers x, y, u and v, or argues through a prime dividing both ab and n with Euclid's lemma.",
          concepts: ["dm.bezout"],
        },
        {
          criterion: "justified",
          guide:
            "Multiplies the two combinations correctly, 1 = ab(xu) + n(axv + ybu + ynv), or applies Euclid's lemma correctly, so that 1 is a combination of ab and n.",
          concepts: ["dm.bezout", "alg.expand"],
        },
        {
          criterion: "conclusion",
          guide:
            "Concludes that any common divisor of ab and n divides 1, so gcd(ab, n) = 1, saying why a combination equal to 1 gives this.",
          concepts: ["dm.bezout"],
        },
      ],
      solution: [
        "As $\\gcd(a, n) = 1$, Bézout's identity gives integers $x, y$ with $ax + ny = 1$. As $\\gcd(b, n) = 1$, it gives $u, v$ with $bu + nv = 1$.",
        "Multiplying, $1 = (ax + ny)(bu + nv) = ab(xu) + n(axv + ybu + ynv)$.",
        "So 1 is a linear combination of $ab$ and $n$. A common divisor of $ab$ and $n$ divides every such combination, so it divides 1. Hence $\\gcd(ab, n) = 1$.",
      ].join("\n"),
      anchors: [
        {
          label: "complete",
          answer: [
            "gcd(a, n) = 1, so by Bézout ax + ny = 1 for some integers x and y. Likewise bu + nv = 1.",
            "Multiply: 1 = (ax + ny)(bu + nv) = ab·xu + n(axv + ybu + ynv).",
            "So 1 is a combination of ab and n. Any common divisor of ab and n divides this combination, so divides 1, and gcd(ab, n) = 1.",
          ].join("\n"),
          scores: { strategy: 2, justified: 2, conclusion: 2 },
          failsAt: null,
        },
        {
          label: "brief but right",
          answer: [
            "1 = ax + ny and 1 = bu + nv by Bézout.",
            "Their product is 1 = ab(xu) + n(axv + buy + nyv), a combination of ab and n.",
            "So gcd(ab, n) = 1.",
          ].join("\n"),
          scores: { strategy: 2, justified: 2, conclusion: 1 },
          failsAt: null,
        },
        {
          label: "assumes gcd multiplies",
          answer: ["gcd(ab, n) = gcd(a, n) × gcd(b, n).", "Both are 1, so gcd(ab, n) = 1 × 1 = 1."].join("\n"),
          scores: { strategy: 0, justified: 0, conclusion: 1 },
          failsAt: 1,
          failure: "unjustified-step",
        },
        {
          label: "one example",
          answer: [
            "Take a = 2, b = 3 and n = 5. Then gcd(2, 5) = 1 and gcd(3, 5) = 1.",
            "And gcd(6, 5) = 1.",
            "So it is true.",
          ].join("\n"),
          scores: { strategy: 0, justified: 0, conclusion: 0 },
          failsAt: 3,
          failure: "quantifier-slip",
        },
      ],
      hints: ["Write each gcd of 1 as a combination.", "What do you get when you multiply the two combinations?"],
    }),
  }),

  // Congruences.
  written({
    id: "cg-power",
    concept: "dm.congruences",
    mode: "fluency",
    difficulty: 0,
    seconds: 50,
    slot: "cg-arith",
    prompt: "What is the remainder when $3^{100}$ is divided by 7?",
    question: { kind: "number" },
    key: { kind: "number", value: 4 },
    wrong: ["3", "1", "2"],
    explanation: "3⁶ = 729 ≡ 1 (mod 7), and 100 = 6 × 16 + 4, so 3¹⁰⁰ ≡ 1¹⁶ × 3⁴ = 81 ≡ 4 (mod 7).",
    hints: ["Find a power of 3 that is congruent to 1 modulo 7.", "Then write 100 in terms of it."],
    check: "pow(3, 100, 7)",
  }),
  written({
    id: "cg-last-digit",
    concept: "dm.congruences",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "cg-arith",
    prompt: "What is the last digit of $7^{2026}$?",
    question: { kind: "number" },
    key: { kind: "number", value: 9 },
    wrong: ["7", "3", "1"],
    explanation:
      "The last digit is the remainder modulo 10. 7⁴ = 2401 ≡ 1 (mod 10), and 2026 = 4 × 506 + 2, so 7²⁰²⁶ ≡ 7² = 49 ≡ 9.",
    hints: ["The last digit is the number modulo 10.", "The last digits of 7, 7², 7³, … repeat."],
    check: "pow(7, 2026, 10)",
  }),
  written({
    id: "cg-inverse",
    concept: "dm.congruences",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "cg-inverse",
    prompt: "What is the inverse of 5 modulo 17, as a number from 1 to 16?",
    question: { kind: "number" },
    key: { kind: "number", value: 7 },
    wrong: ["12", "5", "3"],
    explanation: "5 × 7 = 35 = 2 × 17 + 1, so 5 × 7 ≡ 1 (mod 17).",
    hints: ["Look for a multiple of 5 that is one more than a multiple of 17.", "Try 18, 35, 52, …"],
    check: "pow(5, -1, 17)",
  }),
  written({
    id: "cg-units",
    concept: "dm.congruences",
    mode: "fluency",
    difficulty: 0.5,
    seconds: 50,
    slot: "cg-inverse",
    prompt: "How many of the numbers $1, 2, \\dots, 20$ have an inverse modulo 21?",
    question: { kind: "number" },
    key: { kind: "number", value: 12 },
    wrong: ["20", "6", "14"],
    explanation:
      "A number has an inverse modulo 21 exactly when it is coprime to 21 = 3 × 7. Of 1 to 20, 6 are multiples of 3 and 2 are multiples of 7, none both, which leaves 20 − 8 = 12.",
    hints: ["Which numbers have inverses modulo n?", "Count those sharing a factor with 21, and take them away."],
    check: `sum(1 for a in range(1, 21) if ${MATH}.gcd(a, 21) == 1)`,
  }),
  written({
    id: "cg-solve",
    concept: "dm.congruences",
    mode: "fluency",
    difficulty: 0,
    seconds: 50,
    slot: "cg-inverse",
    prompt: "Solve $3x \\equiv 5 \\pmod{8}$, giving $x$ from 0 to 7.",
    question: { kind: "number" },
    key: { kind: "number", value: 7 },
    wrong: ["5", "1", "3"],
    explanation:
      "3 × 3 = 9 ≡ 1 (mod 8), so 3 is its own inverse modulo 8, and x ≡ 3 × 5 = 15 ≡ 7. Check: 3 × 7 = 21 = 2 × 8 + 5.",
    hints: ["Find the inverse of 3 modulo 8.", "Multiply both sides by it."],
    check: "next(x for x in range(8) if 3 * x % 8 == 5)",
  }),
  written({
    id: "cg-count-solutions",
    concept: "dm.congruences",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 90,
    slot: "cg-inverse",
    prompt: "How many whole numbers $x$ from 0 to 99 satisfy $15x \\equiv 35 \\pmod{100}$?",
    question: { kind: "number" },
    key: { kind: "number", value: 5 },
    explanation:
      "gcd(15, 100) = 5, which divides 35, so there are 5 solutions modulo 100. Dividing through, 3x ≡ 7 (mod 20), whose one solution x ≡ 9 gives 9, 29, 49, 69 and 89.",
    hints: ["Work out d = gcd(15, 100).", "Does d divide 35? Then how many solutions are there?"],
    check: "sum(1 for x in range(100) if 15 * x % 100 == 35)",
  }),
  written({
    id: "cg-three-clocks",
    concept: "dm.congruences",
    mode: "reasoning",
    difficulty: 1,
    seconds: 150,
    slot: "cg-inverse",
    prompt:
      "What is the smallest positive $x$ with $x \\equiv 2 \\pmod{3}$, $x \\equiv 3 \\pmod{5}$ and $x \\equiv 2 \\pmod{7}$?",
    question: { kind: "number" },
    key: { kind: "number", value: 23 },
    explanation:
      "x = 2 + 3k. Then 2 + 3k ≡ 3 (mod 5) gives 3k ≡ 1, so k ≡ 2 (mod 5) and x = 8 + 15m. Then 8 + 15m ≡ 2 (mod 7) gives 1 + m ≡ 2, so m ≡ 1 and x = 23.",
    hints: [
      "Write the numbers that satisfy the first congruence as 2 + 3k.",
      "Put that into the second, and solve for k modulo 5.",
    ],
    check: "next(x for x in range(1, 200) if x % 3 == 2 and x % 5 == 3 and x % 7 == 2)",
  }),
  written({
    id: "cg-prove-power",
    concept: "dm.congruences",
    mode: "reasoning",
    difficulty: 1,
    slot: "cg-prove",
    ...proof(
      "Prove by induction that if $a \\equiv b \\pmod{n}$, then $a^k \\equiv b^k \\pmod{n}$ for every whole number $k \\ge 1$.",
      {
        rubric: [
          {
            criterion: "cases",
            guide: "Proves the base case k = 1, which is the assumption a ≡ b (mod n), and the inductive step.",
            concepts: ["dm.induction"],
          },
          {
            criterion: "strategy",
            guide:
              "In the step, writes a^(k+1) as a^k · a and b^(k+1) as b^k · b, so as to use the hypothesis a^k ≡ b^k together with a ≡ b.",
            concepts: ["dm.induction", "dm.congruences"],
          },
          {
            criterion: "justified",
            guide:
              "Justifies a^k · a ≡ b^k · b (mod n) by the rule that congruences multiply, or by a^(k+1) − b^(k+1) = a^k(a − b) + b(a^k − b^k), whose two terms are multiples of n.",
            concepts: ["dm.congruences"],
          },
          {
            criterion: "conclusion",
            guide: "Concludes, by induction, that a^k ≡ b^k (mod n) for every k ≥ 1.",
          },
        ],
        solution: [
          "Base case, $k = 1$: $a^1 \\equiv b^1 \\pmod{n}$ is the assumption.",
          "Inductive step: suppose $a^k \\equiv b^k \\pmod{n}$ for some $k \\ge 1$. Also $a \\equiv b \\pmod{n}$, and congruences multiply, so $a^k \\cdot a \\equiv b^k \\cdot b$, that is $a^{k+1} \\equiv b^{k+1} \\pmod{n}$.",
          "Directly: $a^{k+1} - b^{k+1} = a^k(a - b) + b(a^k - b^k)$, and $n$ divides both $a - b$ and $a^k - b^k$.",
          "By induction, $a^k \\equiv b^k \\pmod{n}$ for every $k \\ge 1$.",
        ].join("\n"),
        anchors: [
          {
            label: "complete",
            answer: [
              "Base: k = 1 is a ≡ b (mod n), which is given.",
              "Step: assume a^k ≡ b^k (mod n). We also have a ≡ b (mod n).",
              "Multiplying two congruences gives a congruence, so a^k · a ≡ b^k · b, which is a^(k+1) ≡ b^(k+1) (mod n).",
              "By induction it holds for every k ≥ 1.",
            ].join("\n"),
            scores: { cases: 2, strategy: 2, justified: 2, conclusion: 2 },
            failsAt: null,
          },
          {
            label: "by the identity",
            answer: [
              "For k = 1 it is the assumption.",
              "If n divides a^k − b^k, then a^(k+1) − b^(k+1) = a^k(a − b) + b(a^k − b^k).",
              "n divides a − b and a^k − b^k, so it divides both terms and their sum.",
              "So the claim passes from k to k + 1, and holds for all k ≥ 1 by induction.",
            ].join("\n"),
            scores: { cases: 2, strategy: 2, justified: 2, conclusion: 2 },
            failsAt: null,
          },
          {
            label: "no base case",
            answer: [
              "Assume a^k ≡ b^k (mod n).",
              "Then a^(k+1) = a^k · a ≡ b^k · b = b^(k+1), multiplying by a ≡ b.",
              "So it is true for every k.",
            ].join("\n"),
            scores: { cases: 0, strategy: 2, justified: 2, conclusion: 0 },
            failsAt: 3,
            failure: "missing-case",
          },
          {
            label: "false algebra",
            answer: [
              "Base: k = 1 is given.",
              "Step: a^(k+1) − b^(k+1) = (a − b)^(k+1), which is a multiple of n since a − b is.",
              "So a^(k+1) ≡ b^(k+1) and by induction the claim holds.",
            ].join("\n"),
            scores: { cases: 2, strategy: 1, justified: 0, conclusion: 0 },
            failsAt: 2,
            failure: "unjustified-step",
          },
        ],
        hints: ["What is the case k = 1?", "Write a^(k+1) as a^k times a."],
      },
    ),
  }),
];
