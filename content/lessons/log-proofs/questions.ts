import "server-only";
import { proof } from "@/content/make";
import { written } from "@/engine/learn/items";

const F = "__import__('fractions').Fraction";

/** The questions written for Proofs in words, each served as written. */
export const questions = [
  // Direct proof and the contrapositive.
  written({
    id: "pf-name-contrapositive",
    concept: "logic.proof-methods",
    mode: "fluency",
    difficulty: -0.3,
    seconds: 30,
    slot: "pf-direct",
    prompt:
      "To prove “if n² is odd, then n is odd”, a proof shows that if n is even, then n² is even. Which method of proof is that?",
    question: { kind: "word" },
    key: {
      kind: "word",
      expected: "contrapositive",
      accept: ["proof by contrapositive", "by contrapositive", "contraposition", "the contrapositive"],
    },
    wrong: ["contradiction", "cases", "converse"],
    explanation:
      "The contrapositive of “if n² is odd, then n is odd” is “if n is not odd, then n² is not odd”, that is, if n is even, then n² is even. A conditional and its contrapositive are equivalent, so proving one proves the other.",
    hints: ["What are the if part and the then part of the claim, and of what the proof shows?"],
  }),
  written({
    id: "pf-arbitrary",
    concept: "logic.proof-methods",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 25,
    slot: "pf-direct",
    prompt: "What does a direct proof of ∀x (P(x) → Q(x)) begin with?",
    question: { kind: "word" },
    key: { kind: "word", expected: "an arbitrary x", accept: ["arbitrary x", "an arbitrary element", "any x"] },
    wrong: ["a typical example", "the smallest x", "a counterexample"],
    explanation:
      "It takes an arbitrary x, assuming only P(x), and reaches Q(x). Since nothing else was assumed about x, the same steps work for every x. An example, however typical, shows only that one case.",
    hints: ["The proof must work for every x at once. What can it assume about x?"],
  }),
  written({
    id: "pf-proof-odd-product",
    concept: "logic.proof-methods",
    mode: "reasoning",
    difficulty: 0.6,
    slot: "pf-direct",
    ...proof("Prove that the product of two odd whole numbers is odd.", {
      rubric: [
        {
          criterion: "claim",
          guide:
            "States what is assumed, that a and b are odd, and what is to be shown, that ab is odd, for any odd a and b, not particular ones.",
        },
        {
          criterion: "definitions",
          guide:
            "Uses the definition of odd exactly: a = 2m + 1 and b = 2n + 1 for whole numbers m and n, with a different letter for each number.",
          concepts: ["num.divisibility"],
        },
        {
          criterion: "justified",
          guide: "Expands (2m + 1)(2n + 1) = 4mn + 2m + 2n + 1 correctly and writes it as 2(2mn + m + n) + 1.",
        },
        {
          criterion: "conclusion",
          guide:
            "Concludes that ab is odd because it is twice a whole number plus 1, saying that 2mn + m + n is a whole number.",
        },
      ],
      solution: [
        "Let $a$ and $b$ be odd whole numbers.",
        "By the definition of odd, $a = 2m + 1$ and $b = 2n + 1$ for some whole numbers $m$ and $n$.",
        "Then $ab = (2m + 1)(2n + 1) = 4mn + 2m + 2n + 1 = 2(2mn + m + n) + 1$.",
        "Since $2mn + m + n$ is a whole number, $ab$ is twice a whole number plus 1, so $ab$ is odd.",
      ].join("\n"),
      anchors: [
        {
          label: "complete",
          answer: [
            "Let $a$ and $b$ be odd, so $a = 2m + 1$ and $b = 2n + 1$ for whole numbers $m$ and $n$.",
            "$ab = 4mn + 2m + 2n + 1 = 2(2mn + m + n) + 1$.",
            "$2mn + m + n$ is a whole number, so $ab$ is odd.",
          ].join("\n"),
          scores: { claim: 2, definitions: 2, justified: 2, conclusion: 2 },
          failsAt: null,
        },
        {
          label: "one letter for both numbers",
          answer: [
            "Let $a$ and $b$ be odd, so $a = 2k + 1$ and $b = 2k + 1$.",
            "$ab = (2k + 1)^2 = 4k^2 + 4k + 1 = 2(2k^2 + 2k) + 1$.",
            "So $ab$ is odd.",
          ].join("\n"),
          scores: { claim: 2, definitions: 0, justified: 1, conclusion: 1 },
          failsAt: 1,
          failure: "quantifier-slip",
        },
        {
          label: "examples only",
          answer:
            "$3 \\times 5 = 15$, $7 \\times 9 = 63$ and $11 \\times 13 = 143$ are all odd.\nSo the product of two odd numbers is always odd.",
          scores: { claim: 1, definitions: 0, justified: 0, conclusion: 0 },
          failsAt: 2,
          failure: "quantifier-slip",
        },
        {
          label: "leaves the last step to the reader",
          answer: [
            "Let $a = 2m + 1$ and $b = 2n + 1$ be odd, with $m$ and $n$ whole numbers.",
            "$ab = 4mn + 2m + 2n + 1$.",
            "So $ab$ is odd.",
          ].join("\n"),
          scores: { claim: 2, definitions: 2, justified: 1, conclusion: 1 },
          failsAt: null,
        },
      ],
      hints: [
        "Write each odd number with the definition of odd, using a different letter for each.",
        "Multiply out, then take out a factor of 2 from every term you can.",
      ],
    }),
  }),

  written({
    id: "pm-converse",
    concept: "logic.proof-methods",
    mode: "fluency",
    difficulty: -0.3,
    seconds: 30,
    slot: "pf-direct",
    prompt:
      "A proof assumes that n is even and shows that n² is even. Which statement related to “if n² is even, then n is even” has it proved?",
    question: { kind: "word" },
    key: { kind: "word", expected: "its converse", accept: ["the converse", "converse"] },
    wrong: ["its contrapositive", "the statement itself", "its negation"],
    explanation:
      "Assuming n is even and reaching n² even proves “if n is even, then n² is even”: the if and then parts swapped, which is the converse. It is true, but it is a different statement, and proves nothing about the original.",
    hints: ["Which part did the proof assume, and which did it reach?"],
  }),
  written({
    id: "pm-contrapositive-of",
    concept: "logic.proof-methods",
    mode: "fluency",
    difficulty: 0,
    seconds: 35,
    slot: "pf-direct",
    prompt: "With E(n) for “3n + 1 is even” and O(n) for “n is odd”, what is the contrapositive of E(n) → O(n)?",
    question: { kind: "word" },
    key: { kind: "word", expected: "¬O(n) → ¬E(n)", accept: ["¬O(n)→¬E(n)", "~O(n) → ~E(n)"] },
    wrong: ["O(n) → E(n)", "¬E(n) → ¬O(n)", "E(n) ∧ ¬O(n)"],
    explanation:
      "The contrapositive swaps the two parts and negates both: ¬O(n) → ¬E(n), that is, if n is even, then 3n + 1 is odd. O(n) → E(n) is the converse, ¬E(n) → ¬O(n) the inverse, and E(n) ∧ ¬O(n) the negation.",
    hints: ["Swap the parts, and put a not on each."],
  }),
  written({
    id: "pm-flaw-converse",
    concept: "logic.proof-methods",
    mode: "reasoning",
    difficulty: 0.3,
    seconds: 75,
    slot: "pf-direct",
    prompt:
      "A proof that if n² is a multiple of 4, then n is even: (1) Let n be even, so n = 2k. (2) Then n² = 4k². (3) So n² is a multiple of 4. (4) Hence if n² is a multiple of 4, then n is even. Which is the first line that does not follow?",
    question: { kind: "number" },
    key: { kind: "number", value: 4 },
    check: "4",
    explanation:
      "Lines 1 to 3 are right, but they prove “if n is even, then n² is a multiple of 4”, the converse. Line 4 claims the original from it, which does not follow. A proof of the original assumes n² is a multiple of 4, or, through the contrapositive, that n is odd.",
    hints: ["What did lines 1 to 3 assume, and what did they reach?", "Is that the claim or its converse?"],
  }),
  written({
    id: "pm-flaw-examples",
    concept: "logic.proof-methods",
    mode: "reasoning",
    difficulty: 0,
    seconds: 60,
    slot: "pf-direct",
    prompt:
      "A proof that the sum of two even numbers is even: (1) 4 + 6 = 10, which is even. (2) 8 + 12 = 20, which is even. (3) 0 + 2 = 2, which is even. (4) So the sum of any two even numbers is even. Which is the first line that does not follow?",
    question: { kind: "number" },
    key: { kind: "number", value: 4 },
    check: "4",
    explanation:
      "Lines 1 to 3 are three true examples, but no number of examples proves a ∀ over infinitely many pairs, so line 4 does not follow. A direct proof takes arbitrary even numbers, 2m and 2n, and shows 2m + 2n = 2(m + n).",
    hints: ["Each example is right. What do they show about every pair?"],
  }),
  written({
    id: "pm-flaw-same-letter",
    concept: "logic.proof-methods",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 75,
    slot: "pf-direct",
    prompt:
      "A proof that the sum of two odd numbers is never a multiple of 4: (1) Let a and b be odd. (2) Then a = 2k + 1 and b = 2k + 1. (3) So a + b = 4k + 2. (4) So a + b is 2 more than a multiple of 4, and never a multiple of 4. Which is the first line that does not follow?",
    question: { kind: "number" },
    key: { kind: "number", value: 2 },
    check: "2",
    explanation:
      "Line 2 gives a and b the same k, which assumes a = b: true of 3 and 3, but not of 3 and 5, whose sum 8 is a multiple of 4. Arbitrary odd numbers need letters of their own, a = 2m + 1 and b = 2n + 1, and then a + b = 2(m + n + 1), which is even and may or may not be a multiple of 4.",
    hints: ["Are a and b allowed to be different numbers?"],
  }),
  written({
    id: "pm-contrapositive-value",
    concept: "logic.proof-methods",
    mode: "reasoning",
    difficulty: 0.3,
    seconds: 75,
    slot: "pf-direct",
    prompt:
      "To prove “if n² + 4n + 3 is odd, then n is even” through its contrapositive, a proof takes n odd, n = 2k + 1, and writes n² + 4n + 3 as 2(…). With k = 5, what number is in the brackets?",
    question: { kind: "number" },
    key: { kind: "number", value: 84 },
    check: "((2 * 5 + 1) ** 2 + 4 * (2 * 5 + 1) + 3) // 2",
    explanation:
      "With k = 5, n = 11 and n² + 4n + 3 = 121 + 44 + 3 = 168 = 2 × 84. In the proof, (2k + 1)² + 4(2k + 1) + 3 = 4k² + 12k + 8 = 2(2k² + 6k + 4), so for odd n the expression is even, which is the contrapositive.",
    hints: ["What does the contrapositive assume about n?", "Work out n² + 4n + 3 for n = 11."],
  }),

  // Proof by contradiction.
  written({
    id: "pf-assume-rational",
    concept: "logic.contradiction",
    mode: "fluency",
    difficulty: -0.3,
    seconds: 25,
    slot: "pf-contradiction",
    prompt: "A proof by contradiction that √3 is irrational begins by assuming what?",
    question: { kind: "word" },
    key: {
      kind: "word",
      expected: "√3 is rational",
      accept: ["root 3 is rational", "sqrt 3 is rational", "√3 is a fraction", "it is rational"],
    },
    wrong: ["√3 is irrational", "3 is not a square", "√3 is an integer"],
    explanation:
      "Proof by contradiction assumes the negation of what is to be proved: that √3 is rational, a fraction p/q in its simplest form, and then reaches a contradiction from it.",
    hints: ["What is the negation of “√3 is irrational”?"],
  }),
  written({
    id: "pf-proof-root-two-plus-one",
    concept: "logic.contradiction",
    mode: "reasoning",
    difficulty: 0.8,
    slot: "pf-contradiction",
    ...proof("Using that $\\sqrt{2}$ is irrational, prove that $\\sqrt{2} + 1$ is irrational.", {
      rubric: [
        {
          criterion: "strategy",
          guide:
            "Assumes, for a contradiction, that √2 + 1 is rational, equal to p/q for whole numbers p and q with q ≠ 0.",
        },
        {
          criterion: "justified",
          guide:
            "Rearranges correctly to √2 = (p − q)/q, and says why that is rational: p − q and q are integers, and q ≠ 0.",
        },
        {
          criterion: "conclusion",
          guide:
            "Names the contradiction, that √2 would be rational although it is irrational, and concludes that √2 + 1 is irrational.",
        },
      ],
      solution: [
        "Suppose, for a contradiction, that $\\sqrt{2} + 1$ is rational: $\\sqrt{2} + 1 = \\frac{p}{q}$ for whole numbers $p$ and $q$ with $q \\ne 0$.",
        "Subtracting 1, $\\sqrt{2} = \\frac{p}{q} - 1 = \\frac{p - q}{q}$.",
        "$p - q$ and $q$ are integers and $q \\ne 0$, so $\\frac{p - q}{q}$ is rational, and so $\\sqrt{2}$ would be rational.",
        "That contradicts the irrationality of $\\sqrt{2}$, so the assumption is false: $\\sqrt{2} + 1$ is irrational.",
      ].join("\n"),
      anchors: [
        {
          label: "complete",
          answer: [
            "Suppose $\\sqrt{2} + 1 = \\frac{p}{q}$ with $p$, $q$ whole numbers and $q \\ne 0$.",
            "Then $\\sqrt{2} = \\frac{p - q}{q}$, a fraction of integers with $q \\ne 0$, so $\\sqrt{2}$ is rational.",
            "That contradicts $\\sqrt{2}$ being irrational, so $\\sqrt{2} + 1$ is irrational.",
          ].join("\n"),
          scores: { strategy: 2, justified: 2, conclusion: 2 },
          failsAt: null,
        },
        {
          label: "assumes what is to be shown",
          answer:
            "$\\sqrt{2}$ is irrational, and adding 1 to an irrational number always gives an irrational number.\nSo $\\sqrt{2} + 1$ is irrational.",
          scores: { strategy: 0, justified: 0, conclusion: 1 },
          failsAt: 1,
          failure: "circular-step",
        },
        {
          label: "squares wrongly",
          answer: [
            "Suppose $\\sqrt{2} + 1 = \\frac{p}{q}$.",
            "Squaring, $2 + 1 = \\frac{p^2}{q^2}$, so $p^2 = 3q^2$.",
            "That is impossible, so $\\sqrt{2} + 1$ is irrational.",
          ].join("\n"),
          scores: { strategy: 1, justified: 0, conclusion: 1 },
          failsAt: 2,
          failure: "unjustified-step",
        },
        {
          label: "never says why the fraction is rational",
          answer: [
            "Suppose $\\sqrt{2} + 1 = \\frac{p}{q}$.",
            "Then $\\sqrt{2} = \\frac{p}{q} - 1$.",
            "This contradicts $\\sqrt{2}$ being irrational, so $\\sqrt{2} + 1$ is irrational.",
          ].join("\n"),
          scores: { strategy: 1, justified: 1, conclusion: 2 },
          failsAt: 3,
          failure: "unjustified-step",
        },
      ],
      hints: [
        "Suppose the opposite, and write √2 + 1 as a fraction.",
        "Get √2 on its own. Is what you are left with a fraction of integers?",
      ],
    }),
  }),
  written({
    id: "pc-largest",
    concept: "logic.contradiction",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 30,
    slot: "pf-contradiction",
    prompt: "A proof by contradiction that there is no largest whole number begins by assuming that there is what?",
    question: { kind: "word" },
    key: {
      kind: "word",
      expected: "a largest whole number",
      accept: ["a biggest whole number", "a greatest whole number", "there is a largest whole number"],
    },
    wrong: ["no largest whole number", "a smallest whole number", "infinitely many whole numbers"],
    explanation:
      "It assumes the negation of what is to be proved: that some whole number N is the largest. Then N + 1 is a whole number larger than N, a contradiction, so there is no largest.",
    hints: ["What is the negation of “there is no largest whole number”?"],
  }),
  written({
    id: "pc-euclid-number",
    concept: "logic.contradiction",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 30,
    slot: "pf-contradiction",
    prompt:
      "Euclid's proof, given the list of primes 2, 3, 5 and 7, multiplies them and adds 1. What number does it build?",
    question: { kind: "number" },
    key: { kind: "number", value: 211 },
    wrong: ["210", "17", "212"],
    check: "2 * 3 * 5 * 7 + 1",
    explanation:
      "2 × 3 × 5 × 7 = 210, and adding 1 gives 211. Each of 2, 3, 5 and 7 leaves 1 over when it divides 211, so none of them is a factor of it.",
    hints: ["Multiply first, then add 1."],
  }),
  written({
    id: "pc-remainder",
    concept: "logic.contradiction",
    mode: "fluency",
    difficulty: 0,
    seconds: 35,
    slot: "pf-contradiction",
    prompt: "In Euclid's proof, N = 2 × 3 × 5 × 7 × 11 + 1. What does N leave over on division by 7?",
    question: { kind: "number" },
    key: { kind: "number", value: 1 },
    wrong: ["0", "6", "4"],
    check: "(2 * 3 * 5 * 7 * 11 + 1) % 7",
    explanation:
      "2 × 3 × 5 × 7 × 11 is a multiple of 7, so N is 1 more than a multiple of 7 and leaves 1 over. The same holds for every prime on the list, which is why none of them divides N.",
    hints: ["Is 2 × 3 × 5 × 7 × 11 a multiple of 7?"],
  }),
  written({
    id: "pc-smallest-factor",
    concept: "logic.contradiction",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 90,
    slot: "pf-contradiction",
    prompt:
      "Euclid's number for the list 2, 3, 5, 7, 11, 13 is 2 × 3 × 5 × 7 × 11 × 13 + 1 = 30,031, which is not prime. What is its smallest prime factor?",
    question: { kind: "number" },
    key: { kind: "number", value: 59 },
    check: "min(d for d in range(2, 30032) if 30031 % d == 0)",
    explanation:
      "None of 2, 3, 5, 7, 11 and 13 divides 30,031, as each leaves 1 over, so its smallest prime factor is larger than 13. Trying 17, 19 and on, the first that divides it is 59: 30,031 = 59 × 509. Both are primes missing from the list, which is all the proof needs.",
    hints: ["Which primes can you rule out at once?", "Try the primes from 17 upwards."],
  }),
  written({
    id: "pc-flaw",
    concept: "logic.contradiction",
    mode: "reasoning",
    difficulty: 0.8,
    seconds: 90,
    slot: "pf-contradiction",
    prompt:
      "A proof that √9 is irrational: (1) Suppose √9 = p/q, a fraction in its simplest form. (2) Then p² = 9q², so 3 divides p², and so 3 divides p: p = 3r. (3) Then 9r² = 9q², so q² = r², and so 3 divides q. (4) So 3 divides both p and q, which contradicts the fraction being in its simplest form. Which is the first line that does not follow?",
    question: { kind: "number" },
    key: { kind: "number", value: 3 },
    check: "3",
    explanation:
      "Line 3 reaches q² = r² correctly, but that says nothing about 3 dividing q: q = r = 1 fits. In the proof for √2, p² = 2q² leads to q² = 2r², which does make q² even. Here √9 = 3/1, so no contradiction can come.",
    hints: ["√9 is 3, so the proof must break somewhere. Check each step against p = 3 and q = 1."],
  }),
  written({
    id: "pc-no-solution",
    concept: "logic.contradiction",
    mode: "reasoning",
    difficulty: 0.3,
    seconds: 60,
    slot: "pf-contradiction",
    prompt:
      "To prove that 3x + 6y = 100 has no solution in whole numbers, a proof supposes that whole numbers x and y solve it. The left side is then a multiple of which number greater than 1, which 100 is not?",
    question: { kind: "number" },
    key: { kind: "number", value: 3 },
    check: "__import__('math').gcd(3, 6)",
    explanation:
      "3x + 6y = 3(x + 2y), a multiple of 3 for any whole x and y. But 100 leaves 1 over on division by 3, so it is not a multiple of 3: a contradiction, and no solution exists.",
    hints: ["Take out a common factor on the left."],
  }),
  written({
    id: "pc-difference",
    concept: "logic.contradiction",
    mode: "reasoning",
    difficulty: 0.3,
    seconds: 60,
    slot: "pf-contradiction",
    prompt:
      "In Euclid's proof, N = 2 × 3 × 5 + 1 = 31, and the proof supposes that a prime q on the list divides N. Then q divides N − 2 × 3 × 5 as well, being a factor of both. What number is that?",
    question: { kind: "number" },
    key: { kind: "number", value: 1 },
    check: "(2 * 3 * 5 + 1) - 2 * 3 * 5",
    explanation:
      "N − 2 × 3 × 5 = 31 − 30 = 1. A number that divides two numbers divides their difference, so q would divide 1, which no prime does. That is the contradiction.",
    hints: ["Work out 31 − 30.", "Can a prime divide it?"],
  }),
  written({
    id: "pc-proof-smallest",
    concept: "logic.contradiction",
    mode: "reasoning",
    difficulty: 0.8,
    slot: "pf-contradiction",
    ...proof("Prove by contradiction that there is no smallest positive fraction.", {
      rubric: [
        {
          criterion: "strategy",
          guide:
            "Supposes, for a contradiction, that there is a smallest positive fraction, names it, and aims to find a positive fraction smaller still.",
          concepts: ["logic.contradiction"],
        },
        {
          criterion: "justified",
          guide:
            "Shows that $\\frac{r}{2}$ is a fraction (if $r = \\frac{p}{q}$, then $\\frac{r}{2} = \\frac{p}{2q}$), that it is positive, and that it is less than $r$, since $r - \\frac{r}{2} = \\frac{r}{2} > 0$.",
          concepts: ["num.fractions"],
        },
        {
          criterion: "conclusion",
          guide:
            "Says that this contradicts $r$ being the smallest, so the supposition is false and there is no smallest positive fraction.",
        },
      ],
      solution: [
        "Suppose, for a contradiction, that there is a smallest positive fraction, $r = \\frac{p}{q}$ with $p$ and $q$ positive whole numbers.",
        "Then $\\frac{r}{2} = \\frac{p}{2q}$ is a fraction too, and it is positive.",
        "And $r - \\frac{r}{2} = \\frac{r}{2} > 0$, so $\\frac{r}{2} < r$.",
        "So $\\frac{r}{2}$ is a positive fraction smaller than $r$, which contradicts $r$ being the smallest.",
        "So the supposition is false: there is no smallest positive fraction.",
      ].join("\n"),
      anchors: [
        {
          label: "complete",
          answer: [
            "Suppose $r = \\frac{p}{q}$ is the smallest positive fraction.",
            "$\\frac{p}{2q}$ is a positive fraction, and it is half of $r$, so smaller than $r$.",
            "That contradicts $r$ being smallest, so there is no smallest positive fraction.",
          ].join("\n"),
          scores: { strategy: 2, justified: 2, conclusion: 2 },
          failsAt: null,
        },
        {
          label: "by adding one below",
          answer: [
            "Suppose $r = \\frac{p}{q}$ is the smallest positive fraction, with $p, q \\geq 1$.",
            "Then $\\frac{p}{q + 1}$ is a positive fraction, and it is smaller than $\\frac{p}{q}$ since its bottom is bigger.",
            "So $r$ was not the smallest, a contradiction.",
          ].join("\n"),
          scores: { strategy: 2, justified: 2, conclusion: 2 },
          failsAt: null,
        },
        {
          label: "a list of small fractions",
          answer: [
            "$\\frac{1}{2}, \\frac{1}{3}, \\frac{1}{4}, \\ldots$ keep getting smaller and never stop.",
            "So there is no smallest positive fraction.",
          ].join("\n"),
          scores: { strategy: 0, justified: 1, conclusion: 1 },
          failsAt: 2,
          failure: "non-sequitur",
        },
        {
          label: "the contradiction never drawn",
          answer: [
            "Suppose $r$ is the smallest positive fraction.",
            "Then $\\frac{r}{2}$ is a positive fraction.",
            "So there is no smallest positive fraction.",
          ].join("\n"),
          scores: { strategy: 2, justified: 1, conclusion: 1 },
          failsAt: 3,
          failure: "unjustified-step",
        },
      ],
      hints: ["Suppose there is a smallest one, and call it r.", "Can you build a positive fraction smaller than r?"],
    }),
  }),

  // Cases and counterexamples.
  written({
    id: "pf-cases-mod3",
    concept: "logic.cases",
    mode: "fluency",
    difficulty: -0.2,
    seconds: 30,
    slot: "pf-cases",
    prompt:
      "A proof that n² leaves 0 or 1 over on division by 3, for every whole number n, splits into cases by what n leaves over on division by 3. How many cases does it need?",
    question: { kind: "number" },
    key: { kind: "number", value: 3 },
    wrong: ["2", "4", "1"],
    check: "len({n % 3 for n in range(100)})",
    explanation:
      "n leaves 0, 1 or 2 over, so n = 3k, 3k + 1 or 3k + 2: three cases that cover every whole number. Their squares leave 0, 1 and 1 over, since (3k + 2)² = 9k² + 12k + 4 = 3(3k² + 4k + 1) + 1.",
    hints: ["What remainders can a whole number leave on division by 3?"],
  }),
  written({
    id: "pf-disprove-enough",
    concept: "logic.cases",
    mode: "fluency",
    difficulty: -0.6,
    seconds: 25,
    slot: "pf-cases",
    prompt: "What is enough to show that “every odd number greater than 1 is prime” is false?",
    question: { kind: "word" },
    key: {
      kind: "word",
      expected: "one counterexample",
      accept: ["a counterexample", "a single counterexample", "9", "one odd composite number"],
    },
    wrong: ["three odd primes", "checking every odd number", "a truth table"],
    explanation: "One counterexample is enough: 9 is odd, greater than 1, and 3 × 3, so it is not prime.",
    hints: ["The claim is a ∀. What refutes a ∀?"],
  }),
  written({
    id: "pf-independence",
    concept: "logic.cases",
    mode: "reasoning",
    difficulty: 0.4,
    seconds: 75,
    slot: "pf-cases",
    prompt:
      "Claim: any two events of probability 1/2 are independent. Test it on one roll of a fair die, with A “the roll is even” and B “the roll is at most 3”, each of probability 1/2. What is P(A and B)? Give it as a fraction.",
    question: { kind: "expression" },
    key: { kind: "expression", expected: "\\frac{1}{6}", form: "number" },
    check: `${F}(len([r for r in range(1, 7) if r % 2 == 0 and r <= 3]), 6)`,
    explanation:
      "Only 2 is both even and at most 3, so P(A and B) = 1/6. Independence would need P(A) × P(B) = 1/2 × 1/2 = 1/4, so A and B are not independent, and this one counterexample disproves the claim.",
    hints: ["List the rolls that are in both A and B.", "Compare your answer with P(A) × P(B)."],
  }),
  written({
    id: "pf-proof-n2-plus-n",
    concept: "logic.cases",
    mode: "reasoning",
    difficulty: 0.6,
    slot: "pf-cases",
    ...proof("Prove that $n^2 + n$ is even for every whole number $n$.", {
      rubric: [
        {
          criterion: "cases",
          guide:
            "Splits into n even and n odd, or uses that one of n and n + 1 is even, and says the cases cover every whole number.",
        },
        {
          criterion: "justified",
          guide:
            "Works each case correctly: n = 2k gives n² + n = 2(2k² + k), and n = 2k + 1 gives n² + n = 4k² + 6k + 2 = 2(2k² + 3k + 1); or factorises n² + n = n(n + 1) and says a product with an even factor is even.",
        },
        {
          criterion: "conclusion",
          guide: "Concludes that n² + n is even for every whole number n, since it is even in every case.",
        },
      ],
      solution: [
        "Every whole number $n$ is even or odd, so two cases cover them all.",
        "If $n$ is even, $n = 2k$ for a whole number $k$, and $n^2 + n = 4k^2 + 2k = 2(2k^2 + k)$, which is even.",
        "If $n$ is odd, $n = 2k + 1$, and $n^2 + n = (4k^2 + 4k + 1) + (2k + 1) = 4k^2 + 6k + 2 = 2(2k^2 + 3k + 1)$, which is even.",
        "In both cases $n^2 + n$ is even, so it is even for every whole number $n$.",
      ].join("\n"),
      alternatives: [
        "Factorise: $n^2 + n = n(n + 1)$. Of $n$ and $n + 1$, one is even, so the product has an even factor and is even.",
      ],
      anchors: [
        {
          label: "complete, by factorising",
          answer: [
            "$n^2 + n = n(n + 1)$.",
            "Of $n$ and $n + 1$, one is even: $n$ itself if $n$ is even, and $n + 1$ if $n$ is odd.",
            "A product with an even factor is even, so $n^2 + n$ is even for every $n$.",
          ].join("\n"),
          scores: { cases: 2, justified: 2, conclusion: 2 },
          failsAt: null,
        },
        {
          label: "even case only",
          answer: "Let $n = 2k$.\n$n^2 + n = 4k^2 + 2k = 2(2k^2 + k)$, which is even.\nSo $n^2 + n$ is always even.",
          scores: { cases: 0, justified: 1, conclusion: 0 },
          failsAt: 3,
          failure: "missing-case",
        },
        {
          label: "examples only",
          answer:
            "$1 + 1 = 2$, $4 + 2 = 6$, $9 + 3 = 12$ and $16 + 4 = 20$ are all even.\nSo $n^2 + n$ is even for every $n$.",
          scores: { cases: 0, justified: 0, conclusion: 0 },
          failsAt: 2,
          failure: "quantifier-slip",
        },
        {
          label: "squares wrongly in the odd case",
          answer: [
            "If $n = 2k$, $n^2 + n = 2(2k^2 + k)$, which is even.",
            "If $n = 2k + 1$, $n^2 + n = 4k^2 + 2k + 1 + 2k + 1 = 4k^2 + 4k + 2 = 2(2k^2 + 2k + 1)$, which is even.",
            "So $n^2 + n$ is even for every $n$.",
          ].join("\n"),
          scores: { cases: 1, justified: 1, conclusion: 2 },
          failsAt: 2,
          failure: "unjustified-step",
        },
      ],
      hints: ["Every whole number is even or odd. Try each.", "Or factorise n² + n."],
    }),
  }),
  written({
    id: "pf-proof-three",
    concept: "logic.proof-methods",
    mode: "reasoning",
    difficulty: 1,
    slot: "pf-cases",
    ...proof("Prove that for every whole number n, if n² is a multiple of 3, then n is a multiple of 3.", {
      rubric: [
        {
          criterion: "strategy",
          guide:
            "Proves the contrapositive, that if n is not a multiple of 3 then n² is not one, and says that this proves the claim because a conditional and its contrapositive are equivalent; or argues by contradiction, supposing n² is a multiple of 3 and n is not, and reaching a contradiction from the same cases.",
          concepts: ["logic.conditionals"],
        },
        {
          criterion: "cases",
          guide:
            "Covers both ways n can fail to be a multiple of 3, n = 3k + 1 and n = 3k + 2, which between them are every whole number that is not a multiple of 3.",
          concepts: ["num.modular"],
        },
        {
          criterion: "justified",
          guide:
            "Squares each case correctly: (3k + 1)² = 3(3k² + 2k) + 1 and (3k + 2)² = 3(3k² + 4k + 1) + 1, each 1 more than a multiple of 3, so not a multiple of 3.",
        },
        {
          criterion: "conclusion",
          guide: "Concludes the original statement, not only the contrapositive or the cases.",
        },
      ],
      solution: [
        "We prove the contrapositive: if $n$ is not a multiple of 3, then $n^2$ is not a multiple of 3. A conditional and its contrapositive are equivalent, so this proves the claim.",
        "If $n$ is not a multiple of 3, it leaves 1 or 2 over on division by 3, so $n = 3k + 1$ or $n = 3k + 2$ for a whole number $k$.",
        "If $n = 3k + 1$, then $n^2 = 9k^2 + 6k + 1 = 3(3k^2 + 2k) + 1$, which leaves 1 over, so it is not a multiple of 3.",
        "If $n = 3k + 2$, then $n^2 = 9k^2 + 12k + 4 = 3(3k^2 + 4k + 1) + 1$, which also leaves 1 over.",
        "In both cases $n^2$ is not a multiple of 3. So if $n^2$ is a multiple of 3, then $n$ is a multiple of 3.",
      ].join("\n"),
      alternatives: [
        "By contradiction: suppose $n^2$ is a multiple of 3 but $n$ is not. Then $n = 3k + 1$ or $n = 3k + 2$, and in each case $n^2$ leaves 1 over on division by 3, so it is not a multiple of 3, which contradicts the supposition.",
      ],
      anchors: [
        {
          label: "complete",
          answer: [
            "I prove the contrapositive, which is equivalent: if $3 \\nmid n$ then $3 \\nmid n^2$.",
            "If $3 \\nmid n$, then $n = 3k + 1$ or $n = 3k + 2$.",
            "$(3k + 1)^2 = 3(3k^2 + 2k) + 1$ and $(3k + 2)^2 = 3(3k^2 + 4k + 1) + 1$, both 1 more than a multiple of 3.",
            "So $3 \\nmid n^2$, and by the contrapositive, if $3 \\mid n^2$ then $3 \\mid n$.",
          ].join("\n"),
          scores: { strategy: 2, cases: 2, justified: 2, conclusion: 2 },
          failsAt: null,
        },
        {
          label: "one case only",
          answer: [
            "Contrapositive: suppose $n$ is not a multiple of 3, so $n = 3k + 1$.",
            "Then $n^2 = 9k^2 + 6k + 1 = 3(3k^2 + 2k) + 1$, not a multiple of 3.",
            "So if $n^2$ is a multiple of 3, $n$ is a multiple of 3.",
          ].join("\n"),
          scores: { strategy: 1, cases: 0, justified: 1, conclusion: 1 },
          failsAt: 1,
          failure: "missing-case",
        },
        {
          label: "proves the converse",
          answer: [
            "Let $n$ be a multiple of 3, so $n = 3k$.",
            "Then $n^2 = 9k^2 = 3(3k^2)$, a multiple of 3.",
            "So if $n^2$ is a multiple of 3, then $n$ is a multiple of 3.",
          ].join("\n"),
          scores: { strategy: 0, cases: 0, justified: 1, conclusion: 0 },
          failsAt: 3,
          failure: "non-sequitur",
        },
        {
          label: "never says why the contrapositive is enough",
          answer: [
            "Suppose $n$ is not a multiple of 3. Then $n = 3k + 1$ or $n = 3k + 2$.",
            "$(3k + 1)^2 = 3(3k^2 + 2k) + 1$ and $(3k + 2)^2 = 3(3k^2 + 4k + 1) + 1$, neither a multiple of 3.",
            "So if $n^2$ is a multiple of 3, then $n$ is a multiple of 3.",
          ].join("\n"),
          scores: { strategy: 1, cases: 2, justified: 2, conclusion: 2 },
          failsAt: null,
        },
      ],
      hints: [
        "Assuming n² is a multiple of 3 gives little to work with. What does the contrapositive let you assume instead?",
        "If n is not a multiple of 3, what can it leave over on division by 3?",
      ],
    }),
  }),
  written({
    id: "cc-cover",
    concept: "logic.cases",
    mode: "fluency",
    difficulty: -0.3,
    seconds: 35,
    slot: "pf-cases",
    prompt:
      "A proof about every whole number n splits it into the cases n = 3k and n = 3k + 1, for a whole number k. Which case has it left out?",
    question: { kind: "word" },
    key: { kind: "word", expected: "n = 3k+2", accept: ["3k + 2", "3k+2", "n = 3k + 2", "n=3k+2"] },
    wrong: ["n = 3k+3", "n = 2k+1", "n = 6k"],
    explanation:
      "On division by 3, n leaves 0, 1 or 2 over, so the cases that cover every whole number are 3k, 3k + 1 and 3k + 2. A proof that leaves out 3k + 2 proves nothing about 2, 5, 8 and the rest.",
    hints: ["What remainders can n leave on division by 3?"],
  }),
  written({
    id: "cc-signs",
    concept: "logic.cases",
    mode: "fluency",
    difficulty: -0.3,
    seconds: 30,
    slot: "pf-cases",
    prompt:
      "A proof that |x · y| = |x| · |y| splits on the signs of x and y: each is either at least 0 or below 0. How many cases does it need?",
    question: { kind: "number" },
    key: { kind: "number", value: 4 },
    wrong: ["2", "3", "8"],
    check: "len([(a, b) for a in ('at least 0', 'below 0') for b in ('at least 0', 'below 0')])",
    explanation:
      "x has two cases and y has two, and each case of x goes with each case of y, so there are 2 × 2 = 4: both at least 0, x at least 0 and y below, x below and y at least 0, and both below.",
    hints: ["How many cases for x, and for each of them, how many for y?"],
  }),
  written({
    id: "cc-counterexample-smallest",
    concept: "logic.cases",
    mode: "reasoning",
    difficulty: 0.3,
    seconds: 60,
    slot: "pf-cases",
    prompt:
      "Disprove the claim that 2ⁿ + 1 is prime for every whole number n ≥ 1: what is the smallest n that is a counterexample?",
    question: { kind: "number" },
    key: { kind: "number", value: 3 },
    check: "next(n for n in range(1, 50) if not all((2 ** n + 1) % d for d in range(2, int((2 ** n + 1) ** 0.5) + 1)))",
    explanation:
      "2¹ + 1 = 3 and 2² + 1 = 5 are prime, but 2³ + 1 = 9 = 3 × 3 is not. One counterexample, checked, disproves the claim.",
    hints: ["Work out 2ⁿ + 1 for n = 1, 2, 3, … and test each for a factor."],
  }),
  written({
    id: "cc-missing-case",
    concept: "logic.cases",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 90,
    slot: "pf-cases",
    prompt:
      "A proof that n³ − n is a multiple of 3 for every whole number n: (1) If n = 3k, then n³ − n = 3(9k³ − k). (2) If n = 3k + 1, then n³ − n = (n − 1)n(n + 1) = 3k(3k + 1)(3k + 2), a multiple of 3. (3) Every whole number is 3k or 3k + 1. (4) So n³ − n is always a multiple of 3. Which is the first line that does not follow?",
    question: { kind: "number" },
    key: { kind: "number", value: 3 },
    check: "3",
    explanation:
      "Lines 1 and 2 are right, but line 3 is false: 2, 5, 8, … are 3k + 2. The cases do not cover every whole number, so the proof needs a third case, n = 3k + 2, where n + 1 = 3(k + 1) is a multiple of 3. The claim is true; this proof of it is not finished.",
    hints: ["Do the cases cover every whole number?"],
  }),
  written({
    id: "cc-cube",
    concept: "logic.cases",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 90,
    slot: "pf-cases",
    prompt:
      "A proof by cases that a cube leaves 0, 1 or 8 over on division by 9 splits n into 3k, 3k + 1 and 3k + 2. In the case n = 3k + 2, what does n³ leave over on division by 9?",
    question: { kind: "number" },
    key: { kind: "number", value: 8 },
    check: "(3 * 5 + 2) ** 3 % 9",
    explanation:
      "(3k + 2)³ = 27k³ + 54k² + 36k + 8 = 9(3k³ + 6k² + 4k) + 8, so n³ leaves 8 over. The case 3k gives 0 and 3k + 1 gives 1, and the three cases cover every n.",
    hints: ["Expand (3k + 2)³.", "Which terms are multiples of 9?"],
  }),
];
