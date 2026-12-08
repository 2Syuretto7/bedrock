import "server-only";
import { proof } from "@/content/make";
import { written } from "@/engine/learn/items";

const COMBS = "__import__('itertools').combinations";
const PRODUCT = "__import__('itertools').product";

/** The questions written for Sets, each served as written. */
export const questions = [
  // Sets and subsets.
  written({
    id: "ds-card",
    concept: "dm.sets",
    mode: "fluency",
    difficulty: -1,
    seconds: 30,
    slot: "ds-notation",
    prompt: "How many elements does $\\{x \\in \\mathbb{Z} : -2 \\le x < 3\\}$ have?",
    question: { kind: "number" },
    key: { kind: "number", value: 5 },
    wrong: ["4", "6", "3"],
    explanation: "The integers from −2 up to but not including 3 are −2, −1, 0, 1 and 2: five of them.",
    hints: ["List them.", "Is 3 included? Is −2?"],
    check: "len(range(-2, 3))",
  }),
  written({
    id: "ds-squares",
    concept: "dm.sets",
    mode: "fluency",
    difficulty: 0,
    seconds: 40,
    slot: "ds-notation",
    prompt: "How many elements does $\\{n^2 : n \\in \\mathbb{Z},\\ -3 \\le n \\le 3\\}$ have?",
    question: { kind: "number" },
    key: { kind: "number", value: 4 },
    wrong: ["7", "3", "6"],
    explanation:
      "Seven values of n give the squares 9, 4, 1, 0, 1, 4 and 9, but a set keeps each once: {0, 1, 4, 9}, four elements.",
    hints: ["Work out each square.", "Do repeats count in a set?"],
    check: "len({n * n for n in range(-3, 4)})",
  }),
  written({
    id: "ds-nested",
    concept: "dm.sets",
    mode: "fluency",
    difficulty: 0,
    seconds: 40,
    slot: "ds-notation",
    prompt: "How many elements does $\\{\\varnothing,\\ \\{\\varnothing\\},\\ \\{1, 2\\}\\}$ have?",
    question: { kind: "number" },
    key: { kind: "number", value: 3 },
    wrong: ["2", "4", "5"],
    explanation:
      "Its elements are the three things listed: the empty set, the set holding the empty set, and the set {1, 2}. What is inside each does not count.",
    hints: ["Count the things listed between the outer brackets.", "Is ∅ nothing at all, or a set that is listed?"],
    check: "len({frozenset(), frozenset({frozenset()}), frozenset({1, 2})})",
  }),
  written({
    id: "ds-power-count",
    concept: "dm.sets",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 30,
    slot: "ds-power",
    prompt: "How many subsets does $\\{a, b, c, d, e\\}$ have, counting $\\varnothing$ and the set itself?",
    question: { kind: "number" },
    key: { kind: "number", value: 32 },
    wrong: ["25", "10", "31"],
    explanation: "Each of the 5 elements is in or out of a subset, 2 choices each, so there are 2⁵ = 32 subsets.",
    hints: ["Decide about each element in turn.", "How many choices for each?"],
    check: `sum(1 for k in range(6) for s in ${COMBS}('abcde', k))`,
  }),
  written({
    id: "ds-pairs",
    concept: "dm.sets",
    mode: "fluency",
    difficulty: 0,
    seconds: 40,
    slot: "ds-power",
    prompt: "How many subsets of $\\{1, 2, 3, 4, 5, 6\\}$ have exactly 2 elements?",
    question: { kind: "number" },
    key: { kind: "number", value: 15 },
    wrong: ["30", "36", "64"],
    explanation: "A subset of size 2 is a choice of 2 of the 6 elements, with no order: C(6, 2) = 6 × 5 ÷ 2 = 15.",
    hints: ["Does the order of the two elements matter in a set?", "Which count from choosing fits?"],
    check: `len(list(${COMBS}(range(6), 2)))`,
  }),
  written({
    id: "ds-in-not",
    concept: "dm.sets",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 75,
    slot: "ds-power",
    prompt: "How many subsets of $\\{1, 2, 3, 4, 5, 6\\}$ contain 1 but not 2?",
    question: { kind: "number" },
    key: { kind: "number", value: 16 },
    explanation:
      "1 must be in and 2 must be out, so those two are decided. Each of the other four elements is in or out freely: 2⁴ = 16.",
    hints: ["Which elements are already decided?", "How many choices are left, and how many ways for each?"],
    check: `sum(1 for k in range(7) for s in ${COMBS}(range(1, 7), k) if 1 in s and 2 not in s)`,
  }),
  written({
    id: "ds-member-subset",
    concept: "dm.sets",
    mode: "reasoning",
    difficulty: 1,
    seconds: 120,
    slot: "ds-subsets",
    prompt:
      "Let $A = \\{1, 2, \\{3\\}\\}$. How many of these eight statements are true? $1 \\in A$, $\\{1\\} \\in A$, $\\{1\\} \\subseteq A$, $3 \\in A$, $\\{3\\} \\in A$, $\\{3\\} \\subseteq A$, $\\varnothing \\subseteq A$, $\\varnothing \\in A$.",
    question: { kind: "number" },
    key: { kind: "number", value: 4 },
    explanation:
      "A's elements are 1, 2 and the set {3}. True: 1 ∈ A; {1} ⊆ A, as 1 is in A; {3} ∈ A, as {3} is listed; and ∅ ⊆ A, as for every set. False: {1} ∈ A, since {1} is not listed; 3 ∈ A, since 3 is inside {3} but not itself an element; {3} ⊆ A for the same reason; and ∅ ∈ A, since ∅ is not listed.",
    hints: [
      "List A's three elements exactly.",
      "∈ asks whether it is one of those three; ⊆ asks whether everything in it is.",
    ],
    check:
      "(lambda A: sum([1 in A, frozenset({1}) in A, {1} <= A, 3 in A, frozenset({3}) in A, {3} <= A, set() <= A, frozenset() in A]))({1, 2, frozenset({3})})",
  }),
  written({
    id: "ds-prove-intersection",
    concept: "dm.sets",
    mode: "reasoning",
    difficulty: 1,
    slot: "ds-prove",
    ...proof("Prove that for any sets $A$ and $B$, $\\; A \\subseteq B$ if and only if $A \\cap B = A$.", {
      rubric: [
        {
          criterion: "cases",
          guide:
            "Proves both directions: that A ⊆ B gives A ∩ B = A, and that A ∩ B = A gives A ⊆ B; and for the equality, both inclusions, A ∩ B ⊆ A and A ⊆ A ∩ B.",
          concepts: ["dm.sets", "logic.proof-methods"],
        },
        {
          criterion: "definitions",
          guide:
            "Uses the definitions exactly: A ⊆ B as every element of A being in B, A ∩ B as the elements in both, and equality of sets as having the same elements.",
          concepts: ["dm.sets", "dm.set-operations"],
        },
        {
          criterion: "justified",
          guide:
            "Works from an arbitrary element x, and gives the reason for each membership, such as x ∈ A ∩ B, so x ∈ B by the definition of intersection.",
          concepts: ["logic.quantifiers"],
        },
        {
          criterion: "conclusion",
          guide: "Concludes the equivalence for all sets A and B.",
        },
      ],
      solution: [
        "Suppose $A \\subseteq B$. Every element of $A \\cap B$ is in $A$, by the definition of intersection, so $A \\cap B \\subseteq A$.",
        "Now let $x \\in A$. Since $A \\subseteq B$, $x \\in B$, so $x$ is in both and $x \\in A \\cap B$. So $A \\subseteq A \\cap B$, and by double inclusion $A \\cap B = A$.",
        "Conversely, suppose $A \\cap B = A$, and let $x \\in A$. Then $x \\in A \\cap B$, so by the definition of intersection $x \\in B$. So $A \\subseteq B$.",
        "Both directions hold, so $A \\subseteq B$ if and only if $A \\cap B = A$, for all sets $A$ and $B$.",
      ].join("\n"),
      anchors: [
        {
          label: "complete",
          answer: [
            "(⇒) Suppose A ⊆ B. If x ∈ A ∩ B then x ∈ A, so A ∩ B ⊆ A.",
            "If x ∈ A then x ∈ B, because A ⊆ B, so x ∈ A ∩ B. So A ⊆ A ∩ B, and the two sets are equal.",
            "(⇐) Suppose A ∩ B = A. Take x ∈ A. Then x ∈ A ∩ B, so x ∈ B. So A ⊆ B.",
            "Both directions are proved.",
          ].join("\n"),
          scores: { cases: 2, definitions: 2, justified: 2, conclusion: 2 },
          failsAt: null,
        },
        {
          label: "one direction only",
          answer: [
            "Suppose A ⊆ B.",
            "Any x in A ∩ B is in A. Any x in A is in B, as A ⊆ B, so it is in A ∩ B.",
            "So A ∩ B = A, which is what was to be shown.",
          ].join("\n"),
          scores: { cases: 1, definitions: 2, justified: 2, conclusion: 0 },
          failsAt: 3,
          failure: "missing-case",
        },
        {
          label: "an example, not a proof",
          answer: [
            "Take A = {1, 2} and B = {1, 2, 3}. Then A ⊆ B.",
            "A ∩ B = {1, 2} = A.",
            "And if A ∩ B = A, as here, A ⊆ B. So it is true.",
          ].join("\n"),
          scores: { cases: 1, definitions: 1, justified: 0, conclusion: 0 },
          failsAt: 3,
          failure: "quantifier-slip",
        },
        {
          label: "one inclusion missing",
          answer: [
            "(⇒) If A ⊆ B, every x in A ∩ B is in A, so A ∩ B = A.",
            "(⇐) If A ∩ B = A and x ∈ A, then x ∈ A ∩ B, so x ∈ B. So A ⊆ B.",
            "So A ⊆ B exactly when A ∩ B = A.",
          ].join("\n"),
          scores: { cases: 1, definitions: 2, justified: 1, conclusion: 1 },
          failsAt: 1,
          failure: "unjustified-step",
        },
      ],
      hints: [
        "An if and only if is two proofs: one each way.",
        "To show two sets are equal, show each is a subset of the other, starting from an arbitrary element.",
      ],
    }),
  }),

  // Operations on sets.
  written({
    id: "so-union",
    concept: "dm.set-operations",
    mode: "fluency",
    difficulty: -1,
    seconds: 30,
    slot: "so-count",
    prompt: "$|A| = 12$, $|B| = 9$ and $|A \\cap B| = 4$. What is $|A \\cup B|$?",
    question: { kind: "number" },
    key: { kind: "number", value: 17 },
    wrong: ["21", "25", "13"],
    explanation: "Adding |A| and |B| counts the 4 shared elements twice, so take them off once: 12 + 9 − 4 = 17.",
    hints: ["Which elements does |A| + |B| count twice?"],
    check: "12 + 9 - 4",
  }),
  written({
    id: "so-complement",
    concept: "dm.set-operations",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "so-ops",
    prompt:
      "In the universe $U = \\{1, 2, \\dots, 10\\}$, let $A$ be the even numbers and $B = \\{1, 2, 3, 4\\}$. How many elements does $(A \\cup B)^c$ have?",
    question: { kind: "number" },
    key: { kind: "number", value: 3 },
    wrong: ["7", "2", "4"],
    explanation: "A ∪ B = {1, 2, 3, 4, 6, 8, 10}, seven elements, so its complement in U is {5, 7, 9}: three elements.",
    hints: ["Find A ∪ B first.", "The complement is what U has besides."],
    check: "len(set(range(1, 11)) - ({x for x in range(1, 11) if x % 2 == 0} | {1, 2, 3, 4}))",
  }),
  written({
    id: "so-difference",
    concept: "dm.set-operations",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 35,
    slot: "so-ops",
    prompt: "$A = \\{2, 4, 6, 8, 10, 12\\}$ and $B = \\{3, 6, 9, 12\\}$. How many elements does $A - B$ have?",
    question: { kind: "number" },
    key: { kind: "number", value: 4 },
    wrong: ["2", "6", "10"],
    explanation: "A − B keeps the elements of A that are not in B: 2, 4, 8 and 10. Four elements.",
    hints: ["Which elements of A are also in B?", "Take those away from A."],
    check: "len({2, 4, 6, 8, 10, 12} - {3, 6, 9, 12})",
  }),
  written({
    id: "so-product",
    concept: "dm.set-operations",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 30,
    slot: "so-count",
    prompt: "How many elements does $\\{1, 2, 3\\} \\times \\{x, y\\} \\times \\{0, 1\\}$ have?",
    question: { kind: "number" },
    key: { kind: "number", value: 12 },
    wrong: ["7", "6", "18"],
    explanation:
      "Its elements are triples: 3 choices for the first entry, 2 for the second and 2 for the third, so 3 × 2 × 2 = 12.",
    hints: ["What does an element of the product look like?", "How many choices for each entry?"],
    check: `len(list(${PRODUCT}([1, 2, 3], 'xy', [0, 1])))`,
  }),
  written({
    id: "so-two-three",
    concept: "dm.set-operations",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "so-count",
    prompt: "How many of the whole numbers from 1 to 60 are divisible by 2 or by 3?",
    question: { kind: "number" },
    key: { kind: "number", value: 40 },
    wrong: ["50", "30", "10"],
    explanation:
      "30 are divisible by 2 and 20 by 3. Those divisible by both are the 10 multiples of 6, counted twice, so 30 + 20 − 10 = 40.",
    hints: ["Count each set, then the ones counted twice.", "Divisible by 2 and by 3 means divisible by what?"],
    check: "len([n for n in range(1, 61) if n % 2 == 0 or n % 3 == 0])",
  }),
  written({
    id: "so-three-sets",
    concept: "dm.set-operations",
    mode: "reasoning",
    difficulty: 1,
    seconds: 150,
    slot: "so-count",
    prompt: "How many of the whole numbers from 1 to 120 are divisible by at least one of 3, 4 and 5?",
    question: { kind: "number" },
    key: { kind: "number", value: 72 },
    explanation:
      "40 are divisible by 3, 30 by 4 and 24 by 5. Two at once: 10 by 12, 8 by 15, 6 by 20. All three: 2 by 60. So 40 + 30 + 24 − 10 − 8 − 6 + 2 = 72.",
    hints: [
      "Use inclusion–exclusion for three sets.",
      "A number divisible by two of them is divisible by their lowest common multiple.",
    ],
    check: "len([n for n in range(1, 121) if n % 3 == 0 or n % 4 == 0 or n % 5 == 0])",
  }),
  written({
    id: "so-survey",
    concept: "dm.set-operations",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 90,
    slot: "so-count",
    prompt: "Of 40 students, 25 study maths, 18 study physics, and 7 study neither. How many study both?",
    question: { kind: "number" },
    key: { kind: "number", value: 10 },
    explanation:
      "40 − 7 = 33 study at least one, so |M ∪ P| = 33. By inclusion–exclusion 33 = 25 + 18 − |M ∩ P|, so |M ∩ P| = 43 − 33 = 10.",
    hints: ["How many study at least one of the two?", "Put that into |M ∪ P| = |M| + |P| − |M ∩ P|."],
    check: "25 + 18 - (40 - 7)",
  }),
  written({
    id: "so-prove-difference",
    concept: "dm.set-operations",
    mode: "reasoning",
    difficulty: 1,
    slot: "ds-prove",
    ...proof("Prove that for any sets $A$, $B$ and $C$, $\\; A - (B \\cup C) = (A - B) \\cap (A - C)$.", {
      rubric: [
        {
          criterion: "strategy",
          guide:
            "Proves equality by double inclusion from an arbitrary element, or by a chain of equivalences each of which holds both ways.",
          concepts: ["dm.sets"],
        },
        {
          criterion: "definitions",
          guide:
            "Unfolds difference, union and intersection exactly: x ∈ A − (B ∪ C) means x ∈ A and not (x ∈ B or x ∈ C).",
          concepts: ["dm.set-operations"],
        },
        {
          criterion: "justified",
          guide:
            "Justifies the step from not (x ∈ B or x ∈ C) to x ∉ B and x ∉ C, by De Morgan's law or by the meaning of x ∉ B ∪ C, and each step back again.",
          concepts: ["logic.equivalence"],
        },
        {
          criterion: "conclusion",
          guide: "Concludes that the two sets are equal for all sets A, B and C.",
        },
      ],
      solution: [
        "Let $x$ be any element. By the definitions, $x \\in A - (B \\cup C)$ means $x \\in A$ and not ($x \\in B$ or $x \\in C$).",
        "By De Morgan's law, not ($x \\in B$ or $x \\in C$) is equivalent to $x \\notin B$ and $x \\notin C$.",
        "So the statement is equivalent to ($x \\in A$ and $x \\notin B$) and ($x \\in A$ and $x \\notin C$), which means $x \\in A - B$ and $x \\in A - C$, that is $x \\in (A - B) \\cap (A - C)$.",
        "Every step holds both ways, so each set is a subset of the other, and $A - (B \\cup C) = (A - B) \\cap (A - C)$ for all sets $A$, $B$ and $C$.",
      ].join("\n"),
      anchors: [
        {
          label: "complete, by equivalences",
          answer: [
            "x ∈ A − (B ∪ C) ⇔ x ∈ A and not (x ∈ B or x ∈ C), by the definitions.",
            "⇔ x ∈ A and x ∉ B and x ∉ C, by De Morgan's law.",
            "⇔ (x ∈ A and x ∉ B) and (x ∈ A and x ∉ C) ⇔ x ∈ A − B and x ∈ A − C ⇔ x ∈ (A − B) ∩ (A − C).",
            "Each step is an equivalence, so the two sets have the same elements and are equal.",
          ].join("\n"),
          scores: { strategy: 2, definitions: 2, justified: 2, conclusion: 2 },
          failsAt: null,
        },
        {
          label: "complete, by double inclusion",
          answer: [
            "Let x ∈ A − (B ∪ C). Then x ∈ A and x ∉ B ∪ C, so x is in neither B nor C.",
            "So x ∈ A − B and x ∈ A − C, and x ∈ (A − B) ∩ (A − C).",
            "Conversely let x ∈ (A − B) ∩ (A − C). Then x ∈ A, x ∉ B and x ∉ C, so x ∉ B ∪ C, and x ∈ A − (B ∪ C).",
            "Each set is a subset of the other, so they are equal.",
          ].join("\n"),
          scores: { strategy: 2, definitions: 2, justified: 2, conclusion: 2 },
          failsAt: null,
        },
        {
          label: "wrong law",
          answer: [
            "x ∈ A − (B ∪ C) means x ∈ A and x ∉ B ∪ C.",
            "x ∉ B ∪ C means x ∉ B or x ∉ C.",
            "So x ∈ A − B or x ∈ A − C, which is (A − B) ∩ (A − C).",
          ].join("\n"),
          scores: { strategy: 1, definitions: 1, justified: 0, conclusion: 0 },
          failsAt: 2,
          failure: "unjustified-step",
        },
        {
          label: "one inclusion only",
          answer: [
            "Let x ∈ A − (B ∪ C). Then x ∈ A and x is in neither B nor C.",
            "So x ∈ A − B and x ∈ A − C, so x ∈ (A − B) ∩ (A − C).",
            "Hence A − (B ∪ C) = (A − B) ∩ (A − C).",
          ].join("\n"),
          scores: { strategy: 1, definitions: 2, justified: 2, conclusion: 0 },
          failsAt: 3,
          failure: "missing-case",
        },
      ],
      hints: [
        "Write out what x ∈ A − (B ∪ C) means, using only and, or and not.",
        "Which law of logic turns not (P or Q) into something with and?",
      ],
    }),
  }),
];
