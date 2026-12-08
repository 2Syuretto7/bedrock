import "server-only";
import { proof } from "@/content/make";
import { written } from "@/engine/learn/items";

const PRODUCT = "__import__('itertools').product";
const PERMS = "__import__('itertools').permutations";

/** Every relation on {0, ..., n-1}, as Python's sets of pairs, for the checks. */
const RELATIONS = (n: number) =>
  `[{p for p, keep in zip(${PRODUCT}(range(${n}), repeat=2), bits) if keep} for bits in ${PRODUCT}([0, 1], repeat=${n * n})]`;

/** The questions written for Functions and relations, each served as written. */
export const questions = [
  // Functions.
  written({
    id: "fn-count-all",
    concept: "dm.functions",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 35,
    slot: "fn-count",
    prompt: "How many functions are there from a set of 3 elements to a set of 4 elements?",
    question: { kind: "number" },
    key: { kind: "number", value: 64 },
    wrong: ["81", "12", "24"],
    explanation:
      "Each of the 3 elements has 4 possible images, chosen independently, so there are 4 × 4 × 4 = 4³ = 64.",
    hints: ["How many choices of image does each element have?", "Which number is raised to which power?"],
    check: `len(list(${PRODUCT}(range(4), repeat=3)))`,
  }),
  written({
    id: "fn-count-injective",
    concept: "dm.functions",
    mode: "fluency",
    difficulty: 0,
    seconds: 40,
    slot: "fn-count",
    prompt: "How many injective functions are there from a set of 3 elements to a set of 5 elements?",
    question: { kind: "number" },
    key: { kind: "number", value: 60 },
    wrong: ["125", "10", "243"],
    explanation:
      "The images must all differ: 5 choices for the first element, 4 for the second, 3 for the third, so 5 × 4 × 3 = 60.",
    hints: ["Choose the images in turn.", "Each image must differ from the ones before."],
    check: `len(list(${PERMS}(range(5), 3)))`,
  }),
  written({
    id: "fn-image",
    concept: "dm.functions",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 35,
    slot: "fn-kinds",
    prompt:
      "$f : \\{-2, -1, 0, 1, 2\\} \\to \\mathbb{Z}$ is given by $f(x) = x^2$. How many elements does its image have?",
    question: { kind: "number" },
    key: { kind: "number", value: 3 },
    wrong: ["5", "4", "2"],
    explanation: "The outputs are 4, 1, 0, 1 and 4, so the image is {0, 1, 4}: three elements. f is not injective.",
    hints: ["Work out the five outputs.", "The image is a set."],
    check: "len({x * x for x in range(-2, 3)})",
  }),
  written({
    id: "fn-months",
    concept: "dm.functions",
    mode: "fluency",
    difficulty: -1,
    seconds: 30,
    slot: "fn-count",
    prompt: "What is the smallest number of people that makes it certain two of them were born in the same month?",
    question: { kind: "number" },
    key: { kind: "number", value: 13 },
    wrong: ["12", "24", "366"],
    explanation:
      "12 people could all have different months. With 13, sending each person to their month is a function from 13 to 12, which cannot be injective.",
    hints: ["How many people could all have different months?", "One more than that forces a repeat."],
    check: "12 + 1",
  }),
  written({
    id: "fn-compose",
    concept: "dm.functions",
    mode: "fluency",
    difficulty: 0,
    seconds: 40,
    slot: "fn-count",
    prompt: "$f(x) = 2x + 1$ and $g(x) = x^2$ on $\\mathbb{Z}$. What is $(g \\circ f)(3)$?",
    question: { kind: "number" },
    key: { kind: "number", value: 49 },
    wrong: ["19", "36", "13"],
    explanation: "g ∘ f means f first, then g: f(3) = 7, and g(7) = 49. Doing g first would give 2 × 9 + 1 = 19.",
    hints: ["Which function acts first in g ∘ f?"],
    check: "(lambda f, g: g(f(3)))(lambda x: 2 * x + 1, lambda x: x * x)",
  }),
  written({
    id: "fn-socks",
    concept: "dm.functions",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 75,
    slot: "fn-count",
    prompt:
      "A drawer holds plenty of socks in 5 colours. How many must be taken out, without looking, to be certain of 3 socks of one colour?",
    question: { kind: "number" },
    key: { kind: "number", value: 11 },
    explanation:
      "10 socks could be 2 of each colour, with no 3 alike. With 11 socks in 5 colours, some colour has at least ⌈11/5⌉ = 3.",
    hints: ["What is the most you could take with no colour three times?", "Then one more."],
    check: "max(n for n in range(30) if -(-n // 5) < 3) + 1",
  }),
  written({
    id: "fn-onto-two",
    concept: "dm.functions",
    mode: "reasoning",
    difficulty: 1,
    seconds: 90,
    slot: "fn-count",
    prompt: "How many surjective functions are there from $\\{1, 2, 3, 4\\}$ to $\\{a, b\\}$?",
    question: { kind: "number" },
    key: { kind: "number", value: 14 },
    explanation:
      "There are 2⁴ = 16 functions in all. The only ones that are not surjective send everything to a, or everything to b. So 16 − 2 = 14.",
    hints: ["Count all the functions first.", "Which of them miss a letter?"],
    check: `sum(1 for f in ${PRODUCT}('ab', repeat=4) if set(f) == {'a', 'b'})`,
  }),
  written({
    id: "fn-prove-onto",
    concept: "dm.functions",
    mode: "reasoning",
    difficulty: 1,
    slot: "fn-prove",
    ...proof(
      "Prove that if $f : A \\to B$ and $g : B \\to C$ are both surjective, then $g \\circ f : A \\to C$ is surjective.",
      {
        rubric: [
          {
            criterion: "strategy",
            guide: "Starts from an arbitrary element c of C and sets out to find an element a of A with g(f(a)) = c.",
            concepts: ["dm.functions", "logic.quantifiers"],
          },
          {
            criterion: "justified",
            guide:
              "Uses g surjective to get b ∈ B with g(b) = c, then f surjective to get a ∈ A with f(a) = b, in that order, naming the reason for each.",
            concepts: ["dm.functions"],
          },
          {
            criterion: "definitions",
            guide: "Uses surjective as every element of the codomain being reached, and (g ∘ f)(a) as g(f(a)).",
            concepts: ["dm.functions"],
          },
          {
            criterion: "conclusion",
            guide: "Concludes that (g ∘ f)(a) = c, and so, c being arbitrary, that g ∘ f is surjective.",
          },
        ],
        solution: [
          "Let $c$ be any element of $C$.",
          "Since $g$ is surjective, there is some $b \\in B$ with $g(b) = c$.",
          "Since $f$ is surjective, there is some $a \\in A$ with $f(a) = b$.",
          "Then $(g \\circ f)(a) = g(f(a)) = g(b) = c$. As $c$ was arbitrary, every element of $C$ is reached, so $g \\circ f$ is surjective.",
        ].join("\n"),
        anchors: [
          {
            label: "complete",
            answer: [
              "Take any c ∈ C.",
              "g is onto, so g(b) = c for some b ∈ B.",
              "f is onto, so f(a) = b for some a ∈ A.",
              "So g(f(a)) = g(b) = c. Every c is reached, so g ∘ f is onto.",
            ].join("\n"),
            scores: { strategy: 2, justified: 2, definitions: 2, conclusion: 2 },
            failsAt: null,
          },
          {
            label: "starts from the wrong end",
            answer: [
              "Take any a ∈ A.",
              "Then f(a) is in B, and g(f(a)) is in C.",
              "So g ∘ f sends every element of A into C, and it is surjective.",
            ].join("\n"),
            scores: { strategy: 0, justified: 1, definitions: 0, conclusion: 0 },
            failsAt: 3,
            failure: "non-sequitur",
          },
          {
            label: "uses the surjections in the wrong order",
            answer: [
              "Let c ∈ C.",
              "f is surjective, so there is a ∈ A with f(a) = c.",
              "Then g(f(a)) = g(c) = c, so c is reached.",
            ].join("\n"),
            scores: { strategy: 2, justified: 0, definitions: 1, conclusion: 0 },
            failsAt: 2,
            failure: "unjustified-step",
          },
          {
            label: "an example only",
            answer: [
              "Let f(x) = x + 1 and g(x) = 2x on the real numbers. Both are surjective.",
              "g(f(x)) = 2x + 2, which takes every real value.",
              "So the composite of surjections is surjective.",
            ].join("\n"),
            scores: { strategy: 0, justified: 1, definitions: 1, conclusion: 0 },
            failsAt: 3,
            failure: "quantifier-slip",
          },
        ],
        hints: [
          "To prove a function surjective, start from an arbitrary element of its codomain.",
          "Which of f and g can you use first, starting from an element of C?",
        ],
      },
    ),
  }),

  // Relations.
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
    id: "rl-mod-classes",
    concept: "dm.relations",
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
    concept: "dm.relations",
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
    id: "rl-equivalence-pairs",
    concept: "dm.relations",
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
    id: "rl-prove-even",
    concept: "dm.relations",
    mode: "reasoning",
    difficulty: 1,
    slot: "fn-prove",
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
];
