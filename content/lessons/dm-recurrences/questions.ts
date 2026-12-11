import "server-only";
import { proof } from "@/content/make";
import { written } from "@/engine/learn/items";

/** A recurrence's term in Python, by its rule from its first terms. */
const TERM = (first: string, rule: string, n: number) =>
  `(lambda f: f(f, ${n}))(lambda f, n: ${first} if n == 0 else ${rule})`;

/** The questions written for Recurrences, each served as written. */
export const questions = [
  // Unrolling.
  written({
    id: "si-doubling",
    concept: "dm.unrolling",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 40,
    slot: "ur-unroll",
    prompt: "A sequence has $a_0 = 1$ and $a_n = 2a_{n-1} + 1$ for $n \\ge 1$. What is $a_5$?",
    question: { kind: "number" },
    key: { kind: "number", value: 63 },
    wrong: ["31", "32", "64"],
    explanation:
      "Unrolling gives aₙ = 2ⁿa₀ + (2ⁿ⁻¹ + ⋯ + 2 + 1) = 2ⁿ + 2ⁿ − 1 = 2ⁿ⁺¹ − 1, so a₅ = 63. The terms are 1, 3, 7, 15, 31, 63.",
    hints: ["Work out a₁, a₂, … in turn, or unroll.", "Do you see a pattern in the terms?"],
    check: "(lambda f: f(f, 5))(lambda f, n: 1 if n == 0 else 2 * f(f, n - 1) + 1)",
  }),
  written({
    id: "ur-hanoi-moves",
    concept: "dm.unrolling",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 35,
    slot: "ur-unroll",
    prompt:
      "The towers of Hanoi take $H_0 = 0$ and $H_n = 2H_{n-1} + 1$ moves for a tower of $n$ discs. How many moves does a tower of 10 discs take?",
    question: { kind: "number" },
    key: { kind: "number", value: 1023 },
    wrong: ["1024", "2047", "511"],
    explanation: "Unrolling gives Hₙ = 2ⁿ − 1, so 10 discs take 2¹⁰ − 1 = 1023 moves.",
    hints: ["Use the closed form the recurrence unrolls to.", "Check it on n = 1 and n = 2."],
    check: TERM("0", "2 * f(f, n - 1) + 1", 10),
  }),
  written({
    id: "ur-sum-recurrence",
    concept: "dm.unrolling",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "ur-unroll",
    prompt: "$S_0 = 0$ and $S_n = S_{n-1} + 2n - 1$ for $n \\ge 1$. What is $S_{30}$?",
    question: { kind: "number" },
    key: { kind: "number", value: 900 },
    wrong: ["930", "870", "961"],
    explanation: "Unrolling adds up 1 + 3 + 5 + ⋯ + 59, the first 30 odd numbers, so S₃₀ = 30² = 900.",
    hints: ["Unroll: what is added at each step?", "The sum of the first n odd numbers is a square."],
    check: TERM("0", "f(f, n - 1) + 2 * n - 1", 30),
  }),
  written({
    id: "ur-geometric",
    concept: "dm.unrolling",
    mode: "fluency",
    difficulty: 0.5,
    seconds: 45,
    slot: "ur-unroll",
    prompt: "$a_0 = 3$ and $a_n = a_{n-1} + 2^n$ for $n \\ge 1$. What is $a_{10}$?",
    question: { kind: "number" },
    key: { kind: "number", value: 2049 },
    wrong: ["2051", "1027", "2047"],
    explanation: "Unrolling gives aₙ = 3 + (2 + 4 + ⋯ + 2ⁿ) = 3 + (2ⁿ⁺¹ − 2) = 2ⁿ⁺¹ + 1, so a₁₀ = 2¹¹ + 1 = 2049.",
    hints: ["Unroll to a₀ plus a sum of powers of 2.", "2 + 4 + ⋯ + 2ⁿ = 2ⁿ⁺¹ − 2."],
    check: TERM("3", "f(f, n - 1) + 2 ** n", 10),
  }),
  written({
    id: "ur-closed-form",
    concept: "dm.unrolling",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 100,
    slot: "ur-unroll",
    prompt:
      "$a_0 = 5$ and $a_n = 3a_{n-1} - 4$ for $n \\ge 1$. Its closed form is $a_n = A \\cdot 3^n + B$. What is $A$?",
    question: { kind: "number" },
    key: { kind: "number", value: 3 },
    explanation:
      "Unrolling gives aₙ = 3ⁿ·5 − 4(3ⁿ⁻¹ + ⋯ + 3 + 1) = 5·3ⁿ − 2(3ⁿ − 1) = 3·3ⁿ + 2. So A = 3 and B = 2: check a₀ = 3 + 2 = 5 and a₁ = 9 + 2 = 11 = 3·5 − 4.",
    hints: ["Unroll to 3ⁿ·a₀ minus 4 times a geometric series.", "Or: the constant B must satisfy B = 3B − 4."],
    check: "(lambda f: (f(f, 5) - f(f, 4)) // (3 ** 5 - 3 ** 4))(lambda f, n: 5 if n == 0 else 3 * f(f, n - 1) - 4)",
  }),
  written({
    id: "ur-hanoi-variant",
    concept: "dm.unrolling",
    mode: "reasoning",
    difficulty: 1,
    seconds: 120,
    slot: "ur-unroll",
    prompt:
      "In a version of the towers of Hanoi where every disc must pass through the middle peg, a tower of $n$ discs takes $M_0 = 0$ and $M_n = 3M_{n-1} + 2$ moves. How many moves does a tower of 5 discs take?",
    question: { kind: "number" },
    key: { kind: "number", value: 242 },
    explanation:
      "Unrolling gives Mₙ = 2(3ⁿ⁻¹ + ⋯ + 3 + 1) = 3ⁿ − 1, so M₅ = 3⁵ − 1 = 242. The terms run 0, 2, 8, 26, 80, 242.",
    hints: ["Unroll: each step multiplies by 3 and adds 2.", "2(1 + 3 + ⋯ + 3ⁿ⁻¹) = 3ⁿ − 1."],
    check: TERM("0", "3 * f(f, n - 1) + 2", 5),
  }),
  written({
    id: "ur-lines",
    concept: "dm.unrolling",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 100,
    slot: "ur-unroll",
    prompt:
      "$n$ straight lines in the plane, no two parallel and no three through a point, cut it into $L_n$ regions, with $L_0 = 1$ and $L_n = L_{n-1} + n$: the $n$-th line crosses the others at $n - 1$ points and so cuts $n$ regions in two. How many regions do 20 lines make?",
    question: { kind: "number" },
    key: { kind: "number", value: 211 },
    explanation: "Unrolling gives Lₙ = 1 + (1 + 2 + ⋯ + n) = 1 + n(n + 1)/2, so L₂₀ = 1 + 210 = 211.",
    hints: ["Unroll to L₀ plus a sum.", "1 + 2 + ⋯ + n = n(n + 1)/2."],
    check: TERM("1", "f(f, n - 1) + n", 20),
  }),
  written({
    id: "ur-halving-sum",
    concept: "dm.unrolling",
    mode: "reasoning",
    difficulty: 1,
    seconds: 120,
    slot: "ur-divide",
    prompt: "$T(1) = 1$ and $T(n) = 2T(n/2) + 1$ for every power of two $n \\ge 2$. What is $T(2048)$?",
    question: { kind: "number" },
    key: { kind: "number", value: 4095 },
    explanation:
      "Unrolling gives T(n) = 2ᵏT(n/2ᵏ) + (2ᵏ⁻¹ + ⋯ + 2 + 1). With n = 2ᵐ and k = m, that is n·T(1) + (n − 1) = 2n − 1, so T(2048) = 4095.",
    hints: ["Unroll a few steps: what multiplies T, and what piles up?", "Stop when n/2ᵏ = 1."],
    check: "(lambda f: f(f, 2048))(lambda f, n: 1 if n == 1 else 2 * f(f, n // 2) + 1)",
  }),

  // Linear recurrences.
  written({
    id: "si-closed",
    concept: "dm.linear-recurrences",
    mode: "reasoning",
    difficulty: 1,
    seconds: 120,
    slot: "lr-roots",
    prompt: "A sequence has $a_0 = 1$, $a_1 = 3$ and $a_n = 3a_{n-1} - 2a_{n-2}$ for $n \\ge 2$. What is $a_{10}$?",
    question: { kind: "number" },
    key: { kind: "number", value: 2047 },
    explanation:
      "x² = 3x − 2 has roots 1 and 2, so aₙ = A + B·2ⁿ. Then A + B = 1 and A + 2B = 3 give B = 2 and A = −1, so aₙ = 2ⁿ⁺¹ − 1 and a₁₀ = 2¹¹ − 1 = 2047.",
    hints: ["Find the roots of the characteristic equation.", "Fit the closed form to a₀ and a₁, then put n = 10."],
    check: "(lambda f: f(f, 10))(lambda f, n: [1, 3][n] if n < 2 else 3 * f(f, n - 1) - 2 * f(f, n - 2))",
  }),
  written({
    id: "lr-char-eq",
    concept: "dm.linear-recurrences",
    mode: "fluency",
    difficulty: 0,
    seconds: 40,
    slot: "lr-roots",
    prompt: "What is the larger root of the characteristic equation of $a_n = a_{n-1} + 6a_{n-2}$?",
    question: { kind: "number" },
    key: { kind: "number", value: 3 },
    wrong: ["6", "2", "-2"],
    explanation: "The characteristic equation is x² = x + 6, or (x − 3)(x + 2) = 0, with roots 3 and −2.",
    hints: ["Put aₙ = xⁿ and divide by xⁿ⁻².", "Factorise x² − x − 6."],
    check: "max(x for x in range(-20, 21) if x * x == x + 6)",
  }),
  written({
    id: "lr-repeated",
    concept: "dm.linear-recurrences",
    mode: "fluency",
    difficulty: 0.5,
    seconds: 45,
    slot: "lr-roots",
    prompt:
      "$a_n = 4a_{n-1} - 4a_{n-2}$ has the repeated root 2, so $a_n = (A + Bn)2^n$. With $a_0 = 1$ and $a_1 = 4$, what is $a_5$?",
    question: { kind: "number" },
    key: { kind: "number", value: 192 },
    wrong: ["160", "128", "96"],
    explanation:
      "a₀ = A = 1 and a₁ = 2(A + B) = 4 give B = 1, so aₙ = (1 + n)2ⁿ and a₅ = 6 × 32 = 192. The terms run 1, 4, 12, 32, 80, 192.",
    hints: ["Find A from a₀ and B from a₁.", "Or work the terms out from the rule."],
    check: "(lambda f: f(f, 5))(lambda f, n: [1, 4][n] if n < 2 else 4 * f(f, n - 1) - 4 * f(f, n - 2))",
  }),
  written({
    id: "lr-fib-ratio",
    concept: "dm.linear-recurrences",
    mode: "fluency",
    difficulty: 0,
    seconds: 35,
    slot: "lr-roots",
    prompt: "To three decimal places, what number does $F_{n+1}/F_n$ approach as $n$ grows, for the Fibonacci numbers?",
    question: { kind: "number" },
    key: { kind: "number", value: 1.618 },
    wrong: ["0.618", "2", "1.5"],
    explanation: "Fₙ = (φⁿ − ψⁿ)/√5 and ψⁿ shrinks to 0, so the ratio of neighbours approaches φ = (1 + √5)/2 ≈ 1.618.",
    hints: ["Which root of x² = x + 1 is larger in size?", "The smaller root's powers shrink away."],
    check: "round((1 + 5 ** 0.5) / 2, 3)",
  }),
  written({
    id: "lr-binet",
    concept: "dm.linear-recurrences",
    mode: "fluency",
    difficulty: 0.5,
    seconds: 45,
    slot: "lr-roots",
    prompt:
      "$F_n$ is the whole number nearest to $\\varphi^n/\\sqrt5$, where $\\varphi = (1 + \\sqrt5)/2$, with $F_0 = 0$ and $F_1 = 1$. What is $F_{15}$?",
    question: { kind: "number" },
    key: { kind: "number", value: 610 },
    wrong: ["377", "987", "1364"],
    explanation:
      "φ¹⁵ ≈ 1364.0, and 1364.0/√5 ≈ 610.0, so F₁₅ = 610. The ψⁿ/√5 term is smaller than 1/2 in size, which is why rounding works.",
    hints: ["Work out φ¹⁵, then divide by √5.", "Or count up the Fibonacci numbers to F₁₅."],
    check: "round(((1 + 5 ** 0.5) / 2) ** 15 / 5 ** 0.5)",
  }),
  written({
    id: "lr-solve-constants",
    concept: "dm.linear-recurrences",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 120,
    slot: "lr-roots",
    prompt: "$a_0 = 4$, $a_1 = 9$ and $a_n = 5a_{n-1} - 6a_{n-2}$ for $n \\ge 2$. What is $a_{10}$?",
    question: { kind: "number" },
    key: { kind: "number", value: 62121 },
    explanation:
      "x² = 5x − 6 has roots 2 and 3, so aₙ = A·3ⁿ + B·2ⁿ. Then A + B = 4 and 3A + 2B = 9 give A = 1 and B = 3, so a₁₀ = 3¹⁰ + 3·2¹⁰ = 59049 + 3072 = 62121.",
    hints: ["Find the roots of the characteristic equation.", "Fit A and B to a₀ and a₁."],
    check: "(lambda f: f(f, 10))(lambda f, n: [4, 9][n] if n < 2 else 5 * f(f, n - 1) - 6 * f(f, n - 2))",
  }),
  written({
    id: "lr-tilings",
    concept: "dm.linear-recurrences",
    mode: "reasoning",
    difficulty: 1,
    seconds: 150,
    slot: "lr-roots",
    prompt:
      "A 2 by $n$ strip is tiled with 1 by 2 dominoes and 2 by 2 squares. The tilings number $t_1 = 1$, $t_2 = 3$ and $t_n = t_{n-1} + 2t_{n-2}$. Solve the recurrence: how many tilings has a 2 by 20 strip?",
    question: { kind: "number" },
    key: { kind: "number", value: 699051 },
    explanation:
      "x² = x + 2 has roots 2 and −1, so tₙ = A·2ⁿ + B(−1)ⁿ. Then 2A − B = 1 and 4A + B = 3 give A = 2/3 and B = 1/3, so tₙ = (2ⁿ⁺¹ + (−1)ⁿ)/3 and t₂₀ = (2²¹ + 1)/3 = 699051.",
    hints: ["Find the roots of the characteristic equation.", "Fit A and B to t₁ and t₂, not t₀ and t₁."],
    check: "(lambda f: f(f, 20))(lambda f, n: [0, 1, 3][n] if n < 3 else f(f, n - 1) + 2 * f(f, n - 2))",
  }),
  written({
    id: "lr-three-term",
    concept: "dm.linear-recurrences",
    mode: "reasoning",
    difficulty: 1,
    seconds: 180,
    slot: "lr-roots",
    prompt:
      "$a_0 = 3$, $a_1 = 2$, $a_2 = 6$ and $a_n = 2a_{n-1} + a_{n-2} - 2a_{n-3}$ for $n \\ge 3$. Its characteristic equation $x^3 = 2x^2 + x - 2$ has the roots 1, $-1$ and 2. What is $a_{10}$?",
    question: { kind: "number" },
    key: { kind: "number", value: 1026 },
    explanation:
      "aₙ = A + B(−1)ⁿ + C·2ⁿ. The first terms give A + B + C = 3, A − B + 2C = 2 and A + B + 4C = 6, so C = 1, then A + B = 2 and A − B = 0: A = B = 1. So aₙ = 1 + (−1)ⁿ + 2ⁿ and a₁₀ = 1 + 1 + 1024 = 1026.",
    hints: ["Write aₙ = A·1ⁿ + B(−1)ⁿ + C·2ⁿ.", "Three first terms give three equations for A, B and C."],
    check:
      "(lambda f: f(f, 10))(lambda f, n: [3, 2, 6][n] if n < 3 else 2 * f(f, n - 1) + f(f, n - 2) - 2 * f(f, n - 3))",
  }),

  // Prove it.
  written({
    id: "ur-prove",
    concept: "dm.unrolling",
    mode: "reasoning",
    difficulty: 1,
    slot: "rc-prove",
    ...proof(
      "$T(0) = 1$ and $T(n) = 3T(n - 1) + 2$ for $n \\ge 1$. Find a closed form for $T(n)$ by unrolling the recurrence, and prove it by induction.",
      {
        rubric: [
          {
            criterion: "claim",
            guide: "States the closed form T(n) = 2·3ⁿ − 1.",
            concepts: ["dm.unrolling"],
          },
          {
            criterion: "strategy",
            guide:
              "Unrolls to T(n) = 3ᵏT(n − k) + 2(3ᵏ⁻¹ + ⋯ + 1), takes k = n, and sums the geometric series to reach the guess.",
            concepts: ["dm.unrolling", "seq.geometric-sum"],
          },
          {
            criterion: "cases",
            guide: "Checks the base case: T(0) = 1 = 2·3⁰ − 1.",
            concepts: ["dm.induction"],
          },
          {
            criterion: "justified",
            guide: "Proves the step: T(n + 1) = 3(2·3ⁿ − 1) + 2 = 2·3ⁿ⁺¹ − 1, using the hypothesis for n.",
            concepts: ["dm.induction"],
          },
        ],
        solution: [
          "Unrolling: $T(n) = 3T(n-1) + 2 = 9T(n-2) + 3 \\cdot 2 + 2 = \\dots = 3^k T(n-k) + 2(3^{k-1} + \\dots + 3 + 1)$.",
          "Taking $k = n$, $T(n) = 3^n \\cdot 1 + 2 \\cdot \\frac{3^n - 1}{2} = 2 \\cdot 3^n - 1$. This is the guess; now prove it.",
          "Base case: $T(0) = 1 = 2 \\cdot 3^0 - 1$.",
          "Step: suppose $T(n) = 2 \\cdot 3^n - 1$ for some $n \\ge 0$. Then $T(n+1) = 3(2 \\cdot 3^n - 1) + 2 = 2 \\cdot 3^{n+1} - 1$.",
          "So by induction $T(n) = 2 \\cdot 3^n - 1$ for every $n \\ge 0$.",
        ].join("\n"),
        anchors: [
          {
            label: "complete",
            answer: [
              "T(n) = 3T(n − 1) + 2 = 9T(n − 2) + 6 + 2 = … = 3ᵏT(n − k) + 2(3ᵏ⁻¹ + ⋯ + 1).",
              "With k = n: T(n) = 3ⁿ + 2(3ⁿ − 1)/2 = 2·3ⁿ − 1.",
              "Base: T(0) = 1 = 2 − 1.",
              "Step: if T(n) = 2·3ⁿ − 1 then T(n + 1) = 3(2·3ⁿ − 1) + 2 = 2·3ⁿ⁺¹ − 1.",
              "So T(n) = 2·3ⁿ − 1 for all n ≥ 0.",
            ].join("\n"),
            scores: { claim: 2, strategy: 2, cases: 2, justified: 2 },
            failsAt: null,
          },
          {
            label: "pattern from terms, no proof",
            answer: [
              "T(0) = 1, T(1) = 5, T(2) = 17, T(3) = 53.",
              "These are one less than 2, 6, 18, 54, which is 2·3ⁿ.",
              "So T(n) = 2·3ⁿ − 1 for every n.",
            ].join("\n"),
            scores: { claim: 2, strategy: 0, cases: 1, justified: 0 },
            failsAt: 3,
            failure: "quantifier-slip",
          },
          {
            label: "adds the 2s without multiplying",
            answer: [
              "Unrolling, each step multiplies by 3 and adds 2.",
              "After n steps that is 3ⁿ·T(0) + 2n, so T(n) = 3ⁿ + 2n.",
              "Base: T(0) = 1 = 3⁰ + 0.",
              "So T(n) = 3ⁿ + 2n.",
            ].join("\n"),
            scores: { claim: 0, strategy: 0, cases: 1, justified: 0 },
            failsAt: 2,
            failure: "non-sequitur",
          },
          {
            label: "no base case",
            answer: [
              "Unrolling: T(n) = 3ᵏT(n − k) + 2(3ᵏ⁻¹ + ⋯ + 1), and k = n gives T(n) = 3ⁿ + 3ⁿ − 1 = 2·3ⁿ − 1.",
              "Step: if T(n) = 2·3ⁿ − 1 then T(n + 1) = 3T(n) + 2 = 6·3ⁿ − 3 + 2 = 2·3ⁿ⁺¹ − 1.",
              "So by induction T(n) = 2·3ⁿ − 1.",
            ].join("\n"),
            scores: { claim: 2, strategy: 2, cases: 0, justified: 2 },
            failsAt: 3,
            failure: "missing-case",
          },
        ],
        hints: [
          "Unroll a few steps and write what has piled up as a sum.",
          "Then prove the formula you find: a base case and a step.",
        ],
      },
    ),
  }),
  written({
    id: "lr-prove",
    concept: "dm.linear-recurrences",
    mode: "reasoning",
    difficulty: 1,
    slot: "rc-prove",
    ...proof(
      "$a_0 = 2$, $a_1 = 5$ and $a_n = 5a_{n-1} - 6a_{n-2}$ for $n \\ge 2$. Prove that $a_n = 2^n + 3^n$ for every $n \\ge 0$.",
      {
        rubric: [
          {
            criterion: "cases",
            guide: "Checks both base cases: a₀ = 2 = 2⁰ + 3⁰ and a₁ = 5 = 2¹ + 3¹.",
            concepts: ["dm.strong-induction"],
          },
          {
            criterion: "strategy",
            guide:
              "Uses strong induction, assuming the formula for n − 1 and n − 2, since each term leans on the two before it.",
            concepts: ["dm.strong-induction", "dm.linear-recurrences"],
          },
          {
            criterion: "justified",
            guide: "Gives the algebra: 5(2ⁿ⁻¹ + 3ⁿ⁻¹) − 6(2ⁿ⁻² + 3ⁿ⁻²) = 2ⁿ⁻²(10 − 6) + 3ⁿ⁻²(15 − 6) = 2ⁿ + 3ⁿ.",
            concepts: ["dm.linear-recurrences", "alg.expand"],
          },
          {
            criterion: "conclusion",
            guide: "Concludes the formula holds for every n ≥ 0.",
          },
        ],
        solution: [
          "By strong induction. Base cases: $a_0 = 2 = 2^0 + 3^0$ and $a_1 = 5 = 2^1 + 3^1$.",
          "Step: let $n \\ge 2$ and suppose the formula holds for every smaller index, in particular for $n - 1$ and $n - 2$.",
          "Then $a_n = 5(2^{n-1} + 3^{n-1}) - 6(2^{n-2} + 3^{n-2}) = 2^{n-2}(10 - 6) + 3^{n-2}(15 - 6) = 4 \\cdot 2^{n-2} + 9 \\cdot 3^{n-2} = 2^n + 3^n$.",
          "So $a_n = 2^n + 3^n$ for every $n \\ge 0$.",
        ].join("\n"),
        anchors: [
          {
            label: "complete",
            answer: [
              "Strong induction. a₀ = 2 = 1 + 1 and a₁ = 5 = 2 + 3.",
              "For n ≥ 2 assume aₖ = 2ᵏ + 3ᵏ for all k < n.",
              "aₙ = 5(2ⁿ⁻¹ + 3ⁿ⁻¹) − 6(2ⁿ⁻² + 3ⁿ⁻²) = 2ⁿ⁻²(10 − 6) + 3ⁿ⁻²(15 − 6) = 2ⁿ + 3ⁿ.",
              "So aₙ = 2ⁿ + 3ⁿ for all n ≥ 0.",
            ].join("\n"),
            scores: { cases: 2, strategy: 2, justified: 2, conclusion: 2 },
            failsAt: null,
          },
          {
            label: "one base case",
            answer: [
              "Base case: a₀ = 2 = 2⁰ + 3⁰.",
              "Assume the formula for n − 1 and n − 2.",
              "aₙ = 5(2ⁿ⁻¹ + 3ⁿ⁻¹) − 6(2ⁿ⁻² + 3ⁿ⁻²) = 2ⁿ + 3ⁿ.",
              "So it holds for every n.",
            ].join("\n"),
            scores: { cases: 0, strategy: 1, justified: 1, conclusion: 1 },
            failsAt: 2,
            failure: "missing-case",
          },
          {
            label: "assumes what it proves",
            answer: [
              "a₀ = 2 and a₁ = 5 fit the formula.",
              "Since aₙ = 2ⁿ + 3ⁿ, 5aₙ₋₁ − 6aₙ₋₂ = 5(2ⁿ⁻¹ + 3ⁿ⁻¹) − 6(2ⁿ⁻² + 3ⁿ⁻²) = 2ⁿ + 3ⁿ = aₙ.",
              "So the formula satisfies the recurrence, and holds for every n.",
            ].join("\n"),
            scores: { cases: 2, strategy: 0, justified: 1, conclusion: 0 },
            failsAt: 2,
            failure: "circular-step",
          },
        ],
        hints: [
          "Each term leans on the two before it: how many base cases does that need?",
          "Substitute the formula for n − 1 and n − 2 into the rule and simplify.",
        ],
      },
    ),
  }),
];
