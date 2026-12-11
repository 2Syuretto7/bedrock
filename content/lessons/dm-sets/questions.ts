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
    id: "ds-interval",
    concept: "dm.sets",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 40,
    slot: "ds-notation",
    prompt: "How many elements does $\\{x \\in \\mathbb{Z} : x^2 < 50\\}$ have?",
    question: { kind: "number" },
    key: { kind: "number", value: 15 },
    wrong: ["7", "14", "8"],
    explanation:
      "x² < 50 holds for x from −7 to 7, since 7² = 49 and 8² = 64. That is 7 negative integers, 0 and 7 positive ones: 15.",
    hints: ["Which positive integers have a square below 50?", "Do the negative integers count as well?"],
    check: "len([x for x in range(-10, 11) if x * x < 50])",
  }),
  written({
    id: "ds-equal-sets",
    concept: "dm.sets",
    mode: "fluency",
    difficulty: 0,
    seconds: 40,
    slot: "ds-notation",
    prompt:
      "How many different sets are among $\\{1, 2\\}$, $\\{2, 1\\}$, $\\{1, 1, 2\\}$, $\\{\\{1\\}, 2\\}$ and $\\{1, \\{2\\}\\}$?",
    question: { kind: "number" },
    key: { kind: "number", value: 3 },
    wrong: ["5", "2", "4"],
    explanation:
      "Order and repeats do not matter, so the first three are all {1, 2}. {{1}, 2} has the set {1} as an element, not the number 1, and {1, {2}} has the set {2}: two more sets, three in all.",
    hints: ["Do order and repeats change a set?", "Is the number 1 the same element as the set {1}?"],
    check:
      "len({frozenset({1, 2}), frozenset({2, 1}), frozenset([1, 1, 2]), frozenset({frozenset({1}), 2}), frozenset({1, frozenset({2})})})",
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
    id: "ds-equal-rule",
    concept: "dm.sets",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 90,
    slot: "ds-subsets",
    prompt:
      "Let $A_c = \\{x \\in \\mathbb{Z} : x^2 \\le c\\}$. What is the smallest whole number $c$ for which $A_c = \\{x \\in \\mathbb{Z} : |x| \\le 6\\}$?",
    question: { kind: "number" },
    key: { kind: "number", value: 36 },
    explanation:
      "Both inclusions are needed. For {x : |x| ≤ 6} ⊆ A_c, 6 must be in A_c, so 36 ≤ c. For A_c ⊆ {x : |x| ≤ 6}, 7 must not be in A_c, so c < 49. The smallest c with 36 ≤ c < 49 is 36.",
    hints: [
      "Equality is two inclusions: what does each one need of c?",
      "Which integer must be in, and which must stay out?",
    ],
    check: "min(c for c in range(100) if {x for x in range(-20, 21) if x * x <= c} == set(range(-6, 7)))",
  }),
  written({
    id: "ds-empty-facts",
    concept: "dm.sets",
    mode: "reasoning",
    difficulty: 1,
    seconds: 90,
    slot: "ds-subsets",
    prompt:
      "How many of these are true? $\\varnothing \\subseteq \\varnothing$, $\\varnothing \\in \\varnothing$, $\\varnothing \\in \\{\\varnothing\\}$, $\\varnothing \\subseteq \\{\\varnothing\\}$, $\\{\\varnothing\\} \\subseteq \\{\\varnothing\\}$, $\\{1\\} \\subseteq \\{\\{1\\}\\}$.",
    question: { kind: "number" },
    key: { kind: "number", value: 4 },
    explanation:
      "True: ∅ ⊆ ∅ and ∅ ⊆ {∅}, as ∅ is a subset of every set; ∅ ∈ {∅}, as ∅ is the one element listed; and {∅} ⊆ {∅}, as every set is a subset of itself. False: ∅ ∈ ∅, as ∅ has no elements; and {1} ⊆ {{1}}, as the number 1 is not an element of {{1}}, whose one element is the set {1}.",
    hints: [
      "∈ asks whether it is one of the listed elements; ⊆ asks whether each of its elements is.",
      "What are the elements of ∅, of {∅} and of {{1}}?",
    ],
    check:
      "sum([frozenset() <= frozenset(), frozenset() in frozenset(), frozenset() in frozenset({frozenset()}), frozenset() <= frozenset({frozenset()}), frozenset({frozenset()}) <= frozenset({frozenset()}), frozenset({1}) <= frozenset({frozenset({1})})])",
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
    id: "so-symmetric",
    concept: "dm.set-operations",
    mode: "fluency",
    difficulty: 0,
    seconds: 40,
    slot: "so-count",
    prompt: "$|A| = 10$, $|B| = 7$ and $|A \\cap B| = 3$. How many elements are in exactly one of $A$ and $B$?",
    question: { kind: "number" },
    key: { kind: "number", value: 11 },
    wrong: ["14", "17", "4"],
    explanation:
      "Exactly one is (A − B) ∪ (B − A), two disjoint sets. A − B has 10 − 3 = 7 elements and B − A has 7 − 3 = 4, so 7 + 4 = 11.",
    hints: ["Split it into the part of A outside B and the part of B outside A.", "How big is each part?"],
    check: "len(set(range(10)) ^ set(range(7, 14)))",
  }),
  written({
    id: "so-laws",
    concept: "dm.set-operations",
    mode: "reasoning",
    difficulty: 1,
    seconds: 150,
    slot: "so-ops",
    prompt:
      "How many of these hold for all sets $A$, $B$ and $C$? (1) $A - (B \\cup C) = (A - B) - C$. (2) $A \\cup (B \\cap C) = (A \\cup B) \\cap (A \\cup C)$. (3) $A - (B - C) = (A - B) - C$. (4) $(A \\cup B) - C = (A - C) \\cup (B - C)$.",
    question: { kind: "number" },
    key: { kind: "number", value: 3 },
    explanation:
      "Read each element by element. (1) holds: in A and in neither B nor C, either way. (2) holds: it is the law P ∨ (Q ∧ R) ≡ (P ∨ Q) ∧ (P ∨ R). (4) holds: in A or B, and not in C. (3) fails: an element in all three sets is in A − (B − C), as it is not in B − C, but not in (A − B) − C, as it is in B.",
    hints: [
      "Turn each side into a statement about one element x, with and, or and not.",
      "For a law that fails, try an element that is in all three sets.",
    ],
    check:
      "sum(all(f(a, b, c) for a in (0, 1) for b in (0, 1) for c in (0, 1)) for f in [lambda a, b, c: (a and not (b or c)) == ((a and not b) and not c), lambda a, b, c: bool(a or (b and c)) == bool((a or b) and (a or c)), lambda a, b, c: bool(a and not (b and not c)) == bool((a and not b) and not c), lambda a, b, c: bool((a or b) and not c) == bool((a and not c) or (b and not c))])",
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

  // Products and power sets.
  written({
    id: "so-product",
    concept: "dm.products-power-sets",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 30,
    slot: "pp-product",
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
    id: "ds-power-count",
    concept: "dm.products-power-sets",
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
    concept: "dm.products-power-sets",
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
    id: "pp-power-of-power",
    concept: "dm.products-power-sets",
    mode: "fluency",
    difficulty: 0.5,
    seconds: 45,
    slot: "ds-power",
    prompt: "How many elements does $\\mathcal{P}(\\mathcal{P}(\\{1, 2\\}))$ have?",
    question: { kind: "number" },
    key: { kind: "number", value: 16 },
    wrong: ["4", "8", "12"],
    explanation:
      "{1, 2} has 2 elements, so its power set has 2² = 4 elements. The power set of that set of 4 has 2⁴ = 16.",
    hints: ["How many elements has 𝒫({1, 2})?", "Apply the count of subsets again, to that."],
    check: `(lambda P: len(P(P([1, 2]))))(lambda s: [frozenset(c) for k in range(len(s) + 1) for c in ${COMBS}(list(s), k)])`,
  }),
  written({
    id: "ds-in-not",
    concept: "dm.products-power-sets",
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
    id: "pp-product-intersection",
    concept: "dm.products-power-sets",
    mode: "reasoning",
    difficulty: 1,
    seconds: 90,
    slot: "pp-product",
    prompt:
      "$A = \\{1, 2, 3\\}$ and $B = \\{2, 3, 4\\}$. How many elements does $(A \\times B) \\cap (B \\times A)$ have?",
    question: { kind: "number" },
    key: { kind: "number", value: 4 },
    explanation:
      "(x, y) is in both when x ∈ A and y ∈ B, and also x ∈ B and y ∈ A: so x and y are both in A ∩ B = {2, 3}. The intersection is (A ∩ B) × (A ∩ B), with 2 × 2 = 4 pairs.",
    hints: [
      "What must be true of x, and of y, for (x, y) to be in both products?",
      "Which elements are in both A and B?",
    ],
    check: `len(set(${PRODUCT}([1, 2, 3], [2, 3, 4])) & set(${PRODUCT}([2, 3, 4], [1, 2, 3])))`,
  }),
  written({
    id: "pp-prove-power",
    concept: "dm.products-power-sets",
    mode: "reasoning",
    difficulty: 1,
    slot: "ds-prove",
    ...proof(
      "Prove that for any sets $A$ and $B$, $\\; \\mathcal{P}(A \\cap B) = \\mathcal{P}(A) \\cap \\mathcal{P}(B)$.",
      {
        rubric: [
          {
            criterion: "strategy",
            guide:
              "Proves the equality by double inclusion: takes an arbitrary element X of each side, a set, and shows it is in the other side.",
            concepts: ["dm.sets", "dm.products-power-sets"],
          },
          {
            criterion: "definitions",
            guide:
              "Uses X ∈ 𝒫(S) exactly as X ⊆ S, and ⊆ as every element of X being in S; reasons about the elements of X, not about X as if it were an element of A.",
            concepts: ["dm.products-power-sets", "dm.set-operations"],
          },
          {
            criterion: "justified",
            guide:
              "Gives the reason for each step: X ⊆ A ∩ B gives X ⊆ A because A ∩ B ⊆ A; X ⊆ A and X ⊆ B give, for each x ∈ X, x ∈ A and x ∈ B, so x ∈ A ∩ B.",
            concepts: ["dm.sets"],
          },
          {
            criterion: "conclusion",
            guide: "Concludes that each side is a subset of the other, so the two power sets are equal.",
          },
        ],
        solution: [
          "Let $X \\in \\mathcal{P}(A \\cap B)$, so $X \\subseteq A \\cap B$. Every element of $X$ is in $A \\cap B$, so in $A$; hence $X \\subseteq A$, that is $X \\in \\mathcal{P}(A)$. In the same way every element of $X$ is in $B$, so $X \\in \\mathcal{P}(B)$. So $X \\in \\mathcal{P}(A) \\cap \\mathcal{P}(B)$.",
          "Conversely let $X \\in \\mathcal{P}(A) \\cap \\mathcal{P}(B)$, so $X \\subseteq A$ and $X \\subseteq B$. Take any $x \\in X$. Then $x \\in A$ and $x \\in B$, so $x \\in A \\cap B$. Hence $X \\subseteq A \\cap B$, that is $X \\in \\mathcal{P}(A \\cap B)$.",
          "Each side is a subset of the other, so $\\mathcal{P}(A \\cap B) = \\mathcal{P}(A) \\cap \\mathcal{P}(B)$.",
        ].join("\n"),
        anchors: [
          {
            label: "complete",
            answer: [
              "Take X in P(A ∩ B), so X ⊆ A ∩ B. Each x in X is in A ∩ B, so in A and in B. So X ⊆ A and X ⊆ B, which says X ∈ P(A) and X ∈ P(B), so X ∈ P(A) ∩ P(B).",
              "Now take X in P(A) ∩ P(B), so X ⊆ A and X ⊆ B. For any x in X, x ∈ A and x ∈ B, so x ∈ A ∩ B. So X ⊆ A ∩ B, and X ∈ P(A ∩ B).",
              "Each side is contained in the other, so they are equal.",
            ].join("\n"),
            scores: { strategy: 2, definitions: 2, justified: 2, conclusion: 2 },
            failsAt: null,
          },
          {
            label: "elements of A taken for subsets",
            answer: [
              "Let X ∈ P(A ∩ B). Then X ∈ A ∩ B, so X ∈ A and X ∈ B.",
              "So X ∈ P(A) and X ∈ P(B), and X ∈ P(A) ∩ P(B).",
              "The other way round is the same steps backwards, so the sets are equal.",
            ].join("\n"),
            scores: { strategy: 1, definitions: 0, justified: 1, conclusion: 1 },
            failsAt: 1,
            failure: "equivocation",
          },
          {
            label: "one inclusion only",
            answer: [
              "Let X ⊆ A ∩ B. Every element of X is in A ∩ B, hence in A, so X ⊆ A, that is X ∈ P(A).",
              "Likewise X ⊆ B, so X ∈ P(B). So X ∈ P(A) ∩ P(B).",
              "Therefore P(A ∩ B) = P(A) ∩ P(B).",
            ].join("\n"),
            scores: { strategy: 1, definitions: 2, justified: 2, conclusion: 0 },
            failsAt: 3,
            failure: "missing-case",
          },
          {
            label: "brief but sound",
            answer: [
              "X ∈ P(A ∩ B) means X ⊆ A ∩ B, which means every x ∈ X is in A and in B.",
              "That holds exactly when X ⊆ A and X ⊆ B, that is, when X ∈ P(A) ∩ P(B).",
              "Each step goes both ways, so the two sets have the same elements and are equal.",
            ].join("\n"),
            scores: { strategy: 2, definitions: 2, justified: 1, conclusion: 2 },
            failsAt: null,
          },
        ],
        hints: [
          "The elements of a power set are sets: X ∈ 𝒫(S) means X ⊆ S.",
          "Prove each side is a subset of the other, starting from an arbitrary set X.",
        ],
      },
    ),
  }),
];
