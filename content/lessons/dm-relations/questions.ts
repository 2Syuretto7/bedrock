import "server-only";
import { proof } from "@/content/make";
import { written } from "@/engine/learn/items";

const PRODUCT = "__import__('itertools').product";
const PERMS = "__import__('itertools').permutations";
const COMBS = "__import__('itertools').combinations";

/** Every relation on {0, ..., n-1}, as Python's sets of pairs, for the checks. */
const RELATIONS = (n: number) =>
  `[{p for p, keep in zip(${PRODUCT}(range(${n}), repeat=2), bits) if keep} for bits in ${PRODUCT}([0, 1], repeat=${n * n})]`;

/** The set partitions of a list counted in Python, by choosing the block that holds its first element. */
const PARTITIONS = (n: number) =>
  `(lambda f: f(f, list(range(${n}))))(lambda f, s: 1 if not s else sum(f(f, [x for x in s[1:] if x not in c]) for k in range(len(s)) for c in ${COMBS}(s[1:], k)))`;

/** The questions written for Relations, each served as written. */
export const questions = [
  // Relations and their properties.
  written({
    id: "rl-less",
    concept: "dm.relations",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 35,
    slot: "rl-props",
    prompt: "On $\\{1, 2, 3, 4\\}$, the relation $R$ is $\\{(a, b) : a < b\\}$. How many pairs are in $R$?",
    question: { kind: "number" },
    key: { kind: "number", value: 6 },
    wrong: ["16", "12", "10"],
    explanation:
      "The pairs with a < b are (1, 2), (1, 3), (1, 4), (2, 3), (2, 4) and (3, 4): one for each choice of two different numbers, put in order.",
    hints: ["List the pairs with the smaller number first.", "How many pairs of different numbers are there?"],
    check: `sum(1 for a, b in ${PRODUCT}(range(1, 5), repeat=2) if a < b)`,
  }),
  written({
    id: "rl-count-all",
    concept: "dm.relations",
    mode: "fluency",
    difficulty: 0,
    seconds: 40,
    slot: "rl-props",
    prompt: "How many different relations are there on a set of 3 elements?",
    question: { kind: "number" },
    key: { kind: "number", value: 512 },
    wrong: ["8", "27", "64"],
    explanation:
      "A relation is any subset of A × A, which has 3 × 3 = 9 pairs. Each pair is in or out, so there are 2⁹ = 512 relations.",
    hints: ["A relation is a subset of which set?", "How many subsets does a set of 9 have?"],
    check: `len(${RELATIONS(3)})`,
  }),
  written({
    id: "rl-divides",
    concept: "dm.relations",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "rl-props",
    prompt:
      "On the positive integers, $a \\mid b$ means $a$ divides $b$. Of reflexive, symmetric and transitive, how many does this relation have?",
    question: { kind: "number" },
    key: { kind: "number", value: 2 },
    wrong: ["3", "1", "0"],
    explanation:
      "It is reflexive, since a divides a, and transitive, since b = ka and c = mb give c = (mk)a. It is not symmetric: 2 divides 4 but 4 does not divide 2.",
    hints: ["Test each property in turn.", "Does 2 | 4 give 4 | 2?"],
    check:
      "(lambda R, A: sum([all((a, a) in R for a in A), all((b, a) in R for a, b in R), all((a, d) in R for a, b in R for c, d in R if b == c)]))({(a, b) for a in range(1, 13) for b in range(1, 13) if b % a == 0}, range(1, 13))",
  }),
  written({
    id: "rl-converse",
    concept: "dm.relations",
    mode: "fluency",
    difficulty: 0,
    seconds: 40,
    slot: "rl-props",
    prompt: "On $\\{1, 2, 3\\}$, $R = \\{(1, 2), (2, 3), (3, 3)\\}$. How many pairs are in $R \\cup R^{-1}$?",
    question: { kind: "number" },
    key: { kind: "number", value: 5 },
    wrong: ["6", "3", "4"],
    explanation:
      "R⁻¹ = {(2, 1), (3, 2), (3, 3)}. The union has (1, 2), (2, 1), (2, 3), (3, 2) and (3, 3): five pairs, as (3, 3) is its own reverse and is counted once.",
    hints: ["Turn each pair of R round.", "Is any pair its own reverse?"],
    check: "len({(1, 2), (2, 3), (3, 3)} | {(b, a) for a, b in {(1, 2), (2, 3), (3, 3)}})",
  }),
  written({
    id: "rl-reflexive-count",
    concept: "dm.relations",
    mode: "reasoning",
    difficulty: 1,
    seconds: 90,
    slot: "rl-props",
    prompt: "How many relations on a set of 3 elements are reflexive?",
    question: { kind: "number" },
    key: { kind: "number", value: 64 },
    explanation:
      "A reflexive relation must contain the 3 pairs (a, a). The other 9 − 3 = 6 pairs are each in or out freely, so there are 2⁶ = 64.",
    hints: ["Which pairs must a reflexive relation contain?", "How many pairs are left free?"],
    check: `sum(1 for R in ${RELATIONS(3)} if all((a, a) in R for a in range(3)))`,
  }),
  written({
    id: "rl-sym-count",
    concept: "dm.relations",
    mode: "reasoning",
    difficulty: 1,
    seconds: 100,
    slot: "rl-props",
    prompt: "How many relations on a set of 4 elements are symmetric?",
    question: { kind: "number" },
    key: { kind: "number", value: 1024 },
    explanation:
      "Each of the 4 pairs (a, a) is in or out freely. The other 12 pairs come in 6 couples, (a, b) with (b, a), and symmetry makes each couple in or out together. So there are 4 + 6 = 10 free choices, and 2¹⁰ = 1024 relations.",
    hints: ["Which pairs must go in or out together?", "Count the free choices, then raise 2 to that power."],
    check: `sum(1 for R in ${RELATIONS(4)} if all((b, a) in R for a, b in R))`,
  }),
  written({
    id: "rl-not-reflexive",
    concept: "dm.relations",
    mode: "reasoning",
    difficulty: 1.5,
    seconds: 150,
    slot: "rl-props",
    prompt: "How many relations on $\\{1, 2, 3\\}$ are symmetric and transitive but not reflexive?",
    question: { kind: "number" },
    key: { kind: "number", value: 10 },
    explanation:
      "A symmetric, transitive relation is an equivalence relation on the set S of elements related to something, and relates nothing outside S. S = ∅ gives 1; S of one element gives 3 × 1; two elements, 3 × 2; all three, 5. That is 15, of which the 5 with S = {1, 2, 3} are reflexive, leaving 10.",
    hints: [
      "If a is related to anything, symmetry and transitivity give a R a.",
      "So split by the set of elements that are related to something.",
    ],
    check: `sum(1 for R in ${RELATIONS(3)} if all((b, a) in R for a, b in R) and all((a, d) in R for a, b in R for c, d in R if b == c) and not all((a, a) in R for a in range(3)))`,
  }),
  written({
    id: "rl-prove-even",
    concept: "dm.relations",
    mode: "reasoning",
    difficulty: 1,
    slot: "rl-prove",
    ...proof("On $\\mathbb{Z}$, let $a \\sim b$ when $a - b$ is even. Prove that $\\sim$ is an equivalence relation.", {
      rubric: [
        {
          criterion: "cases",
          guide: "Proves all three properties: reflexive, symmetric and transitive.",
          concepts: ["dm.relations"],
        },
        {
          criterion: "definitions",
          guide:
            "Uses even as being 2k for an integer k, and states each property for arbitrary integers rather than examples.",
          concepts: ["dm.relations", "num.divisibility"],
        },
        {
          criterion: "justified",
          guide:
            "Gives the algebra for each: a − a = 0 = 2 × 0; b − a = −(a − b) = 2(−k); a − c = (a − b) + (b − c) = 2k + 2m = 2(k + m).",
          concepts: ["alg.expand"],
        },
        {
          criterion: "conclusion",
          guide: "Concludes that ∼ is an equivalence relation, having all three properties.",
        },
      ],
      solution: [
        "Reflexive: for any integer $a$, $a - a = 0 = 2 \\times 0$, which is even, so $a \\sim a$.",
        "Symmetric: if $a \\sim b$ then $a - b = 2k$ for an integer $k$, so $b - a = 2(-k)$, which is even, and $b \\sim a$.",
        "Transitive: if $a \\sim b$ and $b \\sim c$ then $a - b = 2k$ and $b - c = 2m$ for integers $k$ and $m$, so $a - c = (a - b) + (b - c) = 2(k + m)$, which is even, and $a \\sim c$.",
        "Having all three properties, $\\sim$ is an equivalence relation.",
      ].join("\n"),
      anchors: [
        {
          label: "complete",
          answer: [
            "Reflexive: a − a = 0 = 2·0 is even, so a ∼ a.",
            "Symmetric: if a − b = 2k then b − a = −2k = 2(−k) is even, so b ∼ a.",
            "Transitive: if a − b = 2k and b − c = 2m then a − c = (a − b) + (b − c) = 2(k + m), so a ∼ c.",
            "So ∼ is reflexive, symmetric and transitive: an equivalence relation.",
          ].join("\n"),
          scores: { cases: 2, definitions: 2, justified: 2, conclusion: 2 },
          failsAt: null,
        },
        {
          label: "transitivity missing",
          answer: [
            "a − a = 0, which is even, so ∼ is reflexive.",
            "If a − b is even then b − a = −(a − b) is even too, so it is symmetric.",
            "So ∼ is an equivalence relation.",
          ].join("\n"),
          scores: { cases: 0, definitions: 1, justified: 2, conclusion: 0 },
          failsAt: 3,
          failure: "missing-case",
        },
        {
          label: "examples for transitivity",
          answer: [
            "Reflexive: a − a = 0 is even.",
            "Symmetric: b − a = −(a − b), and the negative of an even number is even.",
            "Transitive: 1 ∼ 3 and 3 ∼ 7, and 1 − 7 = −6 is even, so 1 ∼ 7. It works.",
            "So it is an equivalence relation.",
          ].join("\n"),
          scores: { cases: 1, definitions: 1, justified: 1, conclusion: 0 },
          failsAt: 3,
          failure: "quantifier-slip",
        },
      ],
      hints: [
        "There are three properties to prove, each for arbitrary integers.",
        "Write a − b = 2k. For transitivity, add two such differences.",
      ],
    }),
  }),
  written({
    id: "rl-prove-intersection",
    concept: "dm.relations",
    mode: "reasoning",
    difficulty: 0.5,
    slot: "rl-prove",
    ...proof(
      "Let $R$ and $S$ be relations on a set $A$. Prove that if $R$ and $S$ are both transitive, then $R \\cap S$ is transitive. Then show, with an example, that $R \\cup S$ need not be.",
      {
        rubric: [
          {
            criterion: "strategy",
            guide:
              "Takes arbitrary a, b, c with (a, b) and (b, c) in R ∩ S and shows (a, c) ∈ R ∩ S, by using each relation's transitivity separately.",
            concepts: ["dm.relations"],
          },
          {
            criterion: "definitions",
            guide:
              "Uses transitivity and intersection exactly: (a, b) ∈ R ∩ S means (a, b) ∈ R and (a, b) ∈ S; transitive means every two-step pair has its short cut.",
            concepts: ["dm.relations", "dm.set-operations"],
          },
          {
            criterion: "justified",
            guide:
              "For the union, gives an example and checks it: such as R = {(1, 2)} and S = {(2, 3)} on {1, 2, 3}, both transitive, whose union has (1, 2) and (2, 3) but not (1, 3).",
            concepts: ["dm.relations"],
          },
          {
            criterion: "conclusion",
            guide: "Concludes that R ∩ S is transitive for all such R and S, and that the union need not be.",
          },
        ],
        solution: [
          "Suppose $(a, b) \\in R \\cap S$ and $(b, c) \\in R \\cap S$. Then $(a, b), (b, c) \\in R$, and as $R$ is transitive, $(a, c) \\in R$. Likewise $(a, b), (b, c) \\in S$, so $(a, c) \\in S$. Hence $(a, c) \\in R \\cap S$, and $R \\cap S$ is transitive.",
          "For the union, on $A = \\{1, 2, 3\\}$ take $R = \\{(1, 2)\\}$ and $S = \\{(2, 3)\\}$. Each is transitive, as neither has two pairs that chain. But $R \\cup S$ has $(1, 2)$ and $(2, 3)$ and not $(1, 3)$, so it is not transitive.",
        ].join("\n"),
        anchors: [
          {
            label: "complete",
            answer: [
              "Let (a, b) and (b, c) be in R ∩ S. Both are in R, so (a, c) ∈ R as R is transitive; both are in S, so (a, c) ∈ S. So (a, c) ∈ R ∩ S.",
              "For the union: on {1, 2, 3}, R = {(1, 2)} and S = {(2, 3)} are transitive, since no two pairs chain in either.",
              "R ∪ S contains (1, 2) and (2, 3) but not (1, 3), so it is not transitive.",
            ].join("\n"),
            scores: { strategy: 2, definitions: 2, justified: 2, conclusion: 2 },
            failsAt: null,
          },
          {
            label: "pairs drawn from different relations",
            answer: [
              "Let (a, b) ∈ R and (b, c) ∈ S. Since R and S are transitive, (a, c) is in both, so in R ∩ S.",
              "So R ∩ S is transitive.",
              "The union is transitive in the same way.",
            ].join("\n"),
            scores: { strategy: 0, definitions: 1, justified: 0, conclusion: 0 },
            failsAt: 1,
            failure: "non-sequitur",
          },
          {
            label: "the union left without an example",
            answer: [
              "If (a, b), (b, c) ∈ R ∩ S, then both are in R, so (a, c) ∈ R, and both are in S, so (a, c) ∈ S.",
              "So (a, c) ∈ R ∩ S, and R ∩ S is transitive.",
              "R ∪ S need not be transitive, since a pair from R and a pair from S may chain.",
            ].join("\n"),
            scores: { strategy: 2, definitions: 2, justified: 0, conclusion: 1 },
            failsAt: 3,
            failure: "unjustified-step",
          },
          {
            label: "brief but sound",
            answer: [
              "Two chaining pairs of R ∩ S chain in R and in S, so their short cut is in R and in S by transitivity of each: R ∩ S is transitive.",
              "R = {(1, 2)}, S = {(2, 3)} on {1, 2, 3}: each transitive, but R ∪ S lacks (1, 3).",
            ].join("\n"),
            scores: { strategy: 2, definitions: 1, justified: 2, conclusion: 2 },
            failsAt: null,
          },
        ],
        hints: [
          "Start from (a, b) and (b, c) both in R ∩ S: where else are they?",
          "For the union, look for a pair from R and a pair from S that chain.",
        ],
      },
    ),
  }),

  // Equivalence relations and their classes.
  written({
    id: "rl-mod-classes",
    concept: "dm.equivalence-classes",
    mode: "fluency",
    difficulty: -1,
    seconds: 30,
    slot: "rl-classes",
    prompt:
      "On $\\mathbb{Z}$, $a \\sim b$ when $a$ and $b$ leave the same remainder on division by 5. How many equivalence classes are there?",
    question: { kind: "number" },
    key: { kind: "number", value: 5 },
    wrong: ["4", "6", "10"],
    explanation: "There is one class for each possible remainder, 0, 1, 2, 3 and 4: five classes.",
    hints: ["Which remainders can division by 5 leave?"],
    check: "len({n % 5 for n in range(-50, 50)})",
  }),
  written({
    id: "rl-class-size",
    concept: "dm.equivalence-classes",
    mode: "fluency",
    difficulty: 0,
    seconds: 40,
    slot: "rl-classes",
    prompt:
      "On $\\{1, 2, \\dots, 12\\}$, $x \\sim y$ when $x$ and $y$ leave the same remainder on division by 4. How many elements does the class $[3]$ have?",
    question: { kind: "number" },
    key: { kind: "number", value: 3 },
    wrong: ["4", "12", "1"],
    explanation: "[3] is everything with remainder 3 on division by 4: 3, 7 and 11. Three elements.",
    hints: ["Which numbers up to 12 leave remainder 3?"],
    check: "len([x for x in range(1, 13) if x % 4 == 3 % 4])",
  }),
  written({
    id: "rl-partitions-three",
    concept: "dm.equivalence-classes",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "rl-classes",
    prompt: "How many equivalence relations are there on $\\{1, 2, 3\\}$?",
    question: { kind: "number" },
    key: { kind: "number", value: 5 },
    wrong: ["8", "6", "3"],
    explanation:
      "Each is a way to split {1, 2, 3} into classes: all together; all apart; or one pair together and one alone, which can be done 3 ways. 1 + 1 + 3 = 5.",
    hints: [
      "An equivalence relation is the same as a partition.",
      "Count the ways to split three elements into parts.",
    ],
    check: `sum(1 for R in ${RELATIONS(3)} if all((a, a) in R for a in range(3)) and all((b, a) in R for a, b in R) and all((a, d) in R for a, b in R for c, d in R if b == c))`,
  }),
  written({
    id: "rl-class-of",
    concept: "dm.equivalence-classes",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 30,
    slot: "rl-classes",
    prompt: "On $\\mathbb{Z}$, $x \\sim y$ when $x^2 = y^2$. How many elements has the class $[5]$?",
    question: { kind: "number" },
    key: { kind: "number", value: 2 },
    wrong: ["1", "25", "4"],
    explanation: "[5] is every y with y² = 25, which is 5 and −5.",
    hints: ["Which integers have the same square as 5?"],
    check: "len({y for y in range(-100, 101) if y * y == 25})",
  }),
  written({
    id: "rl-same-count",
    concept: "dm.equivalence-classes",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "rl-classes",
    prompt:
      "On the strings of length 4 made of the letters a and b, $x \\sim y$ when $x$ and $y$ have the same number of a's. How many classes are there?",
    question: { kind: "number" },
    key: { kind: "number", value: 5 },
    wrong: ["4", "16", "6"],
    explanation: "A string of length 4 has 0, 1, 2, 3 or 4 a's, and each count turns up, so there are 5 classes.",
    hints: ["What can the number of a's be?", "Does every such number occur?"],
    check: `len({s.count('a') for s in map(''.join, ${PRODUCT}('ab', repeat=4))})`,
  }),
  written({
    id: "rl-equivalence-pairs",
    concept: "dm.equivalence-classes",
    mode: "reasoning",
    difficulty: 1,
    seconds: 90,
    slot: "rl-classes",
    prompt:
      "An equivalence relation on a set of 7 elements has three classes, of sizes 3, 2 and 2. How many ordered pairs $(a, b)$ are in the relation?",
    question: { kind: "number" },
    key: { kind: "number", value: 17 },
    explanation:
      "a ∼ b exactly when a and b are in the same class. A class of k elements gives k × k ordered pairs, its elements with themselves included, so 9 + 4 + 4 = 17.",
    hints: ["When are a and b related?", "How many ordered pairs come from one class of k elements?"],
    check: "(lambda cls: sum(1 for a in range(7) for b in range(7) if cls[a] == cls[b]))([0, 0, 0, 1, 1, 2, 2])",
  }),
  written({
    id: "rl-partitions-four",
    concept: "dm.equivalence-classes",
    mode: "reasoning",
    difficulty: 1,
    seconds: 150,
    slot: "rl-classes",
    prompt: "How many equivalence relations are there on $\\{1, 2, 3, 4\\}$?",
    question: { kind: "number" },
    key: { kind: "number", value: 15 },
    explanation:
      "Count the partitions by the sizes of their parts: one part of 4, 1 way; 3 + 1, 4 ways; 2 + 2, 3 ways; 2 + 1 + 1, 6 ways; 1 + 1 + 1 + 1, 1 way. 1 + 4 + 3 + 6 + 1 = 15.",
    hints: ["An equivalence relation is a partition: count partitions.", "Sort them by the sizes of their parts."],
    check: PARTITIONS(4),
  }),
  written({
    id: "rl-divisor-classes",
    concept: "dm.equivalence-classes",
    mode: "reasoning",
    difficulty: 1,
    seconds: 120,
    slot: "rl-classes",
    prompt:
      "On $\\{1, 2, \\dots, 30\\}$, $x \\sim y$ when $x$ and $y$ have the same number of positive divisors. How many classes are there?",
    question: { kind: "number" },
    key: { kind: "number", value: 7 },
    explanation:
      "The numbers of divisors that occur are 1 (for 1), 2 (primes), 3 (4, 9, 25), 4 (such as 6 and 8), 5 (16), 6 (such as 12 and 18) and 8 (24 and 30): seven values, so seven classes.",
    hints: ["The classes are the values the count takes.", "Work out the number of divisors of each number up to 30."],
    check: "len({sum(1 for d in range(1, x + 1) if x % d == 0) for x in range(1, 31)})",
  }),
  written({
    id: "rl-prove-fibres",
    concept: "dm.equivalence-classes",
    mode: "reasoning",
    difficulty: 1,
    slot: "rl-prove",
    ...proof(
      "Let $f : A \\to B$ be a function, and let $a \\sim a'$ when $f(a) = f(a')$. Prove that $\\sim$ is an equivalence relation on $A$, and that the class of $a$ is the preimage $f^{-1}(\\{f(a)\\})$.",
      {
        rubric: [
          {
            criterion: "cases",
            guide:
              "Proves all three properties, reflexive, symmetric and transitive, and then the claim about the class.",
            concepts: ["dm.relations", "dm.equivalence-classes"],
          },
          {
            criterion: "justified",
            guide:
              "Gives the reason for each: f(a) = f(a); f(a) = f(a') gives f(a') = f(a); and f(a) = f(a'), f(a') = f(a'') give f(a) = f(a''), each from the properties of equality.",
            concepts: ["dm.relations"],
          },
          {
            criterion: "definitions",
            guide:
              "Uses the class and the preimage exactly: x ∈ [a] when x ∼ a, that is f(x) = f(a); x ∈ f⁻¹({f(a)}) when f(x) ∈ {f(a)}, the same condition.",
            concepts: ["dm.equivalence-classes", "dm.functions"],
          },
          {
            criterion: "conclusion",
            guide: "Concludes both claims for every function f and every a in A.",
          },
        ],
        solution: [
          "Reflexive: $f(a) = f(a)$, so $a \\sim a$. Symmetric: if $f(a) = f(a')$ then $f(a') = f(a)$, so $a \\sim a'$ gives $a' \\sim a$. Transitive: if $f(a) = f(a')$ and $f(a') = f(a'')$, then $f(a) = f(a'')$. So $\\sim$ is an equivalence relation.",
          "For the class: $x \\in [a]$ means $x \\sim a$, that is $f(x) = f(a)$, that is $f(x) \\in \\{f(a)\\}$, which means $x \\in f^{-1}(\\{f(a)\\})$. The two sets have the same elements, so $[a] = f^{-1}(\\{f(a)\\})$.",
        ].join("\n"),
        anchors: [
          {
            label: "complete",
            answer: [
              "Reflexive: f(a) = f(a). Symmetric: f(a) = f(a') gives f(a') = f(a). Transitive: f(a) = f(a') and f(a') = f(a'') give f(a) = f(a'').",
              "So ∼ is an equivalence relation.",
              "x ∈ [a] iff f(x) = f(a) iff f(x) ∈ {f(a)} iff x ∈ f⁻¹({f(a)}), so the class is the preimage.",
            ].join("\n"),
            scores: { cases: 2, justified: 2, definitions: 2, conclusion: 2 },
            failsAt: null,
          },
          {
            label: "transitivity missing",
            answer: [
              "f(a) = f(a), so a ∼ a. And f(a) = f(a') means f(a') = f(a), so ∼ is symmetric.",
              "So ∼ is an equivalence relation.",
              "The class of a is all x with f(x) = f(a), which is f⁻¹({f(a)}).",
            ].join("\n"),
            scores: { cases: 1, justified: 2, definitions: 2, conclusion: 1 },
            failsAt: 2,
            failure: "missing-case",
          },
          {
            label: "the inverse function assumed",
            answer: [
              "∼ is reflexive, symmetric and transitive because = is.",
              "The class of a is f⁻¹(f(a)), and f⁻¹(f(a)) = a, so each class is a single element.",
            ].join("\n"),
            scores: { cases: 1, justified: 0, definitions: 0, conclusion: 0 },
            failsAt: 2,
            failure: "equivocation",
          },
        ],
        hints: [
          "Each property of ∼ comes from the same property of equality.",
          "Write out what x ∈ [a] and x ∈ f⁻¹({f(a)}) each mean.",
        ],
      },
    ),
  }),

  // Partial orders.
  written({
    id: "po-hasse-twelve",
    concept: "dm.partial-orders",
    mode: "fluency",
    difficulty: 0,
    seconds: 50,
    slot: "po-hasse",
    prompt: "How many lines has the Hasse diagram of the divisors of 12, ordered by divisibility?",
    question: { kind: "number" },
    key: { kind: "number", value: 7 },
    wrong: ["15", "12", "6"],
    explanation:
      "The divisors are 1, 2, 3, 4, 6 and 12. The covering pairs, each a prime times larger, are 1–2, 1–3, 2–4, 2–6, 3–6, 4–12 and 6–12: seven lines.",
    hints: ["Draw only the pairs with nothing between them.", "A covering step multiplies by one prime."],
    check:
      "(lambda D: sum(1 for a in D for b in D if a != b and b % a == 0 and not any(c not in (a, b) and c % a == 0 and b % c == 0 for c in D)))([d for d in range(1, 13) if 12 % d == 0])",
  }),
  written({
    id: "po-minimal",
    concept: "dm.partial-orders",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "po-hasse",
    prompt: "In $\\{2, 3, \\dots, 20\\}$, ordered by divisibility, how many minimal elements are there?",
    question: { kind: "number" },
    key: { kind: "number", value: 8 },
    wrong: ["1", "9", "10"],
    explanation:
      "x is minimal when no other element of the set divides it. With 1 left out, those are the primes up to 20: 2, 3, 5, 7, 11, 13, 17, 19.",
    hints: ["Which numbers have no smaller divisor in the set?", "1 is not in the set."],
    check: "sum(1 for x in range(2, 21) if not any(x % d == 0 for d in range(2, x)))",
  }),
  written({
    id: "po-maximal",
    concept: "dm.partial-orders",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "po-hasse",
    prompt: "In $\\{1, 2, \\dots, 20\\}$, ordered by divisibility, how many maximal elements are there?",
    question: { kind: "number" },
    key: { kind: "number", value: 10 },
    wrong: ["1", "8", "9"],
    explanation:
      "x is maximal when no other element is a multiple of it. For x ≤ 10, 2x is in the set; for x from 11 to 20, 2x is not. So the maximal elements are 11 to 20: ten of them.",
    hints: ["When is some multiple of x still in the set?", "Compare 2x with 20."],
    check: "sum(1 for x in range(1, 21) if not any(y % x == 0 for y in range(x + 1, 21)))",
  }),
  written({
    id: "po-total",
    concept: "dm.partial-orders",
    mode: "fluency",
    difficulty: 0,
    seconds: 50,
    slot: "po-hasse",
    prompt:
      "How many of these are total orders? $\\le$ on $\\mathbb{Z}$; $\\subseteq$ on $\\mathcal{P}(\\{1, 2\\})$; divisibility on $\\{1, 2, 4, 8\\}$; divisibility on $\\{1, 2, 3, 6\\}$.",
    question: { kind: "number" },
    key: { kind: "number", value: 2 },
    wrong: ["3", "1", "4"],
    explanation:
      "≤ on ℤ is total, and so is divisibility on {1, 2, 4, 8}, where each divides the next. {1} and {2} are not comparable under ⊆, and 2 and 3 are not comparable under divisibility.",
    hints: [
      "Total means every two elements are comparable.",
      "Look for two that neither divides nor contains the other.",
    ],
    check:
      "sum([True, all(a <= b or b <= a for a in [set(), {1}, {2}, {1, 2}] for b in [set(), {1}, {2}, {1, 2}]), all(b % a == 0 or a % b == 0 for a in [1, 2, 4, 8] for b in [1, 2, 4, 8]), all(b % a == 0 or a % b == 0 for a in [1, 2, 3, 6] for b in [1, 2, 3, 6])])",
  }),
  written({
    id: "po-subset-pairs",
    concept: "dm.partial-orders",
    mode: "fluency",
    difficulty: 0.5,
    seconds: 50,
    slot: "po-hasse",
    prompt: "How many ordered pairs $(X, Y)$ of subsets of $\\{1, 2, 3\\}$ have $X \\subseteq Y$?",
    question: { kind: "number" },
    key: { kind: "number", value: 27 },
    wrong: ["64", "19", "8"],
    explanation:
      "Decide for each element where it goes: in X and so in Y, in Y only, or in neither. That is 3 choices for each of 3 elements, 3³ = 27, and each choice gives one pair with X ⊆ Y.",
    hints: ["Decide about each element in turn.", "Where can an element be, if X ⊆ Y?"],
    check: `(lambda S: sum(1 for X in S for Y in S if X <= Y))([set(c) for k in range(4) for c in ${COMBS}([1, 2, 3], k)])`,
  }),
  written({
    id: "po-chain",
    concept: "dm.partial-orders",
    mode: "reasoning",
    difficulty: 1,
    seconds: 100,
    slot: "po-hasse",
    prompt:
      "A chain is a set of elements every two of which are comparable. What is the largest number of elements in a chain in $\\{1, 2, \\dots, 100\\}$, ordered by divisibility?",
    question: { kind: "number" },
    key: { kind: "number", value: 7 },
    explanation:
      "Along a chain each element is at least twice the one before, so from 1 the elements are at least 1, 2, 4, …, and 2⁷ = 128 > 100 allows at most seven. 1, 2, 4, 8, 16, 32, 64 has seven.",
    hints: ["How much must each element of a chain grow by?", "Start at 1 and double."],
    check:
      "max(__import__('functools').reduce(lambda d, x: {**d, x: 1 + max([d[y] for y in d if x % y == 0], default=0)}, range(1, 101), {}).values())",
  }),
  written({
    id: "po-antichain",
    concept: "dm.partial-orders",
    mode: "reasoning",
    difficulty: 1.5,
    seconds: 150,
    slot: "po-hasse",
    prompt:
      "An antichain is a set of elements no two of which are comparable. What is the largest number of subsets of $\\{1, 2, 3, 4\\}$ in an antichain under $\\subseteq$?",
    question: { kind: "number" },
    key: { kind: "number", value: 6 },
    explanation:
      "The six subsets of size 2 form an antichain, as no two different sets of the same size contain one another. No antichain is bigger: the 16 subsets can be split into 6 chains, such as ∅ ⊂ {1} ⊂ {1, 2} ⊂ {1, 2, 3} ⊂ {1, 2, 3, 4}, and an antichain takes at most one set from each.",
    hints: ["Two different sets of the same size are never comparable.", "Which size has the most subsets?"],
    check: `max(k for k in (5, 6, 7) if any(all(a & b not in (a, b) for a, b in ${COMBS}(f, 2)) for f in ${COMBS}(range(16), k)))`,
  }),
  written({
    id: "po-sorts",
    concept: "dm.partial-orders",
    mode: "reasoning",
    difficulty: 1,
    seconds: 120,
    slot: "po-order",
    prompt:
      "In how many ways can the divisors of 12 be listed so that whenever $a$ divides $b$ and $a \\ne b$, $a$ comes before $b$?",
    question: { kind: "number" },
    key: { kind: "number", value: 5 },
    explanation:
      "1 must come first and 12 last. 2 must come before 4 and 6, and 3 before 6. The middle four, 2, 3, 4 and 6, can then go 2, 3, 4, 6; 2, 3, 6, 4; 2, 4, 3, 6; 3, 2, 4, 6; or 3, 2, 6, 4: five ways.",
    hints: [
      "Which divisors must be first and last?",
      "List the orders of 2, 3, 4 and 6 that respect 2 | 4, 2 | 6 and 3 | 6.",
    ],
    check: `(lambda D: sum(1 for p in ${PERMS}(D) if all(not (b % a == 0 and p.index(a) > p.index(b)) for a in D for b in D)))([1, 2, 3, 4, 6, 12])`,
  }),
  written({
    id: "po-prove-divides",
    concept: "dm.partial-orders",
    mode: "reasoning",
    difficulty: 1,
    slot: "rl-prove",
    ...proof(
      "Prove that divisibility, $a \\mid b$, is a partial order on the positive integers, and that it is not a partial order on all of $\\mathbb{Z}$.",
      {
        rubric: [
          {
            criterion: "cases",
            guide:
              "Proves all three properties on the positive integers, reflexive, antisymmetric and transitive, and then shows one of them fails on ℤ.",
            concepts: ["dm.partial-orders"],
          },
          {
            criterion: "definitions",
            guide:
              "Uses a | b exactly as b = ka for some integer k, and writes each step with such a k, not with fractions.",
            concepts: ["num.divisibility"],
          },
          {
            criterion: "justified",
            guide:
              "For antisymmetry: b = ka and a = mb give a = mka, so mk = 1, and with positive a, b both k and m are 1, so a = b. On ℤ gives a counterexample such as 1 | −1 and −1 | 1 with 1 ≠ −1.",
            concepts: ["dm.partial-orders"],
          },
          {
            criterion: "conclusion",
            guide:
              "Concludes that it is a partial order on the positive integers and not on ℤ, saying which property fails there.",
          },
        ],
        solution: [
          "Reflexive: $a = 1 \\cdot a$, so $a \\mid a$.",
          "Transitive: if $b = ka$ and $c = mb$, then $c = (mk)a$, so $a \\mid c$.",
          "Antisymmetric: if $b = ka$ and $a = mb$ with $a, b > 0$, then $a = mka$, so $mk = 1$. As $k$ and $m$ are positive integers, $k = m = 1$, and $a = b$.",
          "So divisibility is a partial order on the positive integers. On $\\mathbb{Z}$ it is not antisymmetric: $1 \\mid -1$, as $-1 = (-1) \\cdot 1$, and $-1 \\mid 1$, but $1 \\ne -1$.",
        ].join("\n"),
        anchors: [
          {
            label: "complete",
            answer: [
              "a = 1·a, so a | a.",
              "If b = ka and c = mb then c = (mk)a, so a | c.",
              "If b = ka and a = mb with a, b positive, then a = mka, so mk = 1 and k = m = 1, giving a = b.",
              "On ℤ, 1 | −1 and −1 | 1 but 1 ≠ −1, so antisymmetry fails and it is not a partial order there.",
            ].join("\n"),
            scores: { cases: 2, definitions: 2, justified: 2, conclusion: 2 },
            failsAt: null,
          },
          {
            label: "antisymmetry by size, with a gap",
            answer: [
              "a | a since a = 1·a, and a | b, b | c give c = mb = mka, so a | c.",
              "If a | b and b | a then a ≤ b and b ≤ a, so a = b.",
              "On ℤ it fails, as −2 | 2 and 2 | −2.",
            ].join("\n"),
            scores: { cases: 2, definitions: 2, justified: 1, conclusion: 2 },
            failsAt: null,
          },
          {
            label: "symmetry checked instead of antisymmetry",
            answer: [
              "Reflexive: a | a. Transitive: if a | b and b | c then a | c.",
              "It is not symmetric, since 2 | 4 but 4 does not divide 2.",
              "So it is a partial order on the positive integers, and on ℤ as well.",
            ].join("\n"),
            scores: { cases: 0, definitions: 1, justified: 0, conclusion: 0 },
            failsAt: 2,
            failure: "equivocation",
          },
        ],
        hints: [
          "Write a | b as b = ka for an integer k.",
          "For antisymmetry, put the two equations together. Which signs can k take on ℤ?",
        ],
      },
    ),
  }),
];
