import "server-only";
import { program, proof } from "@/content/make";
import { written } from "@/engine/learn/items";

/** The questions written for For all and there exists, each served as written. */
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

  written({
    id: "qa-restricted-all",
    concept: "logic.quantifiers",
    mode: "fluency",
    difficulty: 0,
    seconds: 35,
    slot: "pf-all-some",
    prompt: "With Prime(x) for “x is prime” and Odd(x) for “x is odd”, which sentence says “every prime is odd”?",
    question: { kind: "word" },
    key: {
      kind: "word",
      expected: "∀x (Prime(x) → Odd(x))",
      accept: ["∀x(Prime(x) → Odd(x))", "∀x (Prime(x)→Odd(x))"],
    },
    wrong: ["∀x (Prime(x) ∧ Odd(x))", "∃x (Prime(x) → Odd(x))", "∀x (Odd(x) → Prime(x))"],
    explanation:
      "“Every prime is odd” says of every x that if it is prime, it is odd: ∀x (Prime(x) → Odd(x)). With ∧ it would say that everything is a prime and odd, and with the arrow the other way round it would say every odd number is prime.",
    hints: ["“Every A is B” goes with ∀ and an if.", "Which of the two is the if part?"],
  }),
  written({
    id: "qa-restricted-some",
    concept: "logic.quantifiers",
    mode: "fluency",
    difficulty: 0,
    seconds: 35,
    slot: "pf-all-some",
    prompt: "With Prime(x) for “x is prime” and Even(x) for “x is even”, which sentence says “some prime is even”?",
    question: { kind: "word" },
    key: {
      kind: "word",
      expected: "∃x (Prime(x) ∧ Even(x))",
      accept: ["∃x(Prime(x) ∧ Even(x))", "∃x (Prime(x)∧Even(x))"],
    },
    wrong: ["∃x (Prime(x) → Even(x))", "∀x (Prime(x) ∧ Even(x))", "∃x (Even(x) → Prime(x))"],
    explanation:
      "“Some prime is even” needs one x that is prime and even: ∃x (Prime(x) ∧ Even(x)), which 2 makes true. ∃ with an if is too weak: ∃x (Prime(x) → Even(x)) is made true by any x that is not prime, such as 9.",
    hints: ["“Some A is B” goes with ∃ and an and.", "What would a non-prime do to an if inside ∃?"],
  }),
  written({
    id: "qa-domain-true",
    concept: "logic.quantifiers",
    mode: "reasoning",
    difficulty: 0.3,
    seconds: 75,
    slot: "pf-all-some",
    prompt:
      "Over the domain {1, 2, …, 20}, how many of these four sentences are true? ∀x (x² ≥ x), ∃x (x² = 2x), ∀x (x is odd → x² is odd), ∃x (x² = 50).",
    question: { kind: "number" },
    key: { kind: "number", value: 3 },
    check:
      "(lambda D: sum([all(x * x >= x for x in D), any(x * x == 2 * x for x in D), all(x % 2 == 0 or x * x % 2 == 1 for x in D), any(x * x == 50 for x in D)]))(range(1, 21))",
    explanation:
      "x² ≥ x for every x from 1 up, so the first is true. x = 2 gives 4 = 4, so the second is true. An odd number's square is odd, so the third is true. 7² = 49 and 8² = 64, so no square is 50, and the fourth is false. Three are true.",
    hints: ["A ∀ needs every x in the domain; an ∃ needs one.", "Is 50 a square?"],
  }),
  written({
    id: "qa-conditional-counterexamples",
    concept: "logic.quantifiers",
    mode: "reasoning",
    difficulty: 0.3,
    seconds: 60,
    slot: "pf-all-some",
    prompt:
      "Over the domain {1, 2, …, 30}, how many counterexamples are there to ∀x (x is a multiple of 7 → x is odd)?",
    question: { kind: "number" },
    key: { kind: "number", value: 2 },
    check: "sum(1 for x in range(1, 31) if x % 7 == 0 and x % 2 == 0)",
    explanation:
      "A counterexample must make the if part true and the then part false: a multiple of 7 that is even. In the domain those are 14 and 28, so there are two. Numbers that are not multiples of 7 make the conditional true, whatever they are.",
    hints: ["When is an if false?", "List the multiples of 7 up to 30, and keep the even ones."],
  }),
  written({
    id: "qa-conditional-true",
    concept: "logic.quantifiers",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 60,
    slot: "pf-all-some",
    prompt: "Over the domain {1, 2, …, 10}, for how many x is the conditional (x > 7 → x is even) true?",
    question: { kind: "number" },
    key: { kind: "number", value: 9 },
    check: "sum(1 for x in range(1, 11) if not x > 7 or x % 2 == 0)",
    explanation:
      "An if is false only when its if part is true and its then part false. For x from 1 to 7 the if part is false, so the conditional is true; 8 and 10 are even, so it is true there too. Only x = 9 makes it false, leaving 9 values.",
    hints: ["An if with a false if part is true.", "Which x is more than 7 and odd?"],
  }),

  // Negating a quantifier.
  written({
    id: "pf-not-all",
    concept: "logic.quantifier-negation",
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
    concept: "logic.quantifier-negation",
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

  written({
    id: "qn-every-prime",
    concept: "logic.quantifier-negation",
    mode: "fluency",
    difficulty: -0.3,
    seconds: 30,
    slot: "pf-negate",
    prompt: "What is the negation of “every prime is odd”?",
    question: { kind: "word" },
    key: {
      kind: "word",
      expected: "some prime is even",
      accept: ["some prime is not odd", "not every prime is odd", "there is an even prime"],
    },
    wrong: ["every prime is even", "no prime is odd", "some prime is odd"],
    explanation:
      "¬∀p (Odd(p)) is ∃p ¬Odd(p): some prime is not odd, that is, some prime is even, which 2 makes true. “Every prime is even” and “no prime is odd” are false as well, so neither can be the negation: a sentence and its negation are never both false.",
    hints: ["A not in front of ∀ becomes ∃ with the not inside."],
  }),
  written({
    id: "qn-function",
    concept: "logic.quantifier-negation",
    mode: "fluency",
    difficulty: 0,
    seconds: 40,
    slot: "pf-negate",
    prompt:
      "With C(f) for “f is called” and R(f) for “f returns”, “every function that is called returns” is ∀f (C(f) → R(f)). Which sentence is its negation?",
    question: { kind: "word" },
    key: { kind: "word", expected: "∃f (C(f) ∧ ¬R(f))", accept: ["∃f(C(f) ∧ ¬R(f))", "∃f (C(f)∧¬R(f))"] },
    wrong: ["∀f (C(f) → ¬R(f))", "∃f (C(f) → ¬R(f))", "∃f (¬C(f) ∧ R(f))"],
    explanation:
      "The not swaps ∀ for ∃ and lands on the if: ¬(C(f) → R(f)) is C(f) ∧ ¬R(f). So the negation says some function is called and does not return. ∀f (C(f) → ¬R(f)) says no called function returns, which is far stronger.",
    hints: ["Move the not past ∀ first.", "When is an if false?"],
  }),
  written({
    id: "qn-no",
    concept: "logic.quantifier-negation",
    mode: "fluency",
    difficulty: 0,
    seconds: 40,
    slot: "pf-negate",
    prompt: "With S(x) for “x is a square” and N(x) for “x is negative”, which sentence says “no square is negative”?",
    question: { kind: "word" },
    key: {
      kind: "word",
      expected: "¬∃x (S(x) ∧ N(x))",
      accept: ["¬∃x(S(x) ∧ N(x))", "∀x (S(x) → ¬N(x))", "∀x(S(x) → ¬N(x))"],
    },
    wrong: ["∃x (S(x) ∧ ¬N(x))", "¬∀x (S(x) → N(x))", "∀x (S(x) ∧ ¬N(x))"],
    explanation:
      "“No square is negative” denies that some square is negative: ¬∃x (S(x) ∧ N(x)), which is the same as ∀x (S(x) → ¬N(x)). ∃x (S(x) ∧ ¬N(x)) only says some square is not negative, and ∀x (S(x) ∧ ¬N(x)) says everything is a square.",
    hints: ["“No A is B” is “not (some A is B)”."],
  }),
  written({
    id: "qn-symbols-and",
    concept: "logic.quantifier-negation",
    mode: "fluency",
    difficulty: 0.3,
    seconds: 40,
    slot: "pf-negate",
    prompt: "Which sentence is ¬∀x (P(x) ∧ Q(x)) with the not moved in as far as it goes?",
    question: { kind: "word" },
    key: { kind: "word", expected: "∃x (¬P(x) ∨ ¬Q(x))", accept: ["∃x(¬P(x) ∨ ¬Q(x))", "∃x (¬P(x)∨¬Q(x))"] },
    wrong: ["∃x (¬P(x) ∧ ¬Q(x))", "∀x (¬P(x) ∨ ¬Q(x))", "∃x (P(x) ∧ ¬Q(x))"],
    explanation:
      "The not turns ∀ into ∃, then De Morgan's law turns ¬(P(x) ∧ Q(x)) into ¬P(x) ∨ ¬Q(x). So some x lacks P or lacks Q. ∃x (¬P(x) ∧ ¬Q(x)) asks for an x that lacks both, which is more than the negation needs.",
    hints: ["Swap the quantifier first.", "What does De Morgan's law make of ¬(A ∧ B)?"],
  }),
  written({
    id: "qn-witness-smallest",
    concept: "logic.quantifier-negation",
    mode: "reasoning",
    difficulty: 0.3,
    seconds: 60,
    slot: "pf-negate",
    prompt:
      "Over the whole numbers 1, 2, 3, …, the claim ∀n (n² + 1 is not a multiple of 5) is false. What is the smallest n that makes its negation true?",
    question: { kind: "number" },
    key: { kind: "number", value: 2 },
    check: "min(n for n in range(1, 100) if (n * n + 1) % 5 == 0)",
    explanation:
      "The negation is ∃n (n² + 1 is a multiple of 5). n = 1 gives 2, but n = 2 gives 5, a multiple of 5, so 2 is the smallest n that makes it true, and one such n is all the negation needs.",
    hints: ["Write the negation: the not turns ∀ into ∃.", "Try n = 1, 2, 3, … in turn."],
  }),
  written({
    id: "qn-divides-twenty",
    concept: "logic.quantifier-negation",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 75,
    slot: "pf-negate",
    prompt:
      "Over the domain {1, 2, …, 20}, for how many values of k is ¬∃x (x · k = 20) true, with x drawn from the same domain?",
    question: { kind: "number" },
    key: { kind: "number", value: 14 },
    check: "sum(1 for k in range(1, 21) if not any(x * k == 20 for x in range(1, 21)))",
    explanation:
      "¬∃x (x · k = 20) is ∀x (x · k ≠ 20): no x in the domain times k gives 20, which says k does not divide 20. The divisors of 20 are 1, 2, 4, 5, 10 and 20, six of the twenty values, so the other 14 make it true.",
    hints: ["Rewrite ¬∃ as ∀ with the not inside.", "For which k is there a whole x with x · k = 20?"],
  }),
  written({
    id: "qn-shift",
    concept: "logic.quantifier-negation",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 75,
    slot: "pf-negate",
    prompt:
      "With x drawn from the domain {1, 2, 3, 4, 5}, for how many whole numbers k from 1 to 10 is ¬∀x (x + k ≤ 12) true?",
    question: { kind: "number" },
    key: { kind: "number", value: 3 },
    check: "sum(1 for k in range(1, 11) if not all(x + k <= 12 for x in range(1, 6)))",
    explanation:
      "¬∀x (x + k ≤ 12) is ∃x (x + k > 12): some x breaks the bound. The largest x, 5, breaks it first, when 5 + k > 12, that is k ≥ 8. So k = 8, 9 and 10 make the negation true: three values.",
    hints: ["Rewrite ¬∀ as ∃ with the not inside.", "Which x is the first to break the bound?"],
  }),
  written({
    id: "qn-proof",
    concept: "logic.quantifier-negation",
    mode: "reasoning",
    difficulty: 1,
    slot: "pf-negate",
    ...proof(
      "Let $P$ be any predicate on a domain $D$. Prove that $\\lnot \\forall x\\, P(x)$ is true exactly when $\\exists x\\, \\lnot P(x)$ is true. Then, by applying this to the predicate $\\lnot P$, prove that $\\lnot \\exists x\\, P(x)$ is true exactly when $\\forall x\\, \\lnot P(x)$ is.",
      {
        rubric: [
          {
            criterion: "strategy",
            guide:
              "Proves the first equivalence in both directions, from what $\\forall$ and $\\exists$ mean over $D$; then applies it to $\\lnot P$ and negates both sides to get the second, rather than proving the second from nothing or by one example.",
            concepts: ["logic.quantifier-negation"],
          },
          {
            criterion: "definitions",
            guide:
              "Uses the meanings exactly: $\\forall x\\, P(x)$ is true when $P(a)$ is true for every $a$ in $D$, and $\\exists x\\, Q(x)$ when $Q(a)$ is true for at least one $a$ in $D$.",
            concepts: ["logic.quantifiers"],
          },
          {
            criterion: "justified",
            guide:
              "Gives a reason each way: if $\\forall x\\, P(x)$ is false, some $a$ in $D$ has $P(a)$ false, so $\\lnot P(a)$ is true and $\\exists x\\, \\lnot P(x)$ holds; if some $a$ has $\\lnot P(a)$, then $P$ fails at $a$, so $\\forall x\\, P(x)$ is false. For the second, $\\lnot \\forall x\\, \\lnot P(x)$ is $\\exists x\\, \\lnot \\lnot P(x)$, which is $\\exists x\\, P(x)$, and negating both sides gives $\\forall x\\, \\lnot P(x)$ exactly when $\\lnot \\exists x\\, P(x)$.",
            concepts: ["logic.equivalence"],
          },
          {
            criterion: "conclusion",
            guide: "States both equivalences, for every predicate $P$ and every domain $D$.",
          },
        ],
        solution: [
          "Suppose $\\lnot \\forall x\\, P(x)$ is true, so $\\forall x\\, P(x)$ is false: it is not the case that $P(a)$ is true for every $a$ in $D$.",
          "So there is some $a$ in $D$ with $P(a)$ false, that is, with $\\lnot P(a)$ true, and $\\exists x\\, \\lnot P(x)$ is true.",
          "Conversely, suppose $\\exists x\\, \\lnot P(x)$: some $a$ in $D$ has $P(a)$ false. Then $P$ is not true for every element of $D$, so $\\forall x\\, P(x)$ is false and $\\lnot \\forall x\\, P(x)$ is true.",
          "So $\\lnot \\forall x\\, P(x)$ and $\\exists x\\, \\lnot P(x)$ are true together, for any $P$ and $D$.",
          "Apply this to the predicate $\\lnot P$: $\\lnot \\forall x\\, \\lnot P(x)$ is true exactly when $\\exists x\\, \\lnot \\lnot P(x)$ is, that is, when $\\exists x\\, P(x)$ is.",
          "Two statements that are true together have negations that are true together, so $\\forall x\\, \\lnot P(x)$ is true exactly when $\\lnot \\exists x\\, P(x)$ is.",
        ].join("\n"),
        anchors: [
          {
            label: "complete",
            answer: [
              "If $\\forall x\\, P(x)$ is false, then $P(a)$ fails for some $a$ in $D$, so $\\lnot P(a)$ is true and $\\exists x\\, \\lnot P(x)$ holds.",
              "If some $a$ in $D$ has $\\lnot P(a)$, then $P$ is not true of every element, so $\\lnot \\forall x\\, P(x)$ holds. So the two are equivalent.",
              "With $\\lnot P$ for $P$: $\\lnot \\forall x\\, \\lnot P(x)$ is equivalent to $\\exists x\\, \\lnot\\lnot P(x)$, which is $\\exists x\\, P(x)$.",
              "Negating both sides, $\\forall x\\, \\lnot P(x)$ is equivalent to $\\lnot \\exists x\\, P(x)$, for every $P$ and $D$.",
            ].join("\n"),
            scores: { strategy: 2, definitions: 2, justified: 2, conclusion: 2 },
            failsAt: null,
          },
          {
            label: "one direction only",
            answer: [
              "If $\\lnot \\forall x\\, P(x)$, then not every $a$ in $D$ has $P(a)$, so some $a$ has $\\lnot P(a)$: $\\exists x\\, \\lnot P(x)$.",
              "So the two are equivalent.",
              "Putting $\\lnot P$ for $P$ and negating both sides gives $\\forall x\\, \\lnot P(x)$ equivalent to $\\lnot \\exists x\\, P(x)$.",
            ].join("\n"),
            scores: { strategy: 1, definitions: 2, justified: 1, conclusion: 1 },
            failsAt: 2,
            failure: "missing-case",
          },
          {
            label: "checked on one domain",
            answer: [
              "Take $D = \\{1, 2, 3\\}$ and $P(x)$: $x < 3$. $\\forall x\\, P(x)$ is false and $\\exists x\\, \\lnot P(x)$ is true, as 3 is not below 3.",
              "So $\\lnot \\forall x\\, P(x)$ and $\\exists x\\, \\lnot P(x)$ agree, and in the same way $\\lnot \\exists x\\, P(x)$ and $\\forall x\\, \\lnot P(x)$ agree.",
            ].join("\n"),
            scores: { strategy: 0, definitions: 1, justified: 0, conclusion: 1 },
            failsAt: 2,
            failure: "quantifier-slip",
          },
          {
            label: "the second law by the wrong swap",
            answer: [
              "If $\\forall x\\, P(x)$ is false, some $a$ has $P(a)$ false, so $\\exists x\\, \\lnot P(x)$. If some $a$ has $\\lnot P(a)$, $P$ does not hold for every $a$, so $\\lnot \\forall x\\, P(x)$.",
              "For the second, $\\lnot \\exists x\\, P(x)$ is $\\exists x\\, \\lnot P(x)$, by the same rule.",
            ].join("\n"),
            scores: { strategy: 1, definitions: 2, justified: 0, conclusion: 1 },
            failsAt: 2,
            failure: "unjustified-step",
          },
        ],
        hints: [
          "Say what it means for $\\forall x\\, P(x)$ to be false.",
          "For the second law, put $\\lnot P$ in place of $P$ in the first, then negate both sides.",
        ],
      },
    ),
  }),

  // Order matters.
  written({
    id: "pf-order-whole",
    concept: "logic.nested-quantifiers",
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
    concept: "logic.nested-quantifiers",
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

  written({
    id: "qo-seat",
    concept: "logic.nested-quantifiers",
    mode: "fluency",
    difficulty: -0.3,
    seconds: 35,
    slot: "pf-order",
    prompt:
      "With Sits(s, t) for “student s sits at seat t”, “every student has a seat” is ∀s ∃t Sits(s, t). Which sentence says that there is one seat every student sits at?",
    question: { kind: "word" },
    key: { kind: "word", expected: "∃t ∀s Sits(s, t)", accept: ["∃t∀s Sits(s, t)", "∃t ∀s Sits(s,t)"] },
    wrong: ["∀s ∃t Sits(s, t)", "∀t ∃s Sits(s, t)", "∃s ∀t Sits(s, t)"],
    explanation:
      "One seat for every student puts the seat first: ∃t ∀s Sits(s, t), one t that serves every s. In ∀s ∃t the seat may change from student to student. ∀t ∃s says every seat has someone at it, and ∃s ∀t that one student sits at every seat.",
    hints: ["Which comes first, the one seat or the students?", "In ∃t ∀s, one t must work for every s."],
  }),
  written({
    id: "qo-implies",
    concept: "logic.nested-quantifiers",
    mode: "fluency",
    difficulty: 0.3,
    seconds: 40,
    slot: "pf-order",
    prompt: "Which sentence follows from ∃y ∀x L(x, y) in every domain, whatever L is?",
    question: { kind: "word" },
    key: { kind: "word", expected: "∀x ∃y L(x, y)", accept: ["∀x∃y L(x, y)", "∀x ∃y L(x,y)"] },
    wrong: ["∀x ∀y L(x, y)", "∃x ∀y L(x, y)", "∀y ∃x L(x, y)"],
    explanation:
      "If one y works for every x, then for each x there is a y that works: that same one. So ∃y ∀x gives ∀x ∃y, though not the other way round. It says nothing about every y, nor about one x that works with every y.",
    hints: ["Suppose one y, call it b, works for every x. Pick any x: is there a y for it?"],
  }),
  written({
    id: "qo-negate-nested",
    concept: "logic.nested-quantifiers",
    mode: "fluency",
    difficulty: 0.3,
    seconds: 40,
    slot: "pf-order",
    prompt:
      "Over the whole numbers, which sentence is the negation of ∀x ∃y (y > x), with the not moved in as far as it goes?",
    question: { kind: "word" },
    key: {
      kind: "word",
      expected: "∃x ∀y (y≤x)",
      accept: ["∃x ∀y (y ≤ x)", "∃x∀y (y ≤ x)", "∃x ∀y ¬(y > x)", "∃x ∀y (x ≥ y)", "∃x ∀y (x≥y)"],
    },
    wrong: ["∀x ∃y (y≤x)", "∃x ∃y (y≤x)", "∃y ∀x (y>x)"],
    explanation:
      "The not swaps each quantifier as it passes, ∀x to ∃x and ∃y to ∀y, and lands on y > x, which becomes y ≤ x. So the negation says some number is at least as big as every number: false, as the original is true.",
    hints: ["Move the not past ∀x, then past ∃y, swapping each.", "What is ¬(y > x)?"],
  }),
  written({
    id: "qo-limit",
    concept: "logic.nested-quantifiers",
    mode: "reasoning",
    difficulty: 0.3,
    seconds: 75,
    slot: "pf-order",
    prompt:
      "The sentence ∀ε ∃N (1/N < ε), over positive numbers ε and whole numbers N ≥ 1, is true: for each ε, some N works, and it may depend on ε. For ε = 0.03, what is the smallest N that works?",
    question: { kind: "number" },
    key: { kind: "number", value: 34 },
    check: "min(N for N in range(1, 1000) if 1 / N < 0.03)",
    explanation:
      "1/N < 0.03 means N > 1/0.03 = 33.3…, so the smallest whole N is 34. A smaller ε needs a bigger N, which is why the sentence is ∀ε ∃N: no single N works for every ε.",
    hints: ["Solve 1/N < 0.03 for N.", "N must be a whole number."],
  }),
  written({
    id: "qo-grid-count",
    concept: "logic.nested-quantifiers",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 90,
    slot: "pf-order",
    prompt:
      "Over the domain {1, 2, …, 6}, how many of these four sentences are true? ∀x ∃y (x + y = 7), ∃y ∀x (x + y = 7), ∀x ∃y (x < y), ∃y ∀x (x ≤ y).",
    question: { kind: "number" },
    key: { kind: "number", value: 2 },
    check:
      "(lambda D: sum([all(any(x + y == 7 for y in D) for x in D), any(all(x + y == 7 for x in D) for y in D), all(any(x < y for y in D) for x in D), any(all(x <= y for x in D) for y in D)]))(range(1, 7))",
    explanation:
      "Each x has y = 7 − x in the domain, so the first is true. No one y makes x + y = 7 for every x, so the second is false. x = 6 has no bigger y, so the third is false. y = 6 is at least every x, so the fourth is true. Two are true.",
    hints: ["In ∀x ∃y, y may change with x.", "In ∃y ∀x, one y must serve every x."],
  }),
  written({
    id: "qo-one-y",
    concept: "logic.nested-quantifiers",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 75,
    slot: "pf-order",
    prompt: "Over the domain {1, 2, …, 8}, how many y make ∀x (x · y ≥ x + 3) true?",
    question: { kind: "number" },
    key: { kind: "number", value: 5 },
    check: "sum(1 for y in range(1, 9) if all(x * y >= x + 3 for x in range(1, 9)))",
    explanation:
      "x · y ≥ x + 3 is x(y − 1) ≥ 3. The hardest x is the smallest, 1, which needs y − 1 ≥ 3, so y ≥ 4; then every larger x works too. So y = 4, 5, 6, 7 and 8 each serve every x: five values.",
    hints: ["For a given y, which x is the hardest to satisfy?", "Rewrite x · y ≥ x + 3 as x(y − 1) ≥ 3."],
  }),
  written({
    id: "qo-proof",
    concept: "logic.nested-quantifiers",
    mode: "reasoning",
    difficulty: 1,
    slot: "pf-order",
    ...proof(
      "Let $L(x, y)$ be any relation on a domain $D$. Prove that if $\\exists y\\, \\forall x\\, L(x, y)$ is true, then $\\forall x\\, \\exists y\\, L(x, y)$ is true. Then give a relation on the whole numbers $0, 1, 2, \\ldots$ for which $\\forall x\\, \\exists y\\, L(x, y)$ is true and $\\exists y\\, \\forall x\\, L(x, y)$ is false, and show that it is.",
      {
        rubric: [
          {
            criterion: "strategy",
            guide:
              "Names the $y$ that $\\exists y\\, \\forall x$ provides, say $b$, takes an arbitrary $x$, and offers $b$ as its $y$; then disproves the converse with one relation, shown to make one sentence true and the other false.",
            concepts: ["logic.nested-quantifiers"],
          },
          {
            criterion: "justified",
            guide:
              "Says why $L(x, b)$ holds for the arbitrary $x$: $\\forall x\\, L(x, b)$; and for the relation, such as $y > x$, gives the $y$ for each $x$ ($x + 1$) and shows no single $b$ works ($b > b$ fails, at $x = b$).",
            concepts: ["logic.quantifiers", "logic.quantifier-negation"],
          },
          {
            criterion: "conclusion",
            guide:
              "Concludes that $\\exists y\\, \\forall x$ implies $\\forall x\\, \\exists y$ for every relation and domain, and that the converse fails, so the order of the quantifiers matters.",
          },
        ],
        solution: [
          "Suppose $\\exists y\\, \\forall x\\, L(x, y)$, and let $b$ be such a $y$, so $L(x, b)$ for every $x$ in $D$.",
          "Take any $x$ in $D$. Then $L(x, b)$, so there is a $y$, namely $b$, with $L(x, y)$.",
          "As $x$ was arbitrary, $\\forall x\\, \\exists y\\, L(x, y)$.",
          "For the converse, take $L(x, y)$ to be $y > x$ on the whole numbers. For each $x$, $y = x + 1$ works, so $\\forall x\\, \\exists y\\, (y > x)$ is true.",
          "But no $b$ has $b > x$ for every $x$, since $x = b$ would need $b > b$. So $\\exists y\\, \\forall x\\, (y > x)$ is false, and the converse fails.",
        ].join("\n"),
        anchors: [
          {
            label: "complete",
            answer: [
              "Let $b$ be a $y$ with $L(x, b)$ for every $x$. For any $x$, $b$ is a $y$ with $L(x, y)$, so $\\forall x\\, \\exists y\\, L(x, y)$.",
              "With $L(x, y)$ as $y > x$ on the whole numbers, each $x$ has $y = x + 1$, so $\\forall x\\, \\exists y$ holds.",
              "No $b$ works for every $x$, since $x = b$ gives $b > b$, which is false. So $\\exists y\\, \\forall x$ fails.",
            ].join("\n"),
            scores: { strategy: 2, justified: 2, conclusion: 2 },
            failsAt: null,
          },
          {
            label: "a different counterexample",
            answer: [
              "If $L(x, b)$ for all $x$, then each $x$ has a $y$, $b$ itself, so $\\forall x\\, \\exists y\\, L(x, y)$.",
              "On the whole numbers let $L(x, y)$ be $y = x$. Each $x$ has $y = x$, but one $b$ with $b = x$ for every $x$ would make $0 = b = 1$.",
              "So the converse is false.",
            ].join("\n"),
            scores: { strategy: 2, justified: 2, conclusion: 2 },
            failsAt: null,
          },
          {
            label: "the converse claimed",
            answer: [
              "If one $y$ works for every $x$, every $x$ has a $y$. And if every $x$ has a $y$, take that $y$: it works for every $x$.",
              "So the two orders say the same.",
            ].join("\n"),
            scores: { strategy: 1, justified: 0, conclusion: 0 },
            failsAt: 1,
            failure: "quantifier-slip",
          },
          {
            label: "counterexample not checked",
            answer: [
              "Let $b$ work for every $x$. Then for any $x$, $b$ is a $y$ with $L(x, y)$, so $\\forall x\\, \\exists y\\, L(x, y)$.",
              "The converse fails for $y \\geq x$ on the whole numbers, since $y$ depends on $x$.",
            ].join("\n"),
            scores: { strategy: 2, justified: 0, conclusion: 1 },
            failsAt: 2,
            failure: "unjustified-step",
          },
        ],
        hints: [
          "Give the $y$ that works for every $x$ a name.",
          "For the converse, think of a relation where each $x$ needs a $y$ of its own.",
        ],
      },
    ),
  }),
];
