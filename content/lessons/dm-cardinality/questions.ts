import "server-only";
import { proof } from "@/content/make";
import { written } from "@/engine/learn/items";

const PRODUCT = "__import__('itertools').product";

/** The listing of ℕ × ℕ by diagonals, as a Python list, long enough for the checks. */
const DIAGONALS = "[(s - j, j) for s in range(40) for j in range(s + 1)]";

/** The positive fractions in lowest terms, by p + q and then p, as a Python list of pairs. */
const FRACTIONS = "[(p, s - p) for s in range(2, 30) for p in range(1, s) if __import__('math').gcd(p, s - p) == 1]";

/** The questions written for Sizes of infinite sets, each served as written. */
export const questions = [
  // Same size, by bijections.
  written({
    id: "ca-hotel",
    concept: "dm.countable",
    mode: "fluency",
    difficulty: 0,
    seconds: 40,
    slot: "ca-listing",
    prompt:
      "A hotel has rooms numbered $1, 2, 3, \\dots$, every one taken. To make space, the guest in room $n$ moves to room $3n$, and no one leaves. How many of rooms 1 to 100 are now empty?",
    question: { kind: "number" },
    key: { kind: "number", value: 67 },
    wrong: ["33", "66", "0"],
    explanation:
      "After the move the guests are in rooms 3, 6, 9, …, the multiples of 3. Of rooms 1 to 100, 33 are multiples of 3, so 100 − 33 = 67 are empty, yet every guest still has a room.",
    hints: ["Which rooms have guests after the move?", "Count the rooms from 1 to 100 that are not multiples of 3."],
    check: "sum(1 for r in range(1, 101) if r % 3 != 0)",
  }),
  written({
    id: "ca-bijection-formula",
    concept: "dm.countable",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 75,
    slot: "ca-listing",
    prompt:
      "$f : \\mathbb{N} \\to \\mathbb{Z}$ is $f(n) = n/2$ when $n$ is even and $f(n) = -(n + 1)/2$ when $n$ is odd, a bijection. What is $f^{-1}(-5)$?",
    question: { kind: "number" },
    key: { kind: "number", value: 9 },
    explanation:
      "−5 is negative, so it comes from an odd n with −(n + 1)/2 = −5. Then n + 1 = 10 and n = 9, which is odd, as it must be.",
    hints: ["Negative values come from odd n.", "Solve −(n + 1)/2 = −5."],
    check: "[n for n in range(100) if (n // 2 if n % 2 == 0 else -(n + 1) // 2) == -5][0]",
  }),
  written({
    id: "ca-pair-index",
    concept: "dm.countable",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "ca-pairs",
    prompt:
      "List $\\mathbb{N} \\times \\mathbb{N}$ by diagonals: $(0, 0), (1, 0), (0, 1), (2, 0), (1, 1), (0, 2), \\dots$, counting places from 0. At which place is $(2, 3)$?",
    question: { kind: "number" },
    key: { kind: "number", value: 18 },
    wrong: ["15", "17", "21"],
    explanation:
      "(2, 3) is on the diagonal i + j = 5. The diagonals before it hold 1 + 2 + 3 + 4 + 5 = 15 pairs, at places 0 to 14, and on its own diagonal (2, 3) comes after (5, 0), (4, 1) and (3, 2), at offset 3. So it is at place 15 + 3 = 18.",
    hints: [
      "How many pairs are on the diagonals before i + j = 5?",
      "Within its diagonal, the pairs go in order of j.",
    ],
    check: `${DIAGONALS}.index((2, 3))`,
  }),
  written({
    id: "ca-strings",
    concept: "dm.countable",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "ca-pairs",
    prompt:
      "The strings of the letters a and b are listed by length, and alphabetically within a length, starting with the empty string at place 0: then a, b, aa, ab, and so on. At which place is bab?",
    question: { kind: "number" },
    key: { kind: "number", value: 12 },
    wrong: ["11", "5", "13"],
    explanation:
      "Place 0 is the empty string, places 1 and 2 hold the two strings of length 1, and places 3 to 6 the four of length 2. The eight strings of length 3 start at place 7 with aaa, and bab is the sixth of them: aaa, aab, aba, abb, baa, bab. So it is at place 12.",
    hints: ["How many strings come before the strings of length 3?", "Write out the strings of length 3 in order."],
    check: `([''] + [''.join(p) for n in range(1, 4) for p in ${PRODUCT}('ab', repeat=n)]).index('bab')`,
  }),
  written({
    id: "ca-finite-subsets",
    concept: "dm.countable",
    mode: "fluency",
    difficulty: 0.5,
    seconds: 45,
    slot: "ca-pairs",
    prompt:
      "Each finite subset $S$ of $\\mathbb{N}$ is coded by the number $\\sum_{k \\in S} 2^k$, a bijection from the finite subsets of $\\mathbb{N}$ to $\\mathbb{N}$. Which number codes $\\{1, 3, 4\\}$?",
    question: { kind: "number" },
    key: { kind: "number", value: 26 },
    wrong: ["8", "52", "13"],
    explanation:
      "2¹ + 2³ + 2⁴ = 2 + 8 + 16 = 26, which is 11010 in binary: a 1 at each place k in S. Binary writes every natural number in exactly one way, so the coding is a bijection.",
    hints: ["Add 2 to the power of each element.", "The code in binary has a 1 at each place in S."],
    check: "sum(2 ** k for k in {1, 3, 4})",
  }),
  written({
    id: "ca-rationals-position",
    concept: "dm.countable",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 120,
    slot: "ca-pairs",
    prompt:
      "The positive fractions $p/q$ in lowest terms are listed by $p + q$, and by $p$ when $p + q$ is the same: $\\tfrac11, \\tfrac12, \\tfrac21, \\tfrac13, \\tfrac31, \\dots$. Counting places from 1, at which place is $\\tfrac34$?",
    question: { kind: "number" },
    key: { kind: "number", value: 14 },
    explanation:
      "By p + q: 2 gives 1/1; 3 gives 1/2, 2/1; 4 gives 1/3, 3/1 (2/2 is skipped); 5 gives 1/4, 2/3, 3/2, 4/1; 6 gives 1/5, 5/1. That is 11 fractions. Then p + q = 7 gives 1/6, 2/5, 3/4, so 3/4 is at place 14.",
    hints: [
      "Count the fractions with each p + q from 2 to 6, leaving out those not in lowest terms.",
      "3/4 has p + q = 7.",
    ],
    check: `${FRACTIONS}.index((3, 4)) + 1`,
  }),
  written({
    id: "ca-triples",
    concept: "dm.countable",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 120,
    slot: "ca-pairs",
    prompt:
      "$\\mathbb{N} \\times \\mathbb{N} \\times \\mathbb{N}$ is listed by the sum $i + j + k$, all triples with sum 0 first, then those with sum 1, and so on. How many triples come before the first one with sum 5?",
    question: { kind: "number" },
    key: { kind: "number", value: 35 },
    explanation:
      "The triples with sum s number (s + 1)(s + 2)/2: choose i, then j from what is left, and k is fixed. For s = 0 to 4 that is 1 + 3 + 6 + 10 + 15 = 35. Each sum holds finitely many triples, which is why the listing reaches every one.",
    hints: ["How many triples have sum s?", "Fix i first: how many pairs (j, k) add up to s − i?"],
    check: "sum(1 for i in range(5) for j in range(5) for k in range(5) if i + j + k <= 4)",
  }),
  written({
    id: "ca-product-bound",
    concept: "dm.countable",
    mode: "reasoning",
    difficulty: 1,
    seconds: 120,
    slot: "ca-pairs",
    prompt:
      "In the listing of $\\mathbb{N} \\times \\mathbb{N}$ by diagonals, $(0, 0), (1, 0), (0, 1), (2, 0), \\dots$, the first how many places hold every pair $(i, j)$ with $i \\le 9$ and $j \\le 9$?",
    question: { kind: "number" },
    key: { kind: "number", value: 181 },
    explanation:
      "The last of those pairs to appear is (9, 9), alone on the diagonal i + j = 18. The diagonals before it hold 1 + 2 + … + 18 = 171 pairs, and (9, 9) is at offset 9 in its own, so it is at place 180, counting from 0: the first 181 places hold them all.",
    hints: ["Which of the pairs appears last?", "Find its place, then remember places count from 0."],
    check: "max((i + j) * (i + j + 1) // 2 + j for i in range(10) for j in range(10)) + 1",
  }),

  // The diagonal argument.
  written({
    id: "dg-flip",
    concept: "dm.diagonal",
    mode: "fluency",
    difficulty: 0,
    seconds: 40,
    slot: "dg-sequences",
    prompt:
      "A list of 0–1 sequences begins $s_1 = 1010\\dots$, $s_2 = 0110\\dots$, $s_3 = 1101\\dots$, $s_4 = 0011\\dots$. The diagonal sequence $d$ has $d(k) = 1 - s_k(k)$. What are the first four terms of $d$, written as a string such as 0101?",
    question: { kind: "word" },
    key: { kind: "word", expected: "0010" },
    wrong: ["1101", "1010", "0101"],
    explanation:
      "The diagonal terms are s₁(1) = 1, s₂(2) = 1, s₃(3) = 0 and s₄(4) = 1, that is 1101. Flipping each gives 0010, which differs from s_k at place k for each k.",
    hints: ["Read the k-th term of the k-th sequence.", "Then flip each of those terms."],
    check: "''.join(str(1 - int(r[i])) for i, r in enumerate(['1010', '0110', '1101', '0011']))",
  }),
  written({
    id: "dg-decimal",
    concept: "dm.diagonal",
    mode: "fluency",
    difficulty: 0.5,
    seconds: 45,
    slot: "dg-sequences",
    prompt:
      "A list of reals begins $r_1 = 0.5172\\dots$, $r_2 = 0.3459\\dots$, $r_3 = 0.8251\\dots$, $r_4 = 0.1115\\dots$. The number $d$ has $k$-th digit 4 when the $k$-th digit of $r_k$ is 5, and 5 otherwise. What is $d$ to four decimal places?",
    question: { kind: "number" },
    key: { kind: "number", value: 0.4544 },
    wrong: ["0.5455", "0.5545", "0.6352"],
    explanation:
      "The diagonal digits are 5 (from r₁), 4 (r₂), 5 (r₃) and 5 (r₄). Each 5 becomes 4 and anything else becomes 5, so d = 0.4544…, which differs from r_k in the k-th digit.",
    hints: ["Read the k-th digit of r_k.", "A 5 becomes 4; every other digit becomes 5."],
    check: "float('0.' + ''.join('4' if r[i] == '5' else '5' for i, r in enumerate(['5172', '3459', '8251', '1115'])))",
  }),
  written({
    id: "dg-which-uncountable",
    concept: "dm.diagonal",
    mode: "fluency",
    difficulty: 0.5,
    seconds: 45,
    slot: "dg-sequences",
    prompt:
      "How many of these sets are uncountable: the 0–1 sequences, $\\mathbb{Q}$, the reals in $(0, 1)$, the subsets of $\\mathbb{N}$, the finite subsets of $\\mathbb{N}$?",
    question: { kind: "number" },
    key: { kind: "number", value: 3 },
    wrong: ["2", "4", "5"],
    explanation:
      "The 0–1 sequences, the reals in (0, 1) and the subsets of ℕ are uncountable, each by the diagonal argument. ℚ is countable, listed by p + q, and so are the finite subsets of ℕ, which binary codes pair with ℕ.",
    hints: ["Which of them can be listed?", "A finite subset of ℕ is coded by one natural number."],
    check: "sum([True, False, True, True, False])",
  }),
  written({
    id: "dg-rule-diagonal",
    concept: "dm.diagonal",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 90,
    slot: "dg-sequences",
    prompt:
      "For $k = 1, 2, 3, \\dots$ the sequence $s_k$ has $s_k(n) = 1$ when $n^2 < k + 3$ and $s_k(n) = 0$ otherwise. The diagonal sequence has $d(k) = 1 - s_k(k)$. What are $d(1)$ to $d(6)$, written as a string such as 010101?",
    question: { kind: "word" },
    key: { kind: "word", expected: "001111" },
    explanation:
      "s_k(k) = 1 exactly when k² < k + 3. That holds for k = 1 (1 < 4) and k = 2 (4 < 5), and fails from k = 3 on (9 is not less than 6). So the diagonal is 110000 and d is 001111.",
    hints: ["Only the diagonal matters: test n = k in the rule.", "For which k is k² < k + 3?"],
    check: "''.join(str(1 - (1 if k * k < k + 3 else 0)) for k in range(1, 7))",
  }),
  written({
    id: "dg-reciprocals",
    concept: "dm.diagonal",
    mode: "reasoning",
    difficulty: 1,
    seconds: 150,
    slot: "dg-sequences",
    prompt:
      "A list of reals has $r_k = \\frac{1}{k + 1}$ for $k = 1, 2, 3, \\dots$, written as decimals that do not end in repeating 9s. The number $d$ has $k$-th digit 4 when the $k$-th digit of $r_k$ is 5, and 5 otherwise. What is $d$ to six decimal places?",
    question: { kind: "number" },
    key: { kind: "number", value: 0.455555 },
    explanation:
      "r₁ = 0.5, r₂ = 0.333…, r₃ = 0.25, r₄ = 0.2, r₅ = 0.1666… and r₆ = 0.142857…. Their diagonal digits are 5, 3, 0, 0, 6 and 7, so d = 0.455555: only the first is a 5.",
    hints: [
      "Write out 1/2, 1/3, …, 1/7 to six places.",
      "Read the k-th digit of the k-th; trailing zeros count as digits.",
    ],
    check:
      "float('0.' + ''.join('4' if str(__import__('fractions').Fraction(10 ** k, k + 1).__floor__() % 10) == '5' else '5' for k in range(1, 7)))",
  }),
  written({
    id: "dg-cantor-set",
    concept: "dm.diagonal",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "dg-cantor",
    prompt:
      "On $A = \\{1, 2, 3, 4\\}$, $f : A \\to \\mathcal{P}(A)$ has $f(1) = \\{2, 3\\}$, $f(2) = \\{2\\}$, $f(3) = \\{1, 3\\}$ and $f(4) = \\{1, 2, 3\\}$. How many elements has $D = \\{a \\in A : a \\notin f(a)\\}$?",
    question: { kind: "number" },
    key: { kind: "number", value: 2 },
    wrong: ["1", "3", "4"],
    explanation:
      "1 is not in f(1) and 4 is not in f(4), while 2 is in f(2) and 3 is in f(3). So D = {1, 4}, with 2 elements, and it is none of the four sets f(a), as Cantor's theorem says.",
    hints: ["Test each a: is a in its own f(a)?", "D collects the a that are not."],
    check: "len([a for a, s in {1: {2, 3}, 2: {2}, 3: {1, 3}, 4: {1, 2, 3}}.items() if a not in s])",
  }),
  written({
    id: "dg-cantor-count",
    concept: "dm.diagonal",
    mode: "reasoning",
    difficulty: 1,
    seconds: 120,
    slot: "dg-cantor",
    prompt:
      "For $A = \\{1, 2, 3\\}$, how many functions $f : A \\to \\mathcal{P}(A)$ give $D = \\{a \\in A : a \\notin f(a)\\} = \\varnothing$?",
    question: { kind: "number" },
    key: { kind: "number", value: 64 },
    explanation:
      "D is empty exactly when a ∈ f(a) for each a. For each a, f(a) is a subset of A containing a: a, together with any of the other two elements, which is 2² = 4 choices. So there are 4 × 4 × 4 = 64 such functions, and none has ∅ as an image.",
    hints: ["D = ∅ means every a is in f(a).", "How many subsets of A contain a given element?"],
    check: `sum(1 for f in ${PRODUCT}([frozenset(a for a, keep in zip((1, 2, 3), bits) if keep) for bits in ${PRODUCT}([0, 1], repeat=3)], repeat=3) if all(a in s for a, s in zip((1, 2, 3), f)))`,
  }),
  written({
    id: "dg-even-d",
    concept: "dm.diagonal",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 90,
    slot: "dg-cantor",
    prompt:
      "On $A = \\{1, 2, \\dots, 6\\}$, let $f(a) = \\{b \\in A : ab \\text{ is even}\\}$. What is the sum of the elements of $D = \\{a \\in A : a \\notin f(a)\\}$?",
    question: { kind: "number" },
    key: { kind: "number", value: 9 },
    explanation:
      "a ∉ f(a) exactly when a × a is odd, that is when a is odd. So D = {1, 3, 5}, with sum 9. D is not f(a) for any a: an even a has f(a) = A, and an odd one has f(a) = {2, 4, 6}.",
    hints: ["a ∈ f(a) means a × a is even.", "When is a square odd?"],
    check: "sum(a for a in range(1, 7) if (a * a) % 2 == 1)",
  }),

  // Prove it.
  written({
    id: "ca-prove-union",
    concept: "dm.countable",
    mode: "reasoning",
    difficulty: 1,
    slot: "ca-prove",
    ...proof("Let $A$ and $B$ be disjoint countably infinite sets. Prove that $A \\cup B$ is countably infinite.", {
      rubric: [
        {
          criterion: "strategy",
          guide:
            "Takes bijections f : ℕ → A and g : ℕ → B and interleaves them into one map h : ℕ → A ∪ B, such as h(2n) = f(n) and h(2n + 1) = g(n).",
          concepts: ["dm.countable"],
        },
        {
          criterion: "definitions",
          guide:
            "Uses countably infinite as having a bijection with ℕ, and proves h a bijection by proving it injective and surjective.",
          concepts: ["dm.countable", "dm.injective-surjective"],
        },
        {
          criterion: "cases",
          guide:
            "For injectivity, handles two even inputs, two odd inputs, and one of each, where disjointness of A and B is needed.",
          concepts: ["dm.injective-surjective"],
        },
        {
          criterion: "justified",
          guide:
            "For surjectivity, finds for each x in A ∪ B an input: if x ∈ A then x = f(n) = h(2n), and if x ∈ B then x = g(n) = h(2n + 1).",
          concepts: ["dm.injective-surjective"],
        },
      ],
      solution: [
        "Since $A$ and $B$ are countably infinite, there are bijections $f : \\mathbb{N} \\to A$ and $g : \\mathbb{N} \\to B$.",
        "Define $h : \\mathbb{N} \\to A \\cup B$ by $h(2n) = f(n)$ and $h(2n + 1) = g(n)$. Every natural number is $2n$ or $2n + 1$ for exactly one $n$, so $h$ is a function.",
        "Injective: suppose $h(x) = h(y)$. If $x = 2m$ and $y = 2n$ are both even, $f(m) = f(n)$, so $m = n$ as $f$ is injective, and $x = y$. Both odd is the same with $g$.",
        "If one is even and one odd, $h(x) = h(y)$ would lie in $A$ and in $B$, which are disjoint, so this cannot happen.",
        "Surjective: if $z \\in A$ then $z = f(n)$ for some $n$, as $f$ is surjective, so $z = h(2n)$; if $z \\in B$ then $z = g(n) = h(2n + 1)$ for some $n$.",
        "So $h$ is a bijection from $\\mathbb{N}$ to $A \\cup B$, and $A \\cup B$ is countably infinite.",
      ].join("\n"),
      anchors: [
        {
          label: "complete",
          answer: [
            "Take bijections f : ℕ → A and g : ℕ → B. Define h(2n) = f(n), h(2n + 1) = g(n).",
            "Injective: if h(x) = h(y) with x, y both even, x = 2m, y = 2n, then f(m) = f(n) so m = n. Both odd: the same with g.",
            "One even and one odd is impossible: the common value would be in A and in B, but A ∩ B = ∅.",
            "Surjective: z ∈ A is f(n) = h(2n) for some n, and z ∈ B is g(n) = h(2n + 1).",
            "So h : ℕ → A ∪ B is a bijection and A ∪ B is countably infinite.",
          ].join("\n"),
          scores: { strategy: 2, definitions: 2, cases: 2, justified: 2 },
          failsAt: null,
        },
        {
          label: "disjointness never used",
          answer: [
            "Let f : ℕ → A and g : ℕ → B be bijections and set h(2n) = f(n), h(2n + 1) = g(n).",
            "If h(2m) = h(2n) then f(m) = f(n), so m = n; if h(2m + 1) = h(2n + 1) then m = n in the same way. So h is injective.",
            "Every element of A is some f(n) = h(2n) and every element of B is some g(n) = h(2n + 1), so h is surjective.",
            "So h is a bijection and A ∪ B is countably infinite.",
          ].join("\n"),
          scores: { strategy: 2, definitions: 2, cases: 0, justified: 2 },
          failsAt: 2,
          failure: "missing-case",
        },
        {
          label: "lists alternately with no proof",
          answer: [
            "List A as a₀, a₁, a₂, … and B as b₀, b₁, b₂, ….",
            "Then a₀, b₀, a₁, b₁, a₂, b₂, … lists A ∪ B.",
            "So A ∪ B is countably infinite.",
          ].join("\n"),
          scores: { strategy: 2, definitions: 1, cases: 0, justified: 1 },
          failsAt: 2,
          failure: "unjustified-step",
        },
        {
          label: "bigger so not countable",
          answer: [
            "A ∪ B contains all of A and all of B, so it has more elements than A.",
            "A has the same size as ℕ, so A ∪ B is bigger than ℕ.",
            "So A ∪ B is not countably infinite, unless A and B overlap.",
          ].join("\n"),
          scores: { strategy: 0, definitions: 0, cases: 0, justified: 0 },
          failsAt: 1,
          failure: "non-sequitur",
        },
      ],
      hints: [
        "Turn the bijections for A and B into one for A ∪ B by taking turns.",
        "Use the even numbers for A and the odd ones for B, then prove injective and surjective.",
      ],
    }),
  }),
  written({
    id: "dg-prove-functions",
    concept: "dm.diagonal",
    mode: "reasoning",
    difficulty: 1,
    slot: "ca-prove",
    ...proof("Prove that the set of all functions $f : \\mathbb{N} \\to \\mathbb{N}$ is uncountable.", {
      rubric: [
        {
          criterion: "strategy",
          guide:
            "Argues by contradiction from a list f₀, f₁, f₂, … of all the functions, and builds a function that differs from the n-th at n, such as g(n) = fₙ(n) + 1.",
          concepts: ["dm.diagonal"],
        },
        {
          criterion: "justified",
          guide:
            "Shows g is a function from ℕ to ℕ, so must be some f_m, and that g(m) = f_m(m) + 1 ≠ f_m(m), so g ≠ f_m.",
          concepts: ["dm.diagonal"],
        },
        {
          criterion: "definitions",
          guide:
            "Uses countable as listable by a bijection or surjection from ℕ, and two functions as different when they differ at some input.",
          concepts: ["dm.countable", "dm.functions"],
        },
        {
          criterion: "conclusion",
          guide: "Concludes that no list holds every function, so the set is uncountable.",
        },
      ],
      solution: [
        "Suppose the set were countable. It is infinite, so its elements can be listed as $f_0, f_1, f_2, \\dots$, every function $\\mathbb{N} \\to \\mathbb{N}$ appearing in the list.",
        "Define $g : \\mathbb{N} \\to \\mathbb{N}$ by $g(n) = f_n(n) + 1$. This is a function from $\\mathbb{N}$ to $\\mathbb{N}$, so $g = f_m$ for some $m$.",
        "But then $g(m) = f_m(m) + 1 \\ne f_m(m)$, so $g$ and $f_m$ differ at $m$, and $g \\ne f_m$.",
        "This contradiction shows that no list holds every function, so the set of functions $\\mathbb{N} \\to \\mathbb{N}$ is uncountable.",
      ].join("\n"),
      anchors: [
        {
          label: "complete",
          answer: [
            "Suppose the functions ℕ → ℕ could be listed as f₀, f₁, f₂, ….",
            "Let g(n) = fₙ(n) + 1. Then g is a function ℕ → ℕ, so g = f_m for some m.",
            "But g(m) = f_m(m) + 1 ≠ f_m(m), so g ≠ f_m: a contradiction.",
            "So no list holds them all, and the set is uncountable.",
          ].join("\n"),
          scores: { strategy: 2, justified: 2, definitions: 2, conclusion: 2 },
          failsAt: null,
        },
        {
          label: "flips without a reason",
          answer: [
            "List the functions as f₀, f₁, f₂, … and suppose the list is complete.",
            "Let g(n) = fₙ(n).",
            "Then g is not in the list, because it was built from the diagonal.",
            "So the set is uncountable.",
          ].join("\n"),
          scores: { strategy: 1, justified: 0, definitions: 1, conclusion: 1 },
          failsAt: 2,
          failure: "non-sequitur",
        },
        {
          label: "infinitely many is not enough",
          answer: [
            "There are infinitely many functions ℕ → ℕ: the constant functions 0, 1, 2, … are already infinitely many.",
            "So no finite list can hold them all.",
            "So the set is uncountable.",
          ].join("\n"),
          scores: { strategy: 0, justified: 0, definitions: 0, conclusion: 0 },
          failsAt: 3,
          failure: "equivocation",
        },
        {
          label: "contradiction left unstated",
          answer: [
            "Take any list f₀, f₁, f₂, … of functions ℕ → ℕ.",
            "Define g(n) = fₙ(n) + 1, a function ℕ → ℕ.",
            "For each m, g(m) ≠ f_m(m), so g differs from every f_m and is missing from the list.",
            "Every list misses a function, so the functions ℕ → ℕ cannot be listed: they are uncountable.",
          ].join("\n"),
          scores: { strategy: 2, justified: 2, definitions: 2, conclusion: 2 },
          failsAt: null,
        },
      ],
      hints: [
        "Suppose the functions are listed as f₀, f₁, f₂, …, and build one the list misses.",
        "Make your function differ from fₙ at the input n.",
      ],
    }),
  }),
];
