import "server-only";
import { proof } from "@/content/make";
import { written } from "@/engine/learn/items";

const PRODUCT = "__import__('itertools').product";
const PERMS = "__import__('itertools').permutations";

/** The questions written for Functions between sets, each served as written. */
export const questions = [
  // Functions.
  written({
    id: "fn-count-all",
    concept: "dm.functions",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 35,
    slot: "fn-define",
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
    id: "fn-image",
    concept: "dm.functions",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 35,
    slot: "fn-define",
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
    id: "fn-not-function",
    concept: "dm.functions",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "fn-define",
    prompt:
      "How many of these sets of pairs are functions from $\\{1, 2, 3\\}$ to $\\{a, b\\}$? $\\{(1, a), (2, a), (3, b)\\}$, $\\{(1, a), (2, b)\\}$, $\\{(1, a), (1, b), (2, a), (3, a)\\}$, $\\{(1, b), (2, b), (3, b)\\}$.",
    question: { kind: "number" },
    key: { kind: "number", value: 2 },
    wrong: ["3", "4", "1"],
    explanation:
      "A function has exactly one pair for each element of the domain. The first and the last do. The second leaves 3 out, and the third gives 1 two outputs.",
    hints: ["Each of 1, 2 and 3 needs exactly one pair.", "Look for an element left out, and one with two outputs."],
    check:
      "sum(1 for R in [[(1, 'a'), (2, 'a'), (3, 'b')], [(1, 'a'), (2, 'b')], [(1, 'a'), (1, 'b'), (2, 'a'), (3, 'a')], [(1, 'b'), (2, 'b'), (3, 'b')]] if sorted(x for x, _ in R) == [1, 2, 3])",
  }),
  written({
    id: "fn-count-condition",
    concept: "dm.functions",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 90,
    slot: "fn-define",
    prompt: "How many functions $f : \\{1, 2, 3\\} \\to \\{1, 2, 3, 4\\}$ have $f(1) < f(2)$?",
    question: { kind: "number" },
    key: { kind: "number", value: 24 },
    explanation:
      "Choose the two values f(1) < f(2): a pair of different values from 4, taken in increasing order, C(4, 2) = 6 ways. Then f(3) is any of 4. So 6 × 4 = 24.",
    hints: ["Which values can f(1) and f(2) take together?", "f(3) is free: how many choices has it?"],
    check: `sum(1 for f in ${PRODUCT}(range(1, 5), repeat=3) if f[0] < f[1])`,
  }),
  written({
    id: "fn-compose",
    concept: "dm.functions",
    mode: "fluency",
    difficulty: 0,
    seconds: 40,
    slot: "fn-compose",
    prompt: "$f(x) = 2x + 1$ and $g(x) = x^2$ on $\\mathbb{Z}$. What is $(g \\circ f)(3)$?",
    question: { kind: "number" },
    key: { kind: "number", value: 49 },
    wrong: ["19", "36", "13"],
    explanation: "g ∘ f means f first, then g: f(3) = 7, and g(7) = 49. Doing g first would give 2 × 9 + 1 = 19.",
    hints: ["Which function acts first in g ∘ f?"],
    check: "(lambda f, g: g(f(3)))(lambda x: 2 * x + 1, lambda x: x * x)",
  }),
  written({
    id: "fn-compose-three",
    concept: "dm.functions",
    mode: "fluency",
    difficulty: 0,
    seconds: 40,
    slot: "fn-compose",
    prompt: "$f(x) = x^2$ and $g(x) = x - 3$ on $\\mathbb{Z}$. What is $(f \\circ g \\circ f)(3)$?",
    question: { kind: "number" },
    key: { kind: "number", value: 36 },
    wrong: ["78", "0", "9"],
    explanation: "Work from the right: f(3) = 9, then g(9) = 6, then f(6) = 36.",
    hints: ["Which function acts first?", "Work from the right-hand end."],
    check: "(lambda f, g: f(g(f(3))))(lambda x: x * x, lambda x: x - 3)",
  }),
  written({
    id: "fn-compose-image",
    concept: "dm.functions",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 75,
    slot: "fn-compose",
    prompt:
      "$f : \\{-3, -2, \\dots, 3\\} \\to \\mathbb{Z}$ is $f(x) = x^2$, and $g : \\mathbb{Z} \\to \\{0, 1, 2, 3, 4\\}$ is $g(y) = y \\bmod 5$. How many elements has the image of $g \\circ f$?",
    question: { kind: "number" },
    key: { kind: "number", value: 3 },
    explanation:
      "The image of f is {0, 1, 4, 9}. g sends these to 0, 1, 4 and 4, so the image of g ∘ f is {0, 1, 4}: three elements.",
    hints: ["Find the image of f first.", "Then apply g to each element of it."],
    check: "len({(x * x) % 5 for x in range(-3, 4)})",
  }),
  written({
    id: "fn-compose-equal",
    concept: "dm.functions",
    mode: "reasoning",
    difficulty: 1,
    seconds: 100,
    slot: "fn-compose",
    prompt:
      "On $\\{0, 1, \\dots, 5\\}$, $f(x) = x^2 \\bmod 6$ and $g(x) = (x + 1) \\bmod 6$. For how many $x$ is $(f \\circ g)(x) = (g \\circ f)(x)$?",
    question: { kind: "number" },
    key: { kind: "number", value: 2 },
    explanation:
      "(f ∘ g)(x) = (x + 1)² = x² + 2x + 1 and (g ∘ f)(x) = x² + 1, modulo 6. They agree when 2x ≡ 0 (mod 6), that is x = 0 or x = 3.",
    hints: ["Write each composite as one formula modulo 6.", "When do the two formulas agree?"],
    check: "sum(1 for x in range(6) if ((x + 1) % 6) ** 2 % 6 == (x * x % 6 + 1) % 6)",
  }),
  written({
    id: "fn-prove-image-union",
    concept: "dm.functions",
    mode: "reasoning",
    difficulty: 1,
    slot: "fn-prove",
    ...proof(
      "Let $f : A \\to B$, and let $S$ and $T$ be subsets of $A$. Prove that $f(S \\cup T) = f(S) \\cup f(T)$.",
      {
        rubric: [
          {
            criterion: "strategy",
            guide:
              "Proves the equality by double inclusion: an arbitrary element of f(S ∪ T) is in f(S) ∪ f(T), and an arbitrary element of f(S) ∪ f(T) is in f(S ∪ T).",
            concepts: ["dm.sets", "dm.functions"],
          },
          {
            criterion: "definitions",
            guide:
              "Uses the image exactly: y ∈ f(X) means y = f(x) for some x ∈ X. Names that x rather than applying f⁻¹, which need not exist.",
            concepts: ["dm.functions"],
          },
          {
            criterion: "cases",
            guide: "Covers both x ∈ S and x ∈ T in the first inclusion, and both y ∈ f(S) and y ∈ f(T) in the second.",
            concepts: ["dm.set-operations"],
          },
          {
            criterion: "conclusion",
            guide: "Concludes from the two inclusions that the sets are equal.",
          },
        ],
        solution: [
          "Let $y \\in f(S \\cup T)$. Then $y = f(x)$ for some $x \\in S \\cup T$. If $x \\in S$, then $y \\in f(S)$; if $x \\in T$, then $y \\in f(T)$. Either way $y \\in f(S) \\cup f(T)$.",
          "Conversely let $y \\in f(S) \\cup f(T)$. If $y \\in f(S)$, then $y = f(x)$ for some $x \\in S \\subseteq S \\cup T$, so $y \\in f(S \\cup T)$. If $y \\in f(T)$, the same holds with $T$ in place of $S$.",
          "Each side is a subset of the other, so $f(S \\cup T) = f(S) \\cup f(T)$.",
        ].join("\n"),
        anchors: [
          {
            label: "complete",
            answer: [
              "Take y ∈ f(S ∪ T). Then y = f(x) for some x in S ∪ T. If x ∈ S then y ∈ f(S), and if x ∈ T then y ∈ f(T). So y ∈ f(S) ∪ f(T).",
              "Take y ∈ f(S) ∪ f(T). If y ∈ f(S), y = f(x) with x ∈ S, and x ∈ S ∪ T, so y ∈ f(S ∪ T). If y ∈ f(T), likewise with x ∈ T.",
              "So each side is contained in the other, and they are equal.",
            ].join("\n"),
            scores: { strategy: 2, definitions: 2, cases: 2, conclusion: 2 },
            failsAt: null,
          },
          {
            label: "uses an inverse that need not exist",
            answer: [
              "Let y ∈ f(S ∪ T). Then f⁻¹(y) ∈ S ∪ T, so f⁻¹(y) ∈ S or f⁻¹(y) ∈ T.",
              "So y ∈ f(S) or y ∈ f(T), that is y ∈ f(S) ∪ f(T).",
              "The other inclusion is the same argument backwards, so the sets are equal.",
            ].join("\n"),
            scores: { strategy: 1, definitions: 0, cases: 1, conclusion: 1 },
            failsAt: 1,
            failure: "unjustified-step",
          },
          {
            label: "one inclusion only",
            answer: [
              "Let y ∈ f(S) ∪ f(T). If y ∈ f(S), then y = f(x) with x ∈ S, so x ∈ S ∪ T and y ∈ f(S ∪ T).",
              "If y ∈ f(T), then y = f(x) with x ∈ T ⊆ S ∪ T, so again y ∈ f(S ∪ T).",
              "Hence f(S ∪ T) = f(S) ∪ f(T).",
            ].join("\n"),
            scores: { strategy: 1, definitions: 2, cases: 1, conclusion: 0 },
            failsAt: 3,
            failure: "missing-case",
          },
          {
            label: "as a chain of equivalences",
            answer: [
              "y ∈ f(S ∪ T) iff y = f(x) for some x with x ∈ S or x ∈ T,",
              "iff y = f(x) for some x ∈ S, or y = f(x) for some x ∈ T, as an or inside 'for some' splits into two,",
              "iff y ∈ f(S) or y ∈ f(T), iff y ∈ f(S) ∪ f(T). Each step goes both ways, so the sets are equal.",
            ].join("\n"),
            scores: { strategy: 2, definitions: 2, cases: 2, conclusion: 2 },
            failsAt: null,
          },
        ],
        hints: [
          "y ∈ f(X) means y = f(x) for some x in X: name that x.",
          "Show each side is a subset of the other, with a case for S and a case for T.",
        ],
      },
    ),
  }),

  // Injective, surjective and bijective.
  written({
    id: "fn-count-injective",
    concept: "dm.injective-surjective",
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
    id: "fn-bijections-count",
    concept: "dm.injective-surjective",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 35,
    slot: "fn-count",
    prompt: "How many bijections are there from $\\{1, 2, 3, 4, 5\\}$ to $\\{a, b, c, d, e\\}$?",
    question: { kind: "number" },
    key: { kind: "number", value: 120 },
    wrong: ["25", "3125", "5"],
    explanation:
      "A bijection sends the five elements to five different images, so 1 has 5 choices, 2 has 4, and so on: 5! = 120.",
    hints: ["Choose the images in turn.", "Each must differ from those already used."],
    check: `len(list(${PERMS}('abcde')))`,
  }),
  written({
    id: "fn-which-z",
    concept: "dm.injective-surjective",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "fn-kinds",
    prompt:
      "On $\\mathbb{Z} \\to \\mathbb{Z}$, how many of $f(n) = n + 5$, $g(n) = 3n$, $h(n) = n^2$ and $k(n) = -n$ are bijections?",
    question: { kind: "number" },
    key: { kind: "number", value: 2 },
    wrong: ["3", "1", "4"],
    explanation:
      "n + 5 and −n are bijections, undone by n − 5 and −n. 3n is injective but misses 1, and n² misses −1 and sends 1 and −1 to the same place.",
    hints: [
      "For each, can you undo it on the integers?",
      "Look for an integer nothing reaches, or two inputs with one output.",
    ],
    check:
      "sum(1 for f in [lambda n: n + 5, lambda n: 3 * n, lambda n: n * n, lambda n: -n] if len({f(n) for n in range(-50, 51)}) == 101 and set(range(-20, 21)) <= {f(n) for n in range(-100, 101)})",
  }),
  written({
    id: "fn-inverse-value",
    concept: "dm.injective-surjective",
    mode: "reasoning",
    difficulty: 0,
    seconds: 60,
    slot: "fn-kinds",
    prompt: "$f : \\mathbb{R} \\to \\mathbb{R}$, $f(x) = x^3 + 2$, is a bijection. What is $f^{-1}(29)$?",
    question: { kind: "number" },
    key: { kind: "number", value: 3 },
    explanation: "f⁻¹(29) is the x with x³ + 2 = 29, so x³ = 27 and x = 3.",
    hints: ["f⁻¹(29) is the input that f sends to 29.", "Solve x³ + 2 = 29."],
    check: "next(x for x in range(-10, 11) if x ** 3 + 2 == 29)",
  }),
  written({
    id: "fn-left-inverses",
    concept: "dm.injective-surjective",
    mode: "reasoning",
    difficulty: 1,
    seconds: 100,
    slot: "fn-kinds",
    prompt:
      "$f : \\{1, 2, 3\\} \\to \\{1, 2, 3, 4\\}$ is $f(x) = x$. How many functions $g : \\{1, 2, 3, 4\\} \\to \\{1, 2, 3\\}$ have $g \\circ f = \\mathrm{id}$?",
    question: { kind: "number" },
    key: { kind: "number", value: 3 },
    explanation:
      "g ∘ f = id needs g(1) = 1, g(2) = 2 and g(3) = 3. g(4) is not reached by f, so it can be any of 1, 2 or 3: three such g. An injective function that is not surjective can be undone from one side in more than one way, but not from both sides.",
    hints: ["What must g do to f(1), f(2) and f(3)?", "Which input of g does the condition leave free?"],
    check: `sum(1 for g in ${PRODUCT}(range(1, 4), repeat=4) if g[0] == 1 and g[1] == 2 and g[2] == 3)`,
  }),
  written({
    id: "fn-onto-two",
    concept: "dm.injective-surjective",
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
    id: "fn-onto-three",
    concept: "dm.injective-surjective",
    mode: "reasoning",
    difficulty: 1,
    seconds: 120,
    slot: "fn-count",
    prompt: "How many surjective functions are there from $\\{1, 2, 3, 4\\}$ onto $\\{a, b, c\\}$?",
    question: { kind: "number" },
    key: { kind: "number", value: 36 },
    explanation:
      "Of the 3⁴ = 81 functions, those missing a given letter number 2⁴ = 16, and those missing two given letters number 1. By inclusion–exclusion, 81 − 3 × 16 + 3 × 1 = 36 hit every letter.",
    hints: [
      "Count all the functions, then take away those that miss a letter.",
      "Those missing two letters were taken away twice.",
    ],
    check: `sum(1 for f in ${PRODUCT}('abc', repeat=4) if len(set(f)) == 3)`,
  }),
  written({
    id: "fn-prove-onto",
    concept: "dm.injective-surjective",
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

  // The pigeonhole principle.
  written({
    id: "fn-months",
    concept: "dm.pigeonhole",
    mode: "fluency",
    difficulty: -1,
    seconds: 30,
    slot: "ph-boxes",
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
    id: "ph-remainders",
    concept: "dm.pigeonhole",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 35,
    slot: "ph-boxes",
    prompt: "Among any 12 integers, at least how many must leave the same remainder on division by 5?",
    question: { kind: "number" },
    key: { kind: "number", value: 3 },
    wrong: ["2", "4", "7"],
    explanation: "12 integers in 5 boxes, one for each remainder, put at least ⌈12/5⌉ = 3 in some box.",
    hints: ["What are the boxes, and how many are there?", "Divide and round up."],
    check: "-(-12 // 5)",
  }),
  written({
    id: "ph-pairs-sum",
    concept: "dm.pigeonhole",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "ph-boxes",
    prompt:
      "How many numbers must be chosen from $\\{1, 2, \\dots, 20\\}$ to be certain that two of them add up to 21?",
    question: { kind: "number" },
    key: { kind: "number", value: 11 },
    wrong: ["10", "12", "21"],
    explanation:
      "The pairs {1, 20}, {2, 19}, …, {10, 11} are 10 boxes. 11 numbers put two in one box, and they add to 21. 10 numbers are not enough: 1 to 10 has no such pair.",
    hints: ["Which pairs add to 21?", "How many such pairs are there?"],
    check:
      "min(k for k in range(1, 21) if all(any(a + b == 21 for a in s for b in s if a < b) for s in __import__('itertools').combinations(range(1, 21), k)))",
  }),
  written({
    id: "ph-initials",
    concept: "dm.pigeonhole",
    mode: "fluency",
    difficulty: 0,
    seconds: 40,
    slot: "ph-boxes",
    prompt:
      "With 26 letters, how many people must be in a room to be certain that two of them share both their first and their last initials?",
    question: { kind: "number" },
    key: { kind: "number", value: 677 },
    wrong: ["27", "53", "676"],
    explanation: "The boxes are pairs of initials, 26 × 26 = 676 of them. 677 people put two in one box.",
    hints: ["What is a box here?", "How many pairs of initials are there?"],
    check: "26 * 26 + 1",
  }),
  written({
    id: "ph-points-square",
    concept: "dm.pigeonhole",
    mode: "fluency",
    difficulty: 0.5,
    seconds: 45,
    slot: "ph-boxes",
    prompt:
      "Points are placed in a square of side 2. How many points must there be to be certain that two of them are at most $\\sqrt{2}$ apart?",
    question: { kind: "number" },
    key: { kind: "number", value: 5 },
    wrong: ["4", "3", "9"],
    explanation:
      "Cut the square into four unit squares. Five points put two in one of them, at most its diagonal, √2, apart. Four points at the corners are 2 apart, so four are not enough.",
    hints: ["Cut the square into smaller squares.", "How far apart can two points in a unit square be?"],
    check: "4 + 1",
  }),
  written({
    id: "fn-socks",
    concept: "dm.pigeonhole",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 75,
    slot: "ph-boxes",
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
    id: "ph-divides",
    concept: "dm.pigeonhole",
    mode: "reasoning",
    difficulty: 1.5,
    seconds: 150,
    slot: "ph-boxes",
    prompt:
      "What is the smallest $n$ such that every choice of $n$ numbers from $\\{1, 2, \\dots, 20\\}$ includes two of which one divides the other?",
    question: { kind: "number" },
    key: { kind: "number", value: 11 },
    explanation:
      "Write each number as 2ᵏ × m with m odd. There are 10 odd parts, 1, 3, …, 19, and two numbers with the same odd part divide one another. So 11 numbers force such a pair. 11, 12, …, 20 are 10 numbers where no one divides another, so 10 are not enough.",
    hints: ["Every number is a power of 2 times an odd number.", "How many odd numbers are there up to 20?"],
    check: "len({x // (x & -x) for x in range(1, 21)}) + 1",
  }),
  written({
    id: "ph-no-neighbours",
    concept: "dm.pigeonhole",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 90,
    slot: "ph-boxes",
    prompt:
      "What is the largest number of whole numbers that can be chosen from $\\{1, 2, \\dots, 30\\}$ with no two of them consecutive?",
    question: { kind: "number" },
    key: { kind: "number", value: 15 },
    explanation:
      "The pairs {1, 2}, {3, 4}, …, {29, 30} are 15 boxes, and two numbers in one box are consecutive. So at most one from each: 15. The odd numbers show 15 can be reached.",
    hints: ["Pair the numbers so that each pair is consecutive.", "How many can come from each pair?"],
    check: "__import__('functools').reduce(lambda ab, _: (ab[1], max(ab[1], ab[0] + 1)), range(30), (0, 0))[1]",
  }),
  written({
    id: "ph-prove-coprime",
    concept: "dm.pigeonhole",
    mode: "reasoning",
    difficulty: 1,
    slot: "fn-prove",
    ...proof(
      "Let $n \\ge 1$. Prove that any $n + 1$ numbers chosen from $\\{1, 2, \\dots, 2n\\}$ include two that are consecutive, and that those two have no common factor greater than 1.",
      {
        rubric: [
          {
            criterion: "strategy",
            guide:
              "Uses the pigeonhole principle with n boxes, the pairs {1, 2}, {3, 4}, …, {2n − 1, 2n}, which cover every number once.",
            concepts: ["dm.pigeonhole"],
          },
          {
            criterion: "justified",
            guide:
              "Says why: n + 1 numbers in n boxes put two in one box, and two different numbers in the same box are 2k − 1 and 2k, consecutive. For the second part, a common divisor d of m and m + 1 divides their difference 1.",
            concepts: ["dm.pigeonhole", "num.divisibility"],
          },
          {
            criterion: "definitions",
            guide:
              "Takes the boxes as a partition: every number from 1 to 2n is in exactly one pair, and the n + 1 numbers chosen are different.",
            concepts: ["dm.sets"],
          },
          {
            criterion: "conclusion",
            guide: "Concludes both claims for every n ≥ 1 and every choice of n + 1 numbers, not for an example.",
          },
        ],
        solution: [
          "Split $\\{1, 2, \\dots, 2n\\}$ into the $n$ pairs $\\{1, 2\\}, \\{3, 4\\}, \\dots, \\{2n - 1, 2n\\}$. Each number lies in exactly one pair.",
          "Choose $n + 1$ different numbers and send each to its pair. That is $n + 1$ numbers in $n$ boxes, so by the pigeonhole principle two of them are in the same pair. A pair holds just two numbers, $2k - 1$ and $2k$, so those two are consecutive.",
          "If $d$ divides $m$ and $m + 1$, it divides their difference, 1, so $d = 1$. Hence two consecutive numbers have no common factor greater than 1.",
        ].join("\n"),
        anchors: [
          {
            label: "complete",
            answer: [
              "Pair up 1 to 2n as {1, 2}, {3, 4}, …, {2n − 1, 2n}: n pairs, and every number is in exactly one.",
              "n + 1 different numbers go into n pairs, so by pigeonhole two are in the same pair, and the two numbers of a pair are consecutive.",
              "A common factor d of m and m + 1 divides (m + 1) − m = 1, so d = 1.",
            ].join("\n"),
            scores: { strategy: 2, justified: 2, definitions: 2, conclusion: 2 },
            failsAt: null,
          },
          {
            label: "an example only",
            answer: [
              "Take n = 3: from {1, …, 6} choose 4 numbers, say 1, 3, 5, 6.",
              "5 and 6 are consecutive, and gcd(5, 6) = 1.",
              "So the claim holds.",
            ].join("\n"),
            scores: { strategy: 0, justified: 1, definitions: 1, conclusion: 0 },
            failsAt: 3,
            failure: "quantifier-slip",
          },
          {
            label: "wrong boxes",
            answer: [
              "Use the boxes 'odd' and 'even'. n + 1 numbers in 2 boxes put two in one box.",
              "Two numbers in the same box are consecutive, so two of the chosen numbers are consecutive.",
              "Consecutive numbers share no factor, since any common factor divides their difference, 1.",
            ].join("\n"),
            scores: { strategy: 0, justified: 0, definitions: 1, conclusion: 1 },
            failsAt: 2,
            failure: "non-sequitur",
          },
          {
            label: "the second part unjustified",
            answer: [
              "The pairs {2k − 1, 2k} for k = 1, …, n split the set into n boxes, each number in one.",
              "With n + 1 numbers, two land in one pair by the pigeonhole principle, and are consecutive.",
              "Consecutive numbers are always coprime.",
            ].join("\n"),
            scores: { strategy: 2, justified: 1, definitions: 2, conclusion: 2 },
            failsAt: 3,
            failure: "unjustified-step",
          },
        ],
        hints: [
          "Make n boxes so that two numbers in one box must be consecutive.",
          "Any common divisor of m and m + 1 divides their difference.",
        ],
      },
    ),
  }),
];
