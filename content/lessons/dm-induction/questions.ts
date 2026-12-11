import "server-only";
import { proof } from "@/content/make";
import { written } from "@/engine/learn/items";

const MATH = "__import__('math')";

/** The questions written for Induction, each served as written. */
export const questions = [
  // Induction.
  written({
    id: "in-odd-sum",
    concept: "dm.induction",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 40,
    slot: "in-sums",
    prompt: "What is $1 + 3 + 5 + \\cdots + 19$?",
    question: { kind: "number" },
    key: { kind: "number", value: 100 },
    wrong: ["90", "110", "55"],
    explanation: "These are the first 10 odd numbers, and the first n odd numbers add to n², so the sum is 10² = 100.",
    hints: ["How many odd numbers are there from 1 to 19?", "Try the first few: 1, 1 + 3, 1 + 3 + 5."],
    check: "sum(range(1, 20, 2))",
  }),
  written({
    id: "in-added-term",
    concept: "dm.induction",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "in-sums",
    prompt:
      "A proof by induction that $1^2 + 2^2 + \\cdots + n^2 = \\frac{n(n+1)(2n+1)}{6}$ goes from $n$ to $n + 1$. What term does the step add to the left side?",
    question: { kind: "expression" },
    key: { kind: "expression", expected: "(n+1)^2" },
    wrong: ["n^2", "n+1", "(n+1)^3"],
    explanation: "The left side for n + 1 is the left side for n with one more square on the end: (n + 1)².",
    hints: ["Write the left side for n + 1.", "What does it have that the left side for n does not?"],
    check: "(n + 1)**2",
  }),
  written({
    id: "in-cubes-false",
    concept: "dm.induction",
    mode: "fluency",
    difficulty: 0,
    seconds: 50,
    slot: "in-ineq",
    prompt: "For how many whole numbers $n \\ge 0$ is $3^n > n^3$ false?",
    question: { kind: "number" },
    key: { kind: "number", value: 1 },
    wrong: ["0", "2", "3"],
    explanation:
      "3ⁿ > n³ holds at n = 0, 1 and 2 (1 > 0, 3 > 1, 9 > 8), fails at n = 3 (27 = 27), and holds from n = 4 on, as an induction from 4 proves. So it is false once.",
    hints: ["Try n = 0, 1, 2, 3, 4 in turn.", "Is 27 > 27?"],
    check: "sum(1 for n in range(80) if not 3 ** n > n ** 3)",
  }),
  written({
    id: "in-divisor",
    concept: "dm.induction",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "in-sums",
    prompt: "What is the largest whole number that divides $5^n - 1$ for every $n \\ge 1$?",
    question: { kind: "number" },
    key: { kind: "number", value: 4 },
    wrong: ["5", "2", "24"],
    explanation:
      "5¹ − 1 = 4, so the answer is at most 4, and 4 divides every 5ⁿ − 1 by induction: 5ⁿ⁺¹ − 1 = 5(5ⁿ − 1) + 4.",
    hints: ["What is 5ⁿ − 1 when n = 1?", "Write 5ⁿ⁺¹ − 1 using 5ⁿ − 1."],
    check: `${MATH}.gcd(*[5 ** n - 1 for n in range(1, 15)])`,
  }),
  written({
    id: "in-factorial-base",
    concept: "dm.induction",
    mode: "fluency",
    difficulty: 0,
    seconds: 50,
    slot: "in-ineq",
    prompt: "What is the smallest $n_0$ for which $n! > 2^n$ holds for every $n \\ge n_0$?",
    question: { kind: "number" },
    key: { kind: "number", value: 4 },
    wrong: ["3", "1", "5"],
    explanation:
      "n! > 2ⁿ fails for n = 0 to 3 (1, 1, 2 and 6 against 1, 2, 4 and 8) and holds at 4, 24 > 16. From there the step works, since (n + 1)! = (n + 1) n! > 2 × 2ⁿ.",
    hints: ["Work out both sides for n = 0 to 5.", "Where does it start holding and stay holding?"],
    check: `min(m for m in range(30) if all(${MATH}.factorial(n) > 2 ** n for n in range(m, 80)))`,
  }),
  written({
    id: "in-prime-pattern",
    concept: "dm.induction",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 120,
    slot: "in-sums",
    prompt:
      "$n^2 + n + 17$ is prime for $n = 0, 1, 2, \\dots$ up to a point. What is the first $n$ for which it is not prime?",
    question: { kind: "number" },
    key: { kind: "number", value: 16 },
    explanation:
      "At n = 16 it is 256 + 16 + 17 = 289 = 17². For n = 0 to 15 it is prime, which shows how many true cases can come before a false one.",
    hints: ["Look for an n that makes every term a multiple of 17.", "n² + n = n(n + 1)."],
    check: "next(n for n in range(100) if any((n * n + n + 17) % d == 0 for d in range(2, n * n + n + 17)))",
  }),
  written({
    id: "in-step-split",
    concept: "dm.induction",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 75,
    slot: "in-sums",
    prompt:
      "A proof that 7 divides $8^n - 1$ writes, in its inductive step, $8^{n+1} - 1 = a(8^n - 1) + b$ for whole numbers $a$ and $b$ that do not depend on $n$. What is $a + b$?",
    question: { kind: "number" },
    key: { kind: "number", value: 15 },
    explanation:
      "8ⁿ⁺¹ − 1 = 8 × 8ⁿ − 1 = 8(8ⁿ − 1) + 8 − 1 = 8(8ⁿ − 1) + 7. So a = 8 and b = 7, and a multiple of 7 plus 7 is a multiple of 7.",
    hints: ["Write 8ⁿ⁺¹ as 8 × 8ⁿ.", "Make 8ⁿ − 1 appear, and see what is left over."],
    check: "(lambda a: a + (8 ** 6 - 1) - a * (8 ** 5 - 1))(8)",
  }),

  // Strong induction.
  written({
    id: "si-base-count",
    concept: "dm.strong-induction",
    mode: "fluency",
    difficulty: 0,
    seconds: 40,
    slot: "si-strong",
    prompt:
      "A sequence has $a_n = a_{n-1} + a_{n-2} + a_{n-3}$ for $n \\ge 3$. A strong induction proves a claim about $a_n$ for every $n \\ge 0$, using the claim for $n - 1$, $n - 2$ and $n - 3$ in its step. How many base cases does it need?",
    question: { kind: "number" },
    key: { kind: "number", value: 3 },
    wrong: ["1", "2", "4"],
    explanation:
      "The step for n reaches back to n − 3, so it can start only at n = 3. The cases n = 0, 1 and 2 have to be proved directly: three base cases.",
    hints: ["What is the first n at which the step can be used?", "Every case before that is a base case."],
    check: "len(range(0, 3))",
  }),
  written({
    id: "si-frobenius",
    concept: "dm.strong-induction",
    mode: "reasoning",
    difficulty: 1,
    seconds: 120,
    slot: "si-strong",
    prompt: "What is the largest whole amount that cannot be paid exactly with coins of 3 and 7?",
    question: { kind: "number" },
    key: { kind: "number", value: 11 },
    explanation:
      "12 = 3 + 3 + 3 + 3, 13 = 3 + 3 + 7 and 14 = 7 + 7, three in a row, and adding 3s reaches every amount after. 11 cannot be made: taking 3s from 11 leaves 11, 8, 5 and 2, none of them a multiple of 7. So 11.",
    hints: [
      "Find three amounts in a row that can be made: then adding 3s reaches all after.",
      "Check the amount just below them.",
    ],
    check: "max(n for n in range(100) if not any((n - 7 * k) % 3 == 0 for k in range(n // 7 + 1)))",
  }),
  written({
    id: "si-prime-factors",
    concept: "dm.strong-induction",
    mode: "fluency",
    difficulty: 0,
    seconds: 40,
    slot: "si-strong",
    prompt:
      "Strong induction proves every integer from 2 up is a product of primes. How many primes, counted with repeats, multiply to 360?",
    question: { kind: "number" },
    key: { kind: "number", value: 6 },
    wrong: ["3", "24", "5"],
    explanation:
      "360 = 2 × 180 = 2 × 2 × 90 = 2 × 2 × 2 × 45 = 2 × 2 × 2 × 3 × 3 × 5, which is 2³ × 3² × 5: six primes counted with repeats, three different ones.",
    hints: ["Split off a prime factor at a time, as the proof does.", "Count 2 as many times as it divides 360."],
    check: `(lambda f: f(f, 360))(lambda f, n: 0 if n == 1 else 1 + f(f, n // next(d for d in range(2, n + 1) if n % d == 0)))`,
  }),
  written({
    id: "si-binary-powers",
    concept: "dm.strong-induction",
    mode: "fluency",
    difficulty: 0,
    seconds: 40,
    slot: "si-strong",
    prompt:
      "Every $n \\ge 1$ is a sum of different powers of 2, by strong induction: take the largest power $2^k \\le n$, then write $n - 2^k$ the same way. How many powers of 2 does this use for 100?",
    question: { kind: "number" },
    key: { kind: "number", value: 3 },
    wrong: ["7", "4", "6"],
    explanation:
      "The largest power at most 100 is 64, leaving 36; then 32, leaving 4; then 4, leaving 0. So 100 = 64 + 32 + 4, three powers: the 1s of 1100100 in binary.",
    hints: ["Take away the largest power of 2 you can, and repeat.", "Stop when nothing is left."],
    check: "bin(100).count('1')",
  }),
  written({
    id: "si-chocolate",
    concept: "dm.strong-induction",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 35,
    slot: "si-strong",
    prompt:
      "A bar of chocolate 6 squares by 8 is broken into single squares, each break splitting one piece in two along a line. How many breaks does it take?",
    question: { kind: "number" },
    key: { kind: "number", value: 47 },
    wrong: ["48", "12", "14"],
    explanation:
      "Each break makes one more piece, from 1 piece to 48, so it takes 48 − 1 = 47 breaks whatever the order: a bar of n squares needs n − 1.",
    hints: ["How many pieces are there at the end?", "Each break adds exactly one piece."],
    check: "6 * 8 - 1",
  }),
  written({
    id: "si-take-away",
    concept: "dm.strong-induction",
    mode: "reasoning",
    difficulty: 1,
    seconds: 150,
    slot: "si-strong",
    prompt:
      "Two players take turns removing 1, 3 or 4 counters from a pile, and whoever cannot move loses. A pile is losing for the player to move when every move leaves a winning pile, and winning when some move leaves a losing one. How many of the piles 1 to 30 are losing for the player to move?",
    question: { kind: "number" },
    key: { kind: "number", value: 9 },
    explanation:
      "0 is losing. Working up, each pile's status rests on the piles 1, 3 and 4 below it, a strong induction: the losing piles are 0, 2, 7, 9, 14, 16, 21, 23, 28, 30, those leaving 0 or 2 on division by 7. From 1 to 30 that is 2, 7, 9, 14, 16, 21, 23, 28 and 30: nine piles.",
    hints: [
      "Mark 0 as losing and work upwards: a pile is winning if a move reaches a losing pile.",
      "Look for a pattern that repeats.",
    ],
    check:
      "(lambda w: sum(1 for n in range(1, 31) if not w[n]))((lambda w: [w.append(any(n >= m and not w[n - m] for m in (1, 3, 4))) or w for n in range(31)][-1])([]))",
  }),
  written({
    id: "si-zeckendorf",
    concept: "dm.strong-induction",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 75,
    slot: "si-strong",
    prompt:
      "Every $n \\ge 1$ is a sum of different Fibonacci numbers from $1, 2, 3, 5, 8, 13, \\dots$, by strong induction: take the largest one at most $n$, then write what is left the same way. How many Fibonacci numbers does this use for 100?",
    question: { kind: "number" },
    key: { kind: "number", value: 3 },
    explanation:
      "The largest Fibonacci number at most 100 is 89, leaving 11; the largest at most 11 is 8, leaving 3, which is itself a Fibonacci number. So 100 = 89 + 8 + 3, three of them. What is left each time is smaller, which is why strong induction, not ordinary induction, carries the proof.",
    hints: ["List the Fibonacci numbers up to 100.", "Take away the largest you can, and repeat."],
    check:
      "(lambda f: f(f, 100))(lambda f, n: 0 if n == 0 else 1 + f(f, n - max(x for x in [1, 2, 3, 5, 8, 13, 21, 34, 55, 89, 144] if x <= n)))",
  }),

  // Recursive definitions.
  written({
    id: "si-fib",
    concept: "dm.recursive-definitions",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 40,
    slot: "rd-define",
    prompt: "With $F_0 = 0$, $F_1 = 1$ and $F_n = F_{n-1} + F_{n-2}$, what is $F_{10}$?",
    question: { kind: "number" },
    key: { kind: "number", value: 55 },
    wrong: ["34", "89", "45"],
    explanation: "The sequence runs 0, 1, 1, 2, 3, 5, 8, 13, 21, 34, 55, so F₁₀ = 55, counting from F₀.",
    hints: ["Write the terms out, each the sum of the two before.", "Count from F₀, not F₁."],
    check: "(lambda f: f(f, 10))(lambda f, n: n if n < 2 else f(f, n - 1) + f(f, n - 2))",
  }),
  written({
    id: "si-tiles",
    concept: "dm.recursive-definitions",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "rd-define",
    prompt:
      "A 2 by $n$ strip is tiled with 2 by 1 dominoes. There is 1 tiling for $n = 1$ and 2 for $n = 2$, and $t_n = t_{n-1} + t_{n-2}$ after that. How many tilings are there for $n = 7$?",
    question: { kind: "number" },
    key: { kind: "number", value: 21 },
    wrong: ["13", "34", "14"],
    explanation: "The counts run 1, 2, 3, 5, 8, 13, 21 for n = 1 to 7.",
    hints: ["Work out t₃, t₄, … in turn.", "Each is the sum of the two before."],
    check: "(lambda f: f(f, 7))(lambda f, n: n if n <= 2 else f(f, n - 1) + f(f, n - 2))",
  }),
  written({
    id: "si-halving",
    concept: "dm.recursive-definitions",
    mode: "fluency",
    difficulty: 0.5,
    seconds: 50,
    slot: "rd-define",
    prompt: "A sequence has $a_1 = 0$ and $a_n = a_{\\lfloor n/2 \\rfloor} + 1$ for $n \\ge 2$. What is $a_{100}$?",
    question: { kind: "number" },
    key: { kind: "number", value: 6 },
    wrong: ["7", "50", "5"],
    explanation:
      "Halving 100 and rounding down gives 50, 25, 12, 6, 3, 1: six halvings to reach 1, each adding 1. So a₁₀₀ = 6.",
    hints: ["Follow n = 100 down, halving and rounding down.", "Count the steps until you reach 1."],
    check: "(lambda f: f(f, 100))(lambda f, n: 0 if n == 1 else f(f, n // 2) + 1)",
  }),
  written({
    id: "rd-set",
    concept: "dm.recursive-definitions",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 100,
    slot: "rd-define",
    prompt:
      "A set $S$ is defined recursively: $1 \\in S$, and if $x \\in S$ then $2x \\in S$ and $x + 3 \\in S$. How many elements of $S$ are at most 20?",
    question: { kind: "number" },
    key: { kind: "number", value: 14 },
    explanation:
      "1 and 2 are in S, and adding 3s gives every number leaving remainder 1 or 2 on division by 3. No multiple of 3 is ever reached: by structural induction, 1 is not a multiple of 3, and doubling or adding 3 keeps a number off the multiples of 3. So S is the numbers that are not multiples of 3, and 20 − 6 = 14 of them are at most 20.",
    hints: [
      "List the first few elements the rules reach.",
      "Which numbers are never reached? Prove the rules can never reach them.",
    ],
    check:
      "(lambda f: len(f(f, {1})))(lambda f, s: s if (t := s | {y for x in s for y in (2 * x, x + 3) if y <= 20}) == s else f(f, t))",
  }),
  written({
    id: "rd-calls",
    concept: "dm.recursive-definitions",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 100,
    slot: "rd-programs",
    prompt:
      "```python\ndef fib(n):\n    if n < 2:\n        return n\n    return fib(n - 1) + fib(n - 2)\n```\n\nHow many calls of `fib` does `fib(6)` make, counting the first?",
    question: { kind: "number" },
    key: { kind: "number", value: 25 },
    explanation:
      "Let C(n) be the calls fib(n) makes. C(0) = C(1) = 1, and C(n) = 1 + C(n − 1) + C(n − 2): its own call and those of the two it makes. That gives 1, 1, 3, 5, 9, 15, 25, so fib(6) makes 25 calls.",
    hints: ["Count calls by a recursion of their own: C(n) from C(n − 1) and C(n − 2).", "C(0) = C(1) = 1."],
    check: "(lambda C: C(C, 6))(lambda C, n: 1 if n < 2 else 1 + C(C, n - 1) + C(C, n - 2))",
  }),
  written({
    id: "rd-strings",
    concept: "dm.recursive-definitions",
    mode: "reasoning",
    difficulty: 1,
    seconds: 150,
    slot: "rd-define",
    prompt:
      "The balanced strings of brackets are defined recursively: the empty string is balanced, and if $u$ and $v$ are balanced, so is $(u)v$. How many balanced strings have 8 characters?",
    question: { kind: "number" },
    key: { kind: "number", value: 14 },
    explanation:
      "Every non-empty balanced string is (u)v in exactly one way, so if B(k) counts those with k pairs, B(k) is the sum of B(i) × B(k − 1 − i). From B(0) = 1: B(1) = 1, B(2) = 2, B(3) = 5, B(4) = 5 + 2 + 2 + 5 = 14. Eight characters is four pairs, so 14.",
    hints: [
      "Count by pairs of brackets: 8 characters is 4 pairs.",
      "Split (u)v by how many pairs are inside the first bracket.",
    ],
    check: `sum(1 for s in __import__('itertools').product('()', repeat=8) if (lambda d: all(x >= 0 for x in d) and d[-1] == 0)(list(__import__('itertools').accumulate(1 if c == '(' else -1 for c in s))))`,
  }),
  written({
    id: "rd-no-adjacent",
    concept: "dm.recursive-definitions",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 120,
    slot: "rd-define",
    prompt: "How many strings of 0s and 1s of length 10 have no two 1s next to each other?",
    question: { kind: "number" },
    key: { kind: "number", value: 144 },
    explanation:
      "Such a string starts with 0 and goes on with any such string of length n − 1, or starts with 10 and goes on with any of length n − 2. So s(n) = s(n − 1) + s(n − 2), with s(1) = 2 and s(2) = 3, giving 2, 3, 5, 8, 13, 21, 34, 55, 89, 144.",
    hints: [
      "Split the strings by how they start: with 0, or with 1, which must be followed by 0.",
      "That gives a recursion; find the counts for lengths 1 and 2 to start it.",
    ],
    check: "sum(1 for s in __import__('itertools').product('01', repeat=10) if '11' not in ''.join(s))",
  }),
  written({
    id: "rd-structural",
    concept: "dm.recursive-definitions",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 90,
    slot: "rd-define",
    prompt:
      "Expressions are defined recursively: $x$ is an expression, and if $E$ and $F$ are expressions, so are $(E + F)$ and $(E \\times F)$. An expression has 7 operators, each a $+$ or a $\\times$. How many times does $x$ appear in it?",
    question: { kind: "number" },
    key: { kind: "number", value: 8 },
    explanation:
      "By structural induction, every expression has one more x than operators: x alone has 1 and 0, and joining E and F adds their x's and their operators, plus one operator. So 7 operators come with 8 x's, however the expression is built.",
    hints: ["Try small cases: x, then (x + x), then ((x + x) × x).", "Prove what you see for both rules."],
    check:
      "(lambda E: (lambda s: s.pop() if len(s) == 1 else None)(E(E, 7)))(lambda E, n: {1} if n == 0 else {a + b for k in range(n) for a in E(E, k) for b in E(E, n - 1 - k)})",
  }),

  // Prove it.
  written({
    id: "in-prove-odd",
    concept: "dm.induction",
    mode: "reasoning",
    difficulty: 1,
    slot: "in-prove",
    ...proof("Prove by induction that $1 + 3 + 5 + \\cdots + (2n - 1) = n^2$ for every $n \\ge 1$.", {
      rubric: [
        {
          criterion: "cases",
          guide: "Proves the base case n = 1, where both sides are 1, and the inductive step.",
          concepts: ["dm.induction"],
        },
        {
          criterion: "strategy",
          guide:
            "In the step, assumes the claim for n and adds the next odd number, 2(n + 1) − 1 = 2n + 1, to both sides.",
          concepts: ["dm.induction", "seq.sigma"],
        },
        {
          criterion: "justified",
          guide: "Shows n² + (2n + 1) = (n + 1)², using the inductive hypothesis where it is used.",
          concepts: ["alg.expand"],
        },
        {
          criterion: "conclusion",
          guide: "Concludes, by induction, that the claim holds for every n ≥ 1.",
        },
      ],
      solution: [
        "Base case, $n = 1$: the left side is $1$ and the right side is $1^2 = 1$.",
        "Inductive step: suppose $1 + 3 + \\cdots + (2n - 1) = n^2$ for some $n \\ge 1$. The next odd number is $2(n + 1) - 1 = 2n + 1$.",
        "Then $1 + 3 + \\cdots + (2n - 1) + (2n + 1) = n^2 + 2n + 1 = (n + 1)^2$, by the hypothesis, which is the claim for $n + 1$.",
        "By induction, the claim holds for every $n \\ge 1$.",
      ].join("\n"),
      anchors: [
        {
          label: "complete",
          answer: [
            "Base: n = 1 gives 1 = 1².",
            "Step: assume 1 + 3 + ⋯ + (2n − 1) = n². Add the next odd number, 2n + 1, to both sides.",
            "The left becomes the sum up to 2(n + 1) − 1, and the right becomes n² + 2n + 1 = (n + 1)².",
            "So the claim for n gives it for n + 1, and by induction it holds for all n ≥ 1.",
          ].join("\n"),
          scores: { cases: 2, strategy: 2, justified: 2, conclusion: 2 },
          failsAt: null,
        },
        {
          label: "no base case",
          answer: [
            "Assume 1 + 3 + ⋯ + (2n − 1) = n².",
            "Adding 2n + 1 gives n² + 2n + 1 = (n + 1)².",
            "So it is true for all n.",
          ].join("\n"),
          scores: { cases: 0, strategy: 2, justified: 2, conclusion: 0 },
          failsAt: 3,
          failure: "missing-case",
        },
        {
          label: "assumes what it proves",
          answer: [
            "Base: 1 = 1².",
            "Step: we need 1 + 3 + ⋯ + (2n + 1) = (n + 1)². This is the claim with n + 1 in place of n, and the claim is true, so it holds.",
            "So by induction it holds for all n.",
          ].join("\n"),
          scores: { cases: 1, strategy: 0, justified: 0, conclusion: 0 },
          failsAt: 2,
          failure: "circular-step",
        },
        {
          label: "wrong next term",
          answer: [
            "Base: n = 1, 1 = 1.",
            "Step: assume the sum to 2n − 1 is n². The next term is 2n − 1 + 1 = 2n.",
            "So the sum is n² + 2n, which is (n + 1)².",
            "By induction the claim holds.",
          ].join("\n"),
          scores: { cases: 2, strategy: 1, justified: 0, conclusion: 0 },
          failsAt: 2,
          failure: "unjustified-step",
        },
      ],
      hints: ["Check n = 1 first.", "In the step, what is the next odd number after 2n − 1?"],
    }),
  }),
  written({
    id: "si-prove-stamps",
    concept: "dm.strong-induction",
    mode: "reasoning",
    difficulty: 1,
    slot: "in-prove",
    ...proof(
      "Prove by strong induction that every whole amount of 12 or more can be paid exactly with stamps of 4 and 5.",
      {
        rubric: [
          {
            criterion: "cases",
            guide:
              "Proves the four base cases 12, 13, 14 and 15 directly: 4 + 4 + 4, 4 + 4 + 5, 4 + 5 + 5 and 5 + 5 + 5.",
            concepts: ["dm.strong-induction"],
          },
          {
            criterion: "strategy",
            guide: "For n ≥ 16, uses the hypothesis for n − 4, which is at least 12, and adds one 4-stamp.",
            concepts: ["dm.strong-induction"],
          },
          {
            criterion: "justified",
            guide: "Says why the hypothesis applies to n − 4: 12 ≤ n − 4 < n.",
            concepts: ["dm.induction"],
          },
          {
            criterion: "conclusion",
            guide: "Concludes that every amount of 12 or more can be paid.",
          },
        ],
        solution: [
          "Base cases: $12 = 4 + 4 + 4$, $13 = 4 + 4 + 5$, $14 = 4 + 5 + 5$ and $15 = 5 + 5 + 5$.",
          "Step: let $n \\ge 16$, and suppose every amount from 12 to $n - 1$ can be paid.",
          "Then $12 \\le n - 4 \\le n - 1$, so $n - 4$ can be paid, and adding one stamp of 4 pays $n$.",
          "By strong induction, every amount of 12 or more can be paid with stamps of 4 and 5.",
        ].join("\n"),
        anchors: [
          {
            label: "complete",
            answer: [
              "12 = 4+4+4, 13 = 4+4+5, 14 = 4+5+5, 15 = 5+5+5.",
              "For n ≥ 16 assume all amounts from 12 to n − 1 can be made.",
              "n − 4 ≥ 12, so n − 4 can be made; add a 4 to make n.",
              "So every amount from 12 up can be made.",
            ].join("\n"),
            scores: { cases: 2, strategy: 2, justified: 2, conclusion: 2 },
            failsAt: null,
          },
          {
            label: "one base case only",
            answer: [
              "12 = 4 + 4 + 4.",
              "Assume every amount from 12 to n − 1 can be made, for n ≥ 13. Then n − 4 can be made, and adding a 4 gives n.",
              "So every amount of 12 or more can be made.",
            ].join("\n"),
            scores: { cases: 0, strategy: 1, justified: 0, conclusion: 0 },
            failsAt: 2,
            failure: "missing-case",
          },
          {
            label: "ordinary induction that does not work",
            answer: [
              "12 = 4 + 4 + 4.",
              "If n can be made, then n + 1 can be made by swapping a 4 for a 5.",
              "So every amount from 12 up can be made.",
            ].join("\n"),
            scores: { cases: 1, strategy: 1, justified: 0, conclusion: 0 },
            failsAt: 2,
            failure: "unjustified-step",
          },
        ],
        hints: [
          "Adding one stamp of 4 takes you from n − 4 to n. How many amounts must you start from?",
          "Make 12, 13, 14 and 15 by hand.",
        ],
      },
    ),
  }),
  written({
    id: "rd-prove-power",
    concept: "dm.recursive-definitions",
    mode: "reasoning",
    difficulty: 1,
    slot: "in-prove",
    ...proof(
      "```python\ndef power(x, n):\n    if n == 0:\n        return 1\n    half = power(x, n // 2)\n    if n % 2 == 0:\n        return half * half\n    return half * half * x\n```\n\nProve by strong induction on $n$ that `power(x, n)` returns $x^n$ for every whole number $n \\ge 0$.",
      {
        rubric: [
          {
            criterion: "strategy",
            guide:
              "Uses strong induction on n, assuming the function right for every smaller input, since the call is on n // 2 rather than n − 1.",
            concepts: ["dm.strong-induction", "dm.recursive-definitions"],
          },
          {
            criterion: "cases",
            guide: "Proves the base case n = 0, then the step for n even, n = 2k, and for n odd, n = 2k + 1.",
            concepts: ["dm.recursive-definitions"],
          },
          {
            criterion: "justified",
            guide:
              "Says why the hypothesis applies, n // 2 = k < n when n ≥ 1, and gives the algebra: (x^k)² = x^{2k} and (x^k)² · x = x^{2k+1}.",
            concepts: ["dm.strong-induction", "alg.expand"],
          },
          {
            criterion: "conclusion",
            guide: "Concludes that power(x, n) returns xⁿ for every n ≥ 0.",
          },
        ],
        solution: [
          "By strong induction on $n$. Base case: `power(x, 0)` returns 1, which is $x^0$.",
          "Step: let $n \\ge 1$ and suppose `power(x, m)` returns $x^m$ for every $m < n$. Let $k = n // 2$; since $n \\ge 1$, $k < n$, so `half` is $x^k$.",
          "If $n$ is even, $n = 2k$ and the function returns $x^k \\cdot x^k = x^{2k} = x^n$.",
          "If $n$ is odd, $n = 2k + 1$ and it returns $x^k \\cdot x^k \\cdot x = x^{2k+1} = x^n$.",
          "So `power(x, n)` returns $x^n$, and by strong induction it does for every whole number $n \\ge 0$.",
        ].join("\n"),
        anchors: [
          {
            label: "complete",
            answer: [
              "Strong induction on n. For n = 0 it returns 1 = x⁰.",
              "Let n ≥ 1 and assume power(x, m) = x^m for all m < n. With k = n // 2 < n, half = x^k.",
              "n even: n = 2k, it returns x^k · x^k = x^{2k} = xⁿ.",
              "n odd: n = 2k + 1, it returns x^k · x^k · x = x^{2k+1} = xⁿ.",
              "So power(x, n) = xⁿ for every n ≥ 0.",
            ].join("\n"),
            scores: { strategy: 2, cases: 2, justified: 2, conclusion: 2 },
            failsAt: null,
          },
          {
            label: "hypothesis for n − 1 only",
            answer: [
              "Induction on n. Base: power(x, 0) = 1 = x⁰.",
              "Assume power(x, n − 1) = x^{n−1}.",
              "Then half = power(x, n // 2) = x^{n//2}, by the hypothesis.",
              "If n is even it returns x^{n/2} · x^{n/2} = xⁿ, and if odd, x^{(n−1)/2} · x^{(n−1)/2} · x = xⁿ.",
              "So power(x, n) = xⁿ for every n.",
            ].join("\n"),
            scores: { strategy: 0, cases: 2, justified: 1, conclusion: 1 },
            failsAt: 3,
            failure: "unjustified-step",
          },
          {
            label: "odd case left out",
            answer: [
              "Strong induction on n. power(x, 0) = 1 = x⁰.",
              "For n ≥ 1, assume power(x, m) = x^m for every m < n. Then half = x^{n//2}, as n // 2 < n.",
              "Write n = 2k: it returns x^k · x^k = x^{2k} = xⁿ.",
              "So power(x, n) = xⁿ for every n ≥ 0.",
            ].join("\n"),
            scores: { strategy: 2, cases: 0, justified: 1, conclusion: 1 },
            failsAt: 3,
            failure: "missing-case",
          },
          {
            label: "checks a few values",
            answer: [
              "power(2, 0) = 1, power(2, 1) = 1 · 1 · 2 = 2, power(2, 2) = 2 · 2 = 4, power(2, 3) = 2 · 2 · 2 = 8.",
              "These are 2⁰, 2¹, 2² and 2³, so the function is right.",
              "So power(x, n) = xⁿ for every n.",
            ].join("\n"),
            scores: { strategy: 0, cases: 0, justified: 0, conclusion: 0 },
            failsAt: 2,
            failure: "quantifier-slip",
          },
        ],
        hints: [
          "The call is on n // 2, not n − 1: which kind of induction lets you assume that case?",
          "Prove the base case, then the step for even n and odd n separately.",
        ],
      },
    ),
  }),
];
