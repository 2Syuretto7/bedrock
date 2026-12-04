import "server-only";
import { proof } from "@/content/make";
import { written } from "@/engine/learn/items";

/** The questions written for Primes and the greatest common divisor, each served as written. */
export const questions = [
  written({
    id: "pr-which-prime",
    concept: "num.primes",
    mode: "fluency",
    difficulty: -1,
    seconds: 30,
    slot: "pr-which-prime",
    prompt: "Which of these is prime?",
    question: { kind: "choice", options: ["51", "57", "61", "91"] },
    key: { kind: "choice", correct: 2, options: 4 },
    explanation:
      "51 = 3 × 17, 57 = 3 × 19 and 91 = 7 × 13. 61 is not divisible by 2, 3, 5 or 7, and 8 × 8 = 64 is already past it, so 61 is prime.",
    hints: ["Try dividing each by 3, then by 7.", "Only one has no divisor between 2 and itself."],
  }),
  written({
    id: "pr-test-limit",
    concept: "num.primes",
    mode: "reasoning",
    seconds: 75,
    difficulty: 0,
    slot: "pr-test-limit",
    prompt: "To test whether 211 is prime, what is the largest prime you need to try as a divisor?",
    question: { kind: "number" },
    key: { kind: "number", value: 13 },
    explanation:
      "14 × 14 = 196 and 15 × 15 = 225, so the square root of 211 is between 14 and 15. If 211 had a divisor, one of the pair would be at most 14, and the largest prime up to 14 is 13.",
    hints: ["Between which two whole numbers is the square root of 211?", "Which is the largest prime up to there?"],
  }),
  written({
    id: "pr-largest-factor",
    concept: "num.prime-factorisation",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "pr-largest-factor",
    prompt: "What is the largest prime factor of 1,001?",
    question: { kind: "number" },
    key: { kind: "number", value: 13 },
    wrong: ["11", "7", "143"],
    explanation: "1001 = 7 × 143, and 143 = 11 × 13. So 1001 = 7 × 11 × 13, and the largest prime factor is 13.",
    hints: ["Try 7 first.", "Then split what is left."],
  }),
  written({
    id: "pr-divisors",
    concept: "num.prime-factorisation",
    mode: "reasoning",
    seconds: 75,
    difficulty: 0.5,
    slot: "pr-divisors",
    prompt: "How many positive divisors does 72 have, counting 1 and 72?",
    question: { kind: "number" },
    key: { kind: "number", value: 12 },
    explanation:
      "72 = 2³ × 3². A divisor takes 0, 1, 2 or 3 twos (4 choices) and 0, 1 or 2 threes (3 choices), so there are 4 × 3 = 12 divisors.",
    hints: [
      "How many choices are there for the power of 2? For the power of 3?",
      "Each pair of choices gives one divisor.",
    ],
  }),
  written({
    id: "pr-euclid-number",
    concept: "num.primes",
    mode: "reasoning",
    seconds: 75,
    difficulty: 0.5,
    slot: "pr-euclid-number",
    prompt: "Run the argument with the list 2, 3, 5 and 7. What is $N$?",
    question: { kind: "number" },
    key: { kind: "number", value: 211 },
    explanation:
      "Multiplication comes before addition: 2 × 3 × 5 × 7 = 210, and 210 + 1 = 211. It leaves remainder 1 on division by each of 2, 3, 5 and 7.",
    hints: ["Multiply first, then add.", "2 × 3 × 5 × 7 = 210."],
  }),
  written({
    id: "pr-gcd",
    concept: "num.gcd",
    mode: "fluency",
    difficulty: 0,
    seconds: 60,
    slot: "pr-gcd",
    prompt: "Use Euclid's algorithm to find $\\gcd(252, 198)$.",
    question: { kind: "number" },
    key: { kind: "number", value: 18 },
    wrong: ["6", "9", "36"],
    explanation:
      "252 mod 198 = 54, 198 mod 54 = 36, 54 mod 36 = 18, and 36 mod 18 = 0. The last remainder that is not 0 is 18.",
    hints: ["Start with 252 mod 198.", "Keep replacing the pair by the smaller number and the remainder."],
  }),
  written({
    id: "pr-why-euclid",
    concept: "num.gcd",
    mode: "reasoning",
    seconds: 75,
    difficulty: 0.5,
    slot: "pr-why-euclid",
    version: "2",
    prompt:
      "Why does a common divisor of $b$ and $r$ divide $a = qb + r$ too? Take $1071 = 2 \\times 462 + 147$, where $462 = 21 \\times 22$ and $147 = 21 \\times 7$. Then $1071 = 21 \\times k$ for a whole number $k$. Without dividing 1071, what is $k$?",
    question: { kind: "number" },
    key: { kind: "number", value: 51 },
    check: "2 * 22 + 7",
    explanation:
      "1071 = 2 × (21 × 22) + 21 × 7 = 21 × (2 × 22 + 7) = 21 × 51. Taking out the common factor is why Euclid's step works: a number that divides b and r divides qb + r, which is a, and in the same way a number that divides a and b divides a − qb, which is r. So (a, b) and (b, r) have exactly the same common divisors, and the same greatest one.",
    hints: ["Put 21 × 22 and 21 × 7 in place of 462 and 147.", "Take 21 out as a common factor."],
  }),
  written({
    id: "pr-ratio",
    concept: "num.gcd",
    mode: "reasoning",
    seconds: 75,
    difficulty: 0.5,
    slot: "pr-why-euclid",
    prompt: "A phone photo is 4,032 by 3,024 pixels. Written in simplest form as $a : b$, what is $a$?",
    question: { kind: "number" },
    key: { kind: "number", value: 4 },
    explanation:
      "Euclid: 4032 mod 3024 = 1008, and 3024 mod 1008 = 0, so the gcd is 1008. Dividing both by it gives 4032 : 3024 = 4 : 3.",
    hints: ["Find the gcd of 4,032 and 3,024 with Euclid.", "Divide both by it."],
  }),
  written({
    id: "pr-python",
    concept: "num.gcd",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "pr-python",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `print(1071 % 462)
print(462 % 147)
print(147 % 21)
`,
    },
    key: {
      kind: "output",
      expected: `147
21
0`,
    },
    wrong: ["2\n3\n7", "147\n21\n7", "147\n21\n21"],
    explanation:
      "1071 = 2 × 462 + 147, 462 = 3 × 147 + 21 and 147 = 7 × 21 + 0. These are the steps of Euclid's algorithm, so gcd(1071, 462) = 21.",
    hints: ["Work out each remainder in turn.", "Each line uses the numbers from the line before."],
  }),
  written({
    id: "pr-proof-euclid-step",
    concept: "num.gcd",
    mode: "reasoning",
    difficulty: 1.2,
    slot: "pr-why-euclid",
    ...proof(
      "Euclid's algorithm rests on one step. Suppose $a = qb + r$ for whole numbers $a$, $b$, $q$ and $r$. Prove that the common divisors of $a$ and $b$ are exactly the common divisors of $b$ and $r$, and conclude that $\\gcd(a, b) = \\gcd(b, r)$.",
      {
        rubric: [
          {
            criterion: "cases",
            guide:
              "Proves both directions: a common divisor of $a$ and $b$ divides $r$, and a common divisor of $b$ and $r$ divides $a$.",
          },
          {
            criterion: "justified",
            guide:
              "Each direction writes the numbers as multiples of the divisor and uses $r = a - qb$ or $a = qb + r$, taking out the divisor as a factor.",
          },
          {
            criterion: "conclusion",
            guide:
              "Concludes that the two pairs have the same common divisors, so the same greatest one: $\\gcd(a, b) = \\gcd(b, r)$.",
          },
        ],
        solution: [
          "Let $d$ divide both $a$ and $b$, so $a = sd$ and $b = td$ for integers $s$ and $t$.",
          "Then $r = a - qb = sd - qtd = (s - qt)d$, and $s - qt$ is an integer, so $d$ divides $r$.",
          "So every common divisor of $a$ and $b$ is a common divisor of $b$ and $r$.",
          "Now let $e$ divide both $b$ and $r$, so $b = ue$ and $r = ve$ for integers $u$ and $v$.",
          "Then $a = qb + r = que + ve = (qu + v)e$, and $qu + v$ is an integer, so $e$ divides $a$.",
          "So every common divisor of $b$ and $r$ is a common divisor of $a$ and $b$.",
          "The two pairs have exactly the same common divisors, so the greatest of them is the same: $\\gcd(a, b) = \\gcd(b, r)$.",
        ].join("\n"),
        anchors: [
          {
            label: "complete",
            answer: [
              "If $d$ divides $a$ and $b$, then $d$ divides $a - qb = r$, since $a - qb = d(s - qt)$ where $a = sd$, $b = td$.",
              "If $e$ divides $b$ and $r$, then $e$ divides $qb + r = a$, since $qb + r = e(qu + v)$ where $b = ue$, $r = ve$.",
              "So both pairs have the same common divisors, and so the same greatest common divisor.",
            ].join("\n"),
            scores: { cases: 2, justified: 2, conclusion: 2 },
            failsAt: null,
          },
          {
            label: "one direction only",
            answer: [
              "Let $d$ divide $a$ and $b$, with $a = sd$ and $b = td$.",
              "Then $r = a - qb = (s - qt)d$, so $d$ divides $r$.",
              "So every common divisor of $a$ and $b$ divides $b$ and $r$.",
              "So $\\gcd(a, b) = \\gcd(b, r)$.",
            ].join("\n"),
            scores: { cases: 0, justified: 2, conclusion: 1 },
            failsAt: 4,
            failure: "missing-case",
          },
          {
            label: "assumes the algorithm works",
            answer: "The algorithm works, so the gcd stays the same at each step.\nSo $\\gcd(a, b) = \\gcd(b, r)$.",
            scores: { cases: 0, justified: 0, conclusion: 1 },
            failsAt: 1,
            failure: "circular-step",
          },
        ],
        hints: [
          "There are two directions: from a and b to r, and from b and r back to a.",
          "Write each number as a multiple of the common divisor, then use a = qb + r.",
          "If two pairs have exactly the same common divisors, what can you say about their greatest ones?",
        ],
      },
    ),
  }),
  written({
    id: "pr-proof-six",
    concept: "num.primes",
    mode: "reasoning",
    difficulty: 1.4,
    slot: "pr-which-prime",
    ...proof("Prove that every prime greater than 3 is one more or one less than a multiple of 6.", {
      rubric: [
        {
          criterion: "strategy",
          guide:
            "Uses the division theorem to write the prime as $6q + r$ with $0 \\le r < 6$, or another route that works.",
        },
        {
          criterion: "cases",
          guide:
            "Deals with every remainder: shows that $r = 0, 2, 4$ make the number even and $r = 3$ makes it a multiple of 3, and that either way it is too big to be 2 or 3, so it is not prime.",
        },
        {
          criterion: "conclusion",
          guide: "Concludes that $r = 1$ or $r = 5$, so the prime is $6q + 1$ or $6q + 5 = 6(q + 1) - 1$.",
        },
      ],
      solution: [
        "Let $p$ be a prime greater than 3. By the division theorem, $p = 6q + r$ with $0 \\le r < 6$.",
        "If $r = 0$, $2$ or $4$, then $p = 2(3q + \\tfrac{r}{2})$ is even and greater than 2, so it is not prime.",
        "If $r = 3$, then $p = 3(2q + 1)$ is a multiple of 3 and greater than 3, so it is not prime.",
        "So $r = 1$ or $r = 5$.",
        "If $r = 1$, then $p = 6q + 1$ is one more than a multiple of 6.",
        "If $r = 5$, then $p = 6q + 5 = 6(q + 1) - 1$ is one less than a multiple of 6.",
      ].join("\n"),
      anchors: [
        {
          label: "complete",
          answer: [
            "Write $p = 6q + r$ with $0 \\le r \\le 5$, by the division theorem.",
            "$r = 0, 2, 4$ make $p$ even, and $p > 2$, so $p$ would not be prime.",
            "$r = 3$ makes $p = 3(2q + 1)$, a multiple of 3 bigger than 3, so not prime.",
            "So $r$ is 1 or 5, and $p = 6q + 1$ or $p = 6(q + 1) - 1$.",
          ].join("\n"),
          scores: { strategy: 2, cases: 2, conclusion: 2 },
          failsAt: null,
        },
        {
          label: "examples only",
          answer:
            "$5 = 6 - 1$, $7 = 6 + 1$, $11 = 12 - 1$ and $13 = 12 + 1$.\nSo every prime above 3 is next to a multiple of 6.",
          scores: { strategy: 0, cases: 0, conclusion: 0 },
          failsAt: 2,
          failure: "quantifier-slip",
        },
        {
          label: "forgets remainder 3",
          answer: [
            "Write $p = 6q + r$ with $0 \\le r < 6$.",
            "If $r$ is 0, 2 or 4, $p$ is even, so it is not prime.",
            "So $r = 1$ or $r = 5$, and $p$ is next to a multiple of 6.",
          ].join("\n"),
          scores: { strategy: 2, cases: 1, conclusion: 1 },
          failsAt: 3,
          failure: "missing-case",
        },
      ],
      hints: [
        "Use the division theorem with 6.",
        "List the six possible remainders. Which make the number even? Which make it a multiple of 3?",
        "Why can a number that is even and greater than 2 not be prime?",
      ],
    }),
  }),
  written({
    id: "pr-proof-twelve-power",
    concept: "num.prime-factorisation",
    mode: "reasoning",
    difficulty: 1.3,
    slot: "pr-divisors",
    ...proof("Prove that no power $12^n$, for a whole number $n \\ge 1$, ends in the digit 0.", {
      rubric: [
        {
          criterion: "strategy",
          guide:
            "Turns ending in 0 into being a multiple of 10, and so into having the prime 5 in its prime factorisation, since $10 = 2 \\times 5$.",
        },
        {
          criterion: "justified",
          guide:
            "Writes $12^n = 2^{2n} \\times 3^{n}$, a prime factorisation with no 5, and uses that a number has only one prime factorisation, so no factorisation of $12^n$ can contain a 5.",
        },
        {
          criterion: "conclusion",
          guide: "Concludes that 10 does not divide $12^n$, so its last digit is not 0.",
        },
      ],
      solution: [
        "A whole number ends in 0 exactly when it is a multiple of 10: its value is 10 times the number its other digits make, plus its last digit.",
        "If 10 divided $12^n$, then $12^n = 10k = 2 \\times 5 \\times k$ for a whole number $k$, and factorising $k$ into primes would give a prime factorisation of $12^n$ with a 5 in it.",
        "But $12 = 2^2 \\times 3$, so $12^n = 2^{2n} \\times 3^{n}$, a prime factorisation with no 5.",
        "A number has only one prime factorisation, apart from the order of the factors, so both cannot be true.",
        "So 10 does not divide $12^n$, and $12^n$ does not end in 0.",
      ].join("\n"),
      anchors: [
        {
          label: "complete",
          answer: [
            "Ending in 0 means being a multiple of $10 = 2 \\times 5$, so 5 would be one of its prime factors.",
            "$12^n = 2^{2n} \\times 3^n$, and prime factorisation is unique, so 5 is not a prime factor of $12^n$.",
            "So $12^n$ is not a multiple of 10 and does not end in 0.",
          ].join("\n"),
          scores: { strategy: 2, justified: 2, conclusion: 2 },
          failsAt: null,
        },
        {
          label: "checks a few powers",
          answer: "$12, 144, 1728, 20736$ end in 2, 4, 8 and 6.\nSo no power of 12 ends in 0.",
          scores: { strategy: 0, justified: 0, conclusion: 1 },
          failsAt: 2,
          failure: "quantifier-slip",
        },
        {
          label: "forgets that factorisation is unique",
          answer: [
            "$12^n = 2^{2n} \\times 3^n$, which has no 5 in it.",
            "To end in 0 it would need a factor of 5.",
            "So $12^n$ does not end in 0.",
          ].join("\n"),
          scores: { strategy: 2, justified: 1, conclusion: 2 },
          failsAt: 3,
          failure: "unjustified-step",
        },
      ],
      hints: [
        "A number ends in 0 exactly when 10 divides it. Which primes make 10?",
        "Write 12 to the n as a product of primes.",
        "Could some other way of writing 12 to the n as a product of primes contain a 5? Which theorem settles it?",
      ],
    }),
  }),
];
