import "server-only";
import { program, proof } from "@/content/make";
import { written } from "@/engine/learn/items";

const F = "__import__('fractions').Fraction";

/** The questions written for For all, there exists, and proof, each served as written. */
export const questions = [
  // Every and some.
  written({
    id: "pf-count-counterexamples",
    concept: "logic.quantifiers",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 30,
    slot: "pf-all-some",
    prompt: "Over the domain {1, 2, …, 10}, how many counterexamples are there to ∀n (n² < 50)?",
    question: { kind: "number" },
    key: { kind: "number", value: 3 },
    wrong: ["7", "2", "4"],
    check: "sum(1 for n in range(1, 11) if not n * n < 50)",
    explanation:
      "n² < 50 fails for 8, 9 and 10, whose squares are 64, 81 and 100, while 7² = 49 is still below 50. That is three counterexamples, and any one of them shows that the ∀ is false.",
    hints: ["A counterexample is an n in the domain for which n² < 50 is false.", "Which is the first square past 50?"],
  }),
  written({
    id: "pf-all-any",
    concept: "logic.quantifiers",
    mode: "fluency",
    difficulty: -0.3,
    seconds: 35,
    slot: "pf-all-some",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `marks = [72, 45, 90, 61]
print(all(m >= 50 for m in marks))
print(any(m >= 90 for m in marks))
`,
    },
    key: { kind: "output", expected: "False\nTrue" },
    wrong: ["True\nTrue", "False\nFalse", "True\nFalse"],
    explanation:
      "all is ∀: 45 is below 50, so not every mark is at least 50, and it prints False. any is ∃: 90 is at least 90, so some mark is, and it prints True.",
    hints: ["all needs every mark to pass the test; any needs just one."],
  }),
  written({
    id: "pf-example-enough",
    concept: "logic.quantifiers",
    mode: "fluency",
    difficulty: -0.8,
    seconds: 25,
    slot: "pf-all-some",
    prompt: "What is enough to prove that some prime is even?",
    question: { kind: "word" },
    key: {
      kind: "word",
      expected: "one example",
      accept: ["an example", "a single example", "one even prime", "the example 2", "2"],
    },
    wrong: ["an example of an odd prime", "a counterexample", "a truth table"],
    explanation:
      "∃x P(x) needs one x that works, and 2 is prime and even. An odd prime shows nothing about even ones, and a counterexample refutes a ∀, not an ∃.",
    hints: ["“Some prime is even” is ∃p (p is even). What makes an ∃ true?"],
  }),
  written({
    id: "pf-divisors",
    concept: "logic.quantifiers",
    mode: "reasoning",
    difficulty: 0.3,
    seconds: 60,
    slot: "pf-all-some",
    prompt: "Over the domain {1, 2, …, 12}, for how many x is ∃y (x · y = 12) true?",
    question: { kind: "number" },
    key: { kind: "number", value: 6 },
    check: "sum(1 for x in range(1, 13) if any(x * y == 12 for y in range(1, 13)))",
    explanation:
      "∃y (x · y = 12) says that x divides 12. The divisors of 12 are 1, 2, 3, 4, 6 and 12, and each has its y in the domain: 12, 6, 4, 3, 2 and 1. That makes 6.",
    hints: ["For a given x, when is there a whole number y with x · y = 12?"],
  }),
  written({
    id: "pf-write-counterexample",
    concept: "logic.quantifiers",
    mode: "reasoning",
    difficulty: 0.8,
    slot: "pf-all-some",
    ...program(
      "A claim says ∀n (n² + n + c is prime), for the whole numbers n from 0 to some limit. Fix `first_counterexample(c, limit)` so that it returns the smallest whole number `n` from 0 to `limit`, both included, for which n² + n + c is not prime, or `None` when there is none, so the claim holds that far.",
      {
        fileName: "counterexample.py",
        starterCode: `def is_prime(n):
    if n < 2:
        return False
    return all(n % d != 0 for d in range(2, int(n ** 0.5) + 1))


def first_counterexample(c, limit):
    for n in range(1, limit):
        if not is_prime(n * n + n + c):
            return n
`,
        tests: `def test_finds_the_first():
    expect_equal(first_counterexample(11, 100), 10)
    expect_equal(first_counterexample(2, 10), 1)


def test_starts_at_zero():
    expect_equal(first_counterexample(4, 10), 0)


def test_includes_the_limit():
    expect_equal(first_counterexample(41, 40), 40)


def test_none_when_every_one_is_prime():
    expect_equal(first_counterexample(41, 39), None)
`,
      },
      `def is_prime(n):
    if n < 2:
        return False
    return all(n % d != 0 for d in range(2, int(n ** 0.5) + 1))


def first_counterexample(c, limit):
    for n in range(limit + 1):
        if not is_prime(n * n + n + c):
            return n
    return None
`,
      ["Which values of n does the claim cover, from where to where?", "Which of them does range(1, limit) leave out?"],
    ),
  }),

  // Negating a quantifier.
  written({
    id: "pf-not-all",
    concept: "logic.quantifiers",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 20,
    slot: "pf-negate",
    prompt: "Which sentence is equivalent to ¬∀x P(x)?",
    question: { kind: "word" },
    key: { kind: "word", expected: "∃x ¬P(x)", accept: ["∃x ~P(x)", "∃x¬P(x)"] },
    wrong: ["∀x ¬P(x)", "¬∃x P(x)", "∃x P(x)"],
    explanation:
      "“Not every x has P” means some x lacks it: ∃x ¬P(x). ∀x ¬P(x) and ¬∃x P(x) both say that no x has P, which is stronger.",
    hints: ["What does one x without P do to “every x has P”?"],
  }),
  written({
    id: "pf-negate-some-fails",
    concept: "logic.quantifiers",
    mode: "fluency",
    difficulty: -0.3,
    seconds: 25,
    slot: "pf-negate",
    prompt: "What is the negation of “some test fails”?",
    question: { kind: "word" },
    key: {
      kind: "word",
      expected: "every test passes",
      accept: ["all tests pass", "no test fails", "all the tests pass"],
    },
    wrong: ["some test passes", "every test fails", "no test passes"],
    explanation:
      "¬∃t F(t) is ∀t ¬F(t): every test does not fail, that is, every test passes. “Some test passes” can be true alongside “some test fails”, so it is not the negation.",
    hints: ["A not in front of ∃ becomes a ∀ with the not inside."],
  }),

  // Order matters.
  written({
    id: "pf-order-whole",
    concept: "logic.quantifiers",
    mode: "fluency",
    difficulty: 0,
    seconds: 35,
    slot: "pf-order",
    prompt:
      "Which quantifiers, one ∀ and one ∃, put in front of (y > x), make a true sentence about the whole numbers 0, 1, 2, …?",
    question: { kind: "word" },
    key: { kind: "word", expected: "∀x ∃y", accept: ["∀x∃y"] },
    wrong: ["∃y ∀x", "∃x ∀y", "∀y ∃x"],
    explanation:
      "∀x ∃y (y > x) says every number has a bigger one, such as x + 1, which is true. ∃y ∀x would need one number bigger than every number, itself included. ∃x ∀y would need an x below every y, x itself included, and ∀y ∃x fails at y = 0, as no whole number is below 0.",
    hints: ["In ∀x ∃y, y may depend on x. In ∃y ∀x, one y must do for every x."],
  }),
  written({
    id: "pf-domain-smallest",
    concept: "logic.quantifiers",
    mode: "reasoning",
    difficulty: 0.4,
    seconds: 60,
    slot: "pf-order",
    prompt:
      "Over the integers, ∀x ∃y (x + y = 0) is true, with y = −x. Over the whole numbers 0, 1, 2, …, it is false. What is the smallest whole number x for which no whole number y works?",
    question: { kind: "number" },
    key: { kind: "number", value: 1 },
    check: "min(x for x in range(0, 50) if not any(x + y == 0 for y in range(0, 100)))",
    explanation:
      "For x = 0, y = 0 works. For x = 1, y would have to be −1, which is not a whole number, so 1 is the smallest counterexample.",
    hints: ["Try x = 0 first. Which y makes x + y = 0?"],
  }),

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

  // Contradiction, cases and disproof.
  written({
    id: "pf-assume-rational",
    concept: "logic.proof-methods",
    mode: "fluency",
    difficulty: -0.3,
    seconds: 25,
    slot: "pf-indirect",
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
    id: "pf-cases-mod3",
    concept: "logic.proof-methods",
    mode: "fluency",
    difficulty: -0.2,
    seconds: 30,
    slot: "pf-indirect",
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
    concept: "logic.proof-methods",
    mode: "fluency",
    difficulty: -0.6,
    seconds: 25,
    slot: "pf-indirect",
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
    concept: "logic.proof-methods",
    mode: "reasoning",
    difficulty: 0.4,
    seconds: 75,
    slot: "pf-indirect",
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
    id: "pf-proof-three",
    concept: "logic.proof-methods",
    mode: "reasoning",
    difficulty: 1,
    slot: "pf-indirect",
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
    id: "pf-proof-root-two-plus-one",
    concept: "logic.proof-methods",
    mode: "reasoning",
    difficulty: 0.8,
    slot: "pf-indirect",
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
    id: "pf-proof-n2-plus-n",
    concept: "logic.proof-methods",
    mode: "reasoning",
    difficulty: 0.6,
    slot: "pf-indirect",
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
];
