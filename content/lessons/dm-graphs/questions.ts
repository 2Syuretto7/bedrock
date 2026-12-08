import "server-only";
import { proof } from "@/content/make";
import { written } from "@/engine/learn/items";

const MATH = "__import__('math')";
const TOOLS = "__import__('itertools')";

/** How many components the vertices fall into, merging the parts each edge touches: Python for a check. */
const components = (vertices: string, edges: string) =>
  `len(__import__('functools').reduce(lambda parts, e: [p for p in parts if not (p & set(e))] + [set(e).union(*[p for p in parts if p & set(e)])], ${edges}, [{v} for v in ${vertices}]))`;

/** The questions written for Graphs and trees, each served as written. */
export const questions = [
  // Graphs.
  written({
    id: "gr-regular",
    concept: "dm.graphs",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 35,
    slot: "gr-degree",
    prompt: "A graph has 9 vertices, each of degree 4. How many edges has it?",
    question: { kind: "number" },
    key: { kind: "number", value: 18 },
    wrong: ["36", "9", "13"],
    explanation: "The degrees add to 9 × 4 = 36, which is twice the number of edges, so there are 18.",
    hints: ["Add up the degrees.", "Each edge adds 2 to that total."],
    check: "9 * 4 // 2",
  }),
  written({
    id: "gr-complete",
    concept: "dm.graphs",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 35,
    slot: "gr-degree",
    prompt: "How many edges has the complete graph $K_{10}$?",
    question: { kind: "number" },
    key: { kind: "number", value: 45 },
    wrong: ["90", "100", "10"],
    explanation: "Every pair of the 10 vertices is joined, and there are C(10, 2) = 10 × 9 / 2 = 45 pairs.",
    hints: ["Each edge is a pair of vertices.", "How many pairs can 10 vertices make?"],
    check: `len(list(${TOOLS}.combinations(range(10), 2)))`,
  }),
  written({
    id: "gr-how-many",
    concept: "dm.graphs",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "gr-degree",
    prompt: "How many different graphs are there on the vertex set $\\{1, 2, 3, 4\\}$?",
    question: { kind: "number" },
    key: { kind: "number", value: 64 },
    wrong: ["16", "6", "24"],
    explanation:
      "There are C(4, 2) = 6 possible edges, and a graph is any set of them: each edge is in or out, so there are 2⁶ = 64 graphs.",
    hints: ["How many possible edges are there?", "A graph chooses, for each, whether to have it."],
    check: `2 ** ${MATH}.comb(4, 2)`,
  }),
  written({
    id: "gr-pieces",
    concept: "dm.graphs",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "gr-paths",
    prompt:
      "A graph has vertices 1 to 8 and edges $12$, $23$, $45$, $67$, $78$ and $86$. How many connected components has it?",
    question: { kind: "number" },
    key: { kind: "number", value: 3 },
    wrong: ["2", "6", "4"],
    explanation:
      "The edges join {1, 2, 3}, {4, 5} and {6, 7, 8}, the last a cycle, and nothing joins one piece to another: 3.",
    hints: ["Start at 1 and see which vertices you can reach.", "Then start again from a vertex not yet reached."],
    check: components("range(1, 9)", "[(1, 2), (2, 3), (4, 5), (6, 7), (7, 8), (8, 6)]"),
  }),
  written({
    id: "gr-ring",
    concept: "dm.graphs",
    mode: "fluency",
    difficulty: 0.5,
    seconds: 50,
    slot: "gr-paths",
    prompt:
      "A graph has vertices 0 to 11, and each $i$ is joined to $i + 8$ and $i - 8$, modulo 12. How many connected components has it?",
    question: { kind: "number" },
    key: { kind: "number", value: 4 },
    wrong: ["1", "3", "8"],
    explanation:
      "From 0 the paths reach 8 and 4 only: the multiples of gcd(12, 8) = 4. Each class modulo 4 is a component, so there are 4.",
    hints: ["Which vertices can you reach from 0?", "Bézout: steps of 8 modulo 12 reach the multiples of gcd(12, 8)."],
    check: components("range(12)", "[(i, (i + 8) % 12) for i in range(12)]"),
  }),
  written({
    id: "gr-at-least",
    concept: "dm.graphs",
    mode: "reasoning",
    difficulty: 1,
    seconds: 120,
    slot: "gr-degree",
    prompt:
      "A graph has 6 vertices and 12 edges. At least how many of its vertices must have degree 4 or more, however the edges are placed?",
    question: { kind: "number" },
    key: { kind: "number", value: 3 },
    explanation:
      "The degrees add to 24, and no degree is over 5. If only k vertices had degree 4 or more, the total would be at most 5k + 3(6 − k) = 18 + 2k, which reaches 24 only when k ≥ 3. And 3 is possible: join three vertices to each other and to each of the other three, giving degrees 5, 5, 5, 3, 3, 3.",
    hints: [
      "What do the degrees add to?",
      "Suppose only k vertices have degree 4 or more: how large can the total be?",
    ],
    check: `min(sum(1 for v in range(6) if sum(1 for e in g if v in e) >= 4) for g in ${TOOLS}.combinations(list(${TOOLS}.combinations(range(6), 2)), 12))`,
  }),
  written({
    id: "gr-two-steps",
    concept: "dm.graphs",
    mode: "reasoning",
    difficulty: 1,
    seconds: 90,
    slot: "gr-paths",
    prompt:
      "A graph has vertices 0 to 99, and each $i$ is joined to $i \\pm 15$ and to $i \\pm 35$, modulo 100. How many connected components has it?",
    question: { kind: "number" },
    key: { kind: "number", value: 5 },
    explanation:
      "From 0, paths reach every combination 15x + 35y reduced modulo 100. Those are the multiples of gcd(15, 35, 100) = 5, so each class modulo 5 is a component: 5 of them.",
    hints: ["Which numbers can steps of 15 and 35 add up to?", "Bézout, with all three numbers."],
    check: components(
      "range(100)",
      "[(i, (i + 15) % 100) for i in range(100)] + [(i, (i + 35) % 100) for i in range(100)]",
    ),
  }),
  written({
    id: "gr-prove-odd",
    concept: "dm.graphs",
    mode: "reasoning",
    difficulty: 1,
    slot: "gr-prove",
    ...proof("Prove that in every graph, the number of vertices of odd degree is even.", {
      rubric: [
        {
          criterion: "strategy",
          guide: "Uses the handshake lemma: the degrees add to 2|E|, an even number.",
          concepts: ["dm.graphs"],
        },
        {
          criterion: "justified",
          guide:
            "Splits the sum into the even degrees and the odd degrees, and shows the odd degrees add to an even number, as the total and the even part are both even.",
          concepts: ["dm.graphs", "num.divisibility"],
        },
        {
          criterion: "conclusion",
          guide:
            "Concludes that the number of odd degrees is even, because a sum of an odd number of odd numbers is odd.",
          concepts: ["dm.graphs"],
        },
      ],
      solution: [
        "By the handshake lemma, $\\sum_{v} \\deg(v) = 2|E|$, which is even.",
        "Split the sum into the vertices of even degree and those of odd degree. The even degrees add to an even number, so the odd degrees add to an even number too: the even total less an even part.",
        "A sum of $k$ odd numbers has the same parity as $k$. So $k$, the number of vertices of odd degree, is even.",
      ].join("\n"),
      anchors: [
        {
          label: "complete",
          answer: [
            "The degrees add to twice the number of edges, so the sum of all degrees is even.",
            "The vertices of even degree contribute an even amount, so the vertices of odd degree contribute an even amount too.",
            "An odd number of odd numbers adds to an odd number, so there must be an even number of them.",
          ].join("\n"),
          scores: { strategy: 2, justified: 2, conclusion: 2 },
          failsAt: null,
        },
        {
          label: "skips the even part",
          answer: ["The degrees add to 2|E|, which is even.", "So the number of odd degrees is even."].join("\n"),
          scores: { strategy: 2, justified: 0, conclusion: 1 },
          failsAt: 2,
          failure: "non-sequitur",
        },
        {
          label: "checks examples",
          answer: [
            "A triangle has three vertices of degree 2: no odd ones.",
            "A path of three vertices has degrees 1, 2, 1: two odd ones.",
            "A star with 4 leaves has degrees 4, 1, 1, 1, 1: four odd ones.",
            "So the number of odd degrees is always even.",
          ].join("\n"),
          scores: { strategy: 0, justified: 0, conclusion: 0 },
          failsAt: 4,
          failure: "quantifier-slip",
        },
        {
          label: "brief but right",
          answer: [
            "Sum of degrees = 2|E| is even. Taking away the even degrees leaves the sum of the odd degrees, still even.",
            "If there were an odd number of odd degrees, their sum would be odd. So there is an even number.",
          ].join("\n"),
          scores: { strategy: 2, justified: 2, conclusion: 2 },
          failsAt: null,
        },
      ],
      hints: ["What do all the degrees add to?", "What can you say about a sum of k odd numbers?"],
    }),
  }),

  // Trees.
  written({
    id: "tr-edges",
    concept: "dm.trees",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 30,
    slot: "tr-count",
    prompt: "A tree has 57 vertices. How many edges has it?",
    question: { kind: "number" },
    key: { kind: "number", value: 56 },
    wrong: ["57", "58", "28"],
    explanation: "Every tree has one edge fewer than vertices: 57 − 1 = 56.",
    hints: ["How do a tree's edges compare with its vertices?", "Try a tree with 2 vertices, and one with 3."],
    check: "57 - 1",
  }),
  written({
    id: "tr-forest",
    concept: "dm.trees",
    mode: "fluency",
    difficulty: 0,
    seconds: 40,
    slot: "tr-count",
    prompt: "A forest has 30 vertices and 26 edges. How many trees is it made of?",
    question: { kind: "number" },
    key: { kind: "number", value: 4 },
    wrong: ["26", "5", "3"],
    explanation: "A forest of c trees on n vertices has n − c edges, so 30 − c = 26 and c = 4.",
    hints: [
      "Each tree has one edge fewer than its vertices.",
      "So how many edges does the forest lack compared with its vertices?",
    ],
    check: "30 - 26",
  }),
  written({
    id: "tr-leaves",
    concept: "dm.trees",
    mode: "fluency",
    difficulty: 0.5,
    seconds: 55,
    slot: "tr-count",
    prompt:
      "A tree has two vertices of degree 3 and one of degree 4, and every other vertex is a leaf. How many leaves has it?",
    question: { kind: "number" },
    key: { kind: "number", value: 6 },
    wrong: ["5", "7", "3"],
    explanation:
      "With L leaves there are 3 + L vertices, so 2 + L edges, and the degrees add to 2(2 + L). They also add to 3 + 3 + 4 + L = 10 + L. So 10 + L = 4 + 2L, and L = 6.",
    hints: [
      "Write the number of vertices, and so of edges, in terms of the leaves L.",
      "Then use the handshake lemma.",
    ],
    check: "next(L for L in range(50) if 3 + 3 + 4 + L == 2 * (3 + L - 1))",
  }),
  written({
    id: "tr-remove",
    concept: "dm.trees",
    mode: "fluency",
    difficulty: 0,
    seconds: 40,
    slot: "tr-spanning",
    prompt:
      "A connected graph has 12 vertices and 20 edges. How many of its edges must be removed to leave a spanning tree?",
    question: { kind: "number" },
    key: { kind: "number", value: 9 },
    wrong: ["8", "11", "10"],
    explanation: "A spanning tree on 12 vertices keeps 11 edges, so 20 − 11 = 9 must go.",
    hints: ["How many edges has a tree on 12 vertices?", "The rest must be removed."],
    check: "20 - (12 - 1)",
  }),
  written({
    id: "tr-four",
    concept: "dm.trees",
    mode: "fluency",
    difficulty: 0.5,
    seconds: 45,
    slot: "tr-spanning",
    prompt: "How many different trees are there on the vertex set $\\{1, 2, 3, 4\\}$?",
    question: { kind: "number" },
    key: { kind: "number", value: 16 },
    wrong: ["4", "6", "64"],
    explanation:
      "By Cayley's formula, 4⁴⁻² = 16. Counted directly: 12 paths, as 4!/2 orders read the same both ways, and 4 stars, one for each centre.",
    hints: ["Cayley's formula counts them.", "Or count the paths and the stars."],
    check: `sum(1 for g in ${TOOLS}.combinations(list(${TOOLS}.combinations(range(4), 2)), 3) if ${components("range(4)", "g")} == 1)`,
  }),
  written({
    id: "tr-hub",
    concept: "dm.trees",
    mode: "reasoning",
    difficulty: 1,
    seconds: 90,
    slot: "tr-count",
    prompt: "A tree has 7 vertices, exactly 3 of them leaves. What is the largest degree any of its vertices can have?",
    question: { kind: "number" },
    key: { kind: "number", value: 3 },
    explanation:
      "The degrees add to 2 × 6 = 12. The leaves give 3, so the other four vertices give 9, each at least 2. One of them can have at most 9 − 2 × 3 = 3, and 3 happens: a vertex with three paths hanging from it.",
    hints: ["What do the degrees add to?", "Every vertex that is not a leaf has degree at least 2."],
    check: `max(max(seq.count(v) + 1 for v in range(7)) for seq in ${TOOLS}.product(range(7), repeat=5) if sum(1 for v in range(7) if v not in seq) == 3)`,
  }),
  written({
    id: "tr-two-cycles",
    concept: "dm.trees",
    mode: "reasoning",
    difficulty: 1,
    seconds: 90,
    slot: "tr-spanning",
    prompt:
      "A graph is two cycles, one of 4 vertices and one of 5, that share exactly one vertex. How many spanning trees has it?",
    question: { kind: "number" },
    key: { kind: "number", value: 20 },
    explanation:
      "A spanning tree must break both cycles, and removing one edge from each is enough, as the 8 vertices then have 7 edges and no cycle. That is 4 choices times 5: 20.",
    hints: ["How many edges must a spanning tree leave out?", "Which edges can it leave out?"],
    check: `sum(1 for g in ${TOOLS}.combinations([(0, 1), (1, 2), (2, 3), (3, 0), (0, 4), (4, 5), (5, 6), (6, 7), (7, 0)], 7) if ${components("range(8)", "g")} == 1)`,
  }),
  written({
    id: "tr-prove-leaves",
    concept: "dm.trees",
    mode: "reasoning",
    difficulty: 1,
    slot: "gr-prove",
    ...proof("Prove that every tree with at least two vertices has at least two leaves.", {
      rubric: [
        {
          criterion: "strategy",
          guide:
            "Takes a longest path in the tree and looks at its two ends, or adds up the degrees with the handshake lemma and the n − 1 edges of a tree.",
          concepts: ["dm.trees"],
        },
        {
          criterion: "cases",
          guide:
            "With a longest path: shows an end has no neighbour but the next vertex on the path, as one on the path would close a cycle and one off it would make a longer path. With degrees: uses that every vertex has degree at least 1, as the tree is connected and has two or more vertices.",
          concepts: ["dm.trees", "dm.graphs"],
        },
        {
          criterion: "justified",
          guide:
            "With a longest path: notes it has at least one edge, so its two ends differ. With degrees: shows that at most one leaf would make the degrees add to at least 2n − 1, more than 2(n − 1).",
          concepts: ["dm.trees"],
        },
        {
          criterion: "conclusion",
          guide: "Concludes that the tree has at least two leaves.",
        },
      ],
      solution: [
        "Let the tree have $n \\ge 2$ vertices. It is connected, so it has an edge, and a path of length at least 1. Take a longest path $v_0 v_1 \\dots v_k$, with $k \\ge 1$, so $v_0 \\ne v_k$.",
        "Suppose $v_0$ had a neighbour $w \\ne v_1$. If $w$ is on the path, the path from $v_0$ to $w$ and the edge $wv_0$ make a cycle, which a tree has none of. If $w$ is not on the path, $w v_0 v_1 \\dots v_k$ is a longer path. Either way, a contradiction.",
        "So $\\deg(v_0) = 1$, and in the same way $\\deg(v_k) = 1$: two different leaves.",
      ].join("\n"),
      alternatives: [
        [
          "Let the tree have $n \\ge 2$ vertices; it has $n - 1$ edges, so its degrees add to $2n - 2$.",
          "It is connected with two or more vertices, so every vertex has degree at least 1.",
          "If at most one vertex were a leaf, the others would have degree at least 2, and the degrees would add to at least $1 + 2(n - 1) = 2n - 1 > 2n - 2$. So at least two vertices are leaves.",
        ].join("\n"),
      ],
      anchors: [
        {
          label: "longest path",
          answer: [
            "Take a longest path v0, v1, …, vk in the tree. There is an edge, so k ≥ 1 and v0 ≠ vk.",
            "If v0 had another neighbour w besides v1: if w is on the path we get a cycle, impossible in a tree; if not, we could add w to the front and get a longer path, impossible too.",
            "So v0 has degree 1, and by the same argument so has vk. These are two leaves.",
          ].join("\n"),
          scores: { strategy: 2, cases: 2, justified: 2, conclusion: 2 },
          failsAt: null,
        },
        {
          label: "degree sum",
          answer: [
            "A tree with n vertices has n − 1 edges, so the degrees add to 2n − 2.",
            "Being connected with n ≥ 2, every vertex has degree at least 1.",
            "If fewer than two had degree 1, the sum would be at least 1 + 2(n − 1) = 2n − 1, too big. So two or more are leaves.",
          ].join("\n"),
          scores: { strategy: 2, cases: 2, justified: 2, conclusion: 2 },
          failsAt: null,
        },
        {
          label: "forgets the off-path neighbour",
          answer: [
            "Take a longest path v0 … vk.",
            "If v0 had another neighbour on the path, there would be a cycle.",
            "So v0 is a leaf, and so is vk.",
          ].join("\n"),
          scores: { strategy: 2, cases: 1, justified: 0, conclusion: 1 },
          failsAt: 3,
          failure: "missing-case",
        },
        {
          label: "assumes a leaf",
          answer: [
            "Every tree has a leaf, so take a leaf v.",
            "Remove v; what is left is a tree, which has a leaf u.",
            "So the tree has the two leaves v and u.",
          ].join("\n"),
          scores: { strategy: 0, cases: 0, justified: 0, conclusion: 1 },
          failsAt: 1,
          failure: "unjustified-step",
        },
      ],
      hints: ["Look at the ends of a longest path.", "Or: what do a tree's degrees add to?"],
    }),
  }),
];
