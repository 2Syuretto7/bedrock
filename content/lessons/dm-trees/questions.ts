import "server-only";
import { proof } from "@/content/make";
import { written } from "@/engine/learn/items";

const TOOLS = "__import__('itertools')";

/** How many components the vertices fall into, merging the parts each edge touches: Python for a check. */
const components = (vertices: string, edges: string) =>
  `len(__import__('functools').reduce(lambda parts, e: [p for p in parts if not (p & set(e))] + [set(e).union(*[p for p in parts if p & set(e)])], ${edges}, [{v} for v in ${vertices}]))`;

/** How many cycles a graph has: the sets of its edges that meet every vertex they touch twice, in one piece. */
const cycles = (edges: string) =>
  `(lambda E: sum(1 for mask in range(1, 2 ** len(E)) if (lambda S: all(sum(v in e for e in S) in (0, 2) for v in {x for e in S for x in e}) and ${components("{x for e in S for x in e}", "S")} == 1)([E[i] for i in range(len(E)) if mask >> i & 1])))(${edges})`;

/** How many paths join s and t, each vertex at most once, in the graph with these neighbours: Python for a check. */
const paths = (neighbours: string) =>
  `(lambda N: sum((lambda f: f(f, s, t, {s}))(lambda f, v, t, seen: 1 if v == t else sum(f(f, w, t, seen | {w}) for w in N[v] if w not in seen)) for s in N for t in N if s < t))(${neighbours})`;

/** The questions written for Trees, each served as written. */
export const questions = [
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
    id: "tr-new-edge",
    concept: "dm.trees",
    mode: "fluency",
    difficulty: 0,
    seconds: 40,
    slot: "tr-count",
    prompt:
      "One edge is added to a tree on 15 vertices, joining two vertices that were not joined. How many cycles has the graph now?",
    question: { kind: "number" },
    key: { kind: "number", value: 1 },
    wrong: ["0", "2", "14"],
    explanation:
      "The tree had no cycle, so every cycle now uses the new edge, and the rest of it is a path in the tree between the edge's two ends. There is exactly one such path, so exactly 1 cycle.",
    hints: ["How many paths joined the two vertices in the tree?", "Every new cycle must use the new edge."],
    check: cycles("[(i, i + 1) for i in range(14)] + [(0, 7)]"),
  }),
  written({
    id: "tr-degree-sum",
    concept: "dm.trees",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 35,
    slot: "tr-count",
    prompt: "A tree has 25 vertices. What do the degrees of its vertices add to?",
    question: { kind: "number" },
    key: { kind: "number", value: 48 },
    wrong: ["50", "24", "25"],
    explanation: "It has 25 − 1 = 24 edges, and by the handshake lemma the degrees add to 2 × 24 = 48.",
    hints: ["How many edges has the tree?", "The handshake lemma turns edges into a sum of degrees."],
    check: "2 * (25 - 1)",
  }),
  written({
    id: "tr-cut",
    concept: "dm.trees",
    mode: "fluency",
    difficulty: 0,
    seconds: 40,
    slot: "tr-count",
    prompt: "Three edges are removed from a tree on 20 vertices. How many components are left?",
    question: { kind: "number" },
    key: { kind: "number", value: 4 },
    wrong: ["3", "17", "2"],
    explanation:
      "Each edge removed was the only path between its two ends, so each removal splits one component in two: 1 + 3 = 4. Or: 20 vertices and 16 edges with no cycle make a forest of 20 − 16 = 4 trees.",
    hints: ["What does removing one edge of a tree do?", "And each edge after that?"],
    check: components("range(20)", "[(i, i + 1) for i in range(19) if i not in (3, 8, 12)]"),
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
    id: "tr-most-leaves",
    concept: "dm.trees",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 75,
    slot: "tr-count",
    prompt: "A tree has 8 vertices. What is the most of them that can be leaves?",
    question: { kind: "number" },
    key: { kind: "number", value: 7 },
    explanation:
      "Not all 8: the degrees add to 2 × 7 = 14, and eight leaves would give only 8. Seven can be: a star, one vertex joined to the other seven, has seven leaves.",
    hints: ["What do the degrees add to?", "Try one vertex joined to all the others."],
    check: `max(sum(1 for v in range(8) if v not in seq) for seq in ${TOOLS}.product(range(8), repeat=6))`,
  }),
  written({
    id: "tr-all-paths",
    concept: "dm.trees",
    mode: "reasoning",
    difficulty: 1,
    seconds: 90,
    slot: "tr-count",
    prompt:
      "A tree has 10 vertices. How many paths of at least one edge has it, counting a path and the same path walked backwards as one?",
    question: { kind: "number" },
    key: { kind: "number", value: 45 },
    explanation:
      "Every two vertices are joined by exactly one path, so there is one path for each pair of vertices, whatever the tree's shape: C(10, 2) = 45.",
    hints: ["How many paths join two given vertices of a tree?", "So count the pairs of vertices."],
    check: paths(
      "{0: [1, 7], 1: [0, 2, 3], 2: [1], 3: [1, 4], 4: [3, 5, 6], 5: [4], 6: [4], 7: [0, 8, 9], 8: [7], 9: [7]}",
    ),
  }),
  written({
    id: "tr-prove-leaves",
    concept: "dm.trees",
    mode: "reasoning",
    difficulty: 1,
    slot: "tr-prove",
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

  // Spanning trees and forests.
  written({
    id: "tr-remove",
    concept: "dm.spanning-trees",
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
    concept: "dm.spanning-trees",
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
    id: "tr-forest",
    concept: "dm.spanning-trees",
    mode: "fluency",
    difficulty: 0,
    seconds: 40,
    slot: "tr-spanning",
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
    id: "st-cycle",
    concept: "dm.spanning-trees",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 35,
    slot: "tr-spanning",
    prompt: "How many spanning trees has a cycle of 9 vertices?",
    question: { kind: "number" },
    key: { kind: "number", value: 9 },
    wrong: ["8", "1", "36"],
    explanation:
      "A spanning tree keeps 8 of the 9 edges, and leaving out any one of them leaves a path through every vertex, which is a tree: 9 ways.",
    hints: ["How many edges does a spanning tree on 9 vertices keep?", "Which edge can it leave out?"],
    check: `sum(1 for g in ${TOOLS}.combinations([(i, (i + 1) % 9) for i in range(9)], 8) if ${components("range(9)", "g")} == 1)`,
  }),
  written({
    id: "st-cayley",
    concept: "dm.spanning-trees",
    mode: "fluency",
    difficulty: 0.5,
    seconds: 45,
    slot: "tr-spanning",
    prompt: "How many spanning trees has the complete graph $K_6$?",
    question: { kind: "number" },
    key: { kind: "number", value: 1296 },
    wrong: ["7776", "216", "15"],
    explanation:
      "A spanning tree of K₆ is any tree on its 6 vertices, and Cayley's formula counts those: 6⁶⁻² = 6⁴ = 1296.",
    hints: ["Which trees on the 6 vertices are spanning trees of K₆?", "Cayley's formula counts trees on n vertices."],
    check: `sum(1 for g in ${TOOLS}.combinations(list(${TOOLS}.combinations(range(6), 2)), 5) if ${components("range(6)", "g")} == 1)`,
  }),
  written({
    id: "tr-two-cycles",
    concept: "dm.spanning-trees",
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
    id: "st-k4-minus",
    concept: "dm.spanning-trees",
    mode: "reasoning",
    difficulty: 1,
    seconds: 120,
    slot: "tr-spanning",
    prompt: "One edge is removed from the complete graph $K_4$. How many spanning trees has what is left?",
    question: { kind: "number" },
    key: { kind: "number", value: 8 },
    explanation:
      "K₄ has 4² = 16 spanning trees, each with 3 of its 6 edges, and by symmetry every edge is in as many as every other. Together they use 16 × 3 = 48 edges, so each edge is in 48 / 6 = 8 of them, and the other 16 − 8 = 8 avoid the removed edge.",
    hints: [
      "Count the spanning trees of K₄ that do not use the removed edge.",
      "How many of K₄'s spanning trees use any one edge?",
    ],
    check: `sum(1 for g in ${TOOLS}.combinations([e for e in ${TOOLS}.combinations(range(4), 2) if e != (0, 1)], 3) if ${components("range(4)", "g")} == 1)`,
  }),
  written({
    id: "st-two-hubs",
    concept: "dm.spanning-trees",
    mode: "reasoning",
    difficulty: 1,
    seconds: 150,
    slot: "tr-spanning",
    prompt:
      "Two vertices, a and b, are each joined to each of three others, x, y and z, and there are no other edges. How many spanning trees has this graph?",
    question: { kind: "number" },
    key: { kind: "number", value: 12 },
    explanation:
      "The 5 vertices keep 4 of the 6 edges, so 2 are left out. The edges make three paths from a to b, through x, through y and through z. Leaving out both edges of one path cuts its middle vertex off, so the two come from different paths: 3 pairs of paths, and 2 × 2 choices of edge in them, 12 in all. Each keeps one whole path from a to b, with the other two middle vertices hanging from a or b, and no cycle.",
    hints: [
      "How many edges must a spanning tree leave out?",
      "Think of the edges as three paths from a to b, through x, y and z.",
    ],
    check: `sum(1 for g in ${TOOLS}.combinations([(0, 2), (0, 3), (0, 4), (1, 2), (1, 3), (1, 4)], 4) if ${components("range(5)", "g")} == 1)`,
  }),
  written({
    id: "st-prove-edges",
    concept: "dm.spanning-trees",
    mode: "reasoning",
    difficulty: 1,
    slot: "tr-prove",
    ...proof("Prove that a connected graph with $n$ vertices and $n - 1$ edges is a tree.", {
      rubric: [
        {
          criterion: "strategy",
          guide:
            "Shows the graph has no cycle, either from a spanning tree of it or by supposing a cycle and removing one of its edges.",
          concepts: ["dm.spanning-trees", "dm.trees"],
        },
        {
          criterion: "justified",
          guide:
            "With a spanning tree: it has n − 1 edges, as every tree on n vertices does, so it uses every edge and is the whole graph. With a cycle: removing an edge of the cycle keeps the graph connected, leaving n vertices joined by n − 2 edges, fewer than the n − 1 any connected graph on n vertices needs.",
          concepts: ["dm.spanning-trees", "dm.connectivity"],
        },
        {
          criterion: "definitions",
          guide: "Uses that a tree is a connected graph with no cycle, so connected and acyclic together give a tree.",
          concepts: ["dm.trees"],
        },
        {
          criterion: "conclusion",
          guide: "Concludes that the graph is a tree.",
        },
      ],
      solution: [
        "The graph is connected, so it has a spanning tree: a tree on all $n$ of its vertices, made of some of its edges.",
        "Every tree on $n$ vertices has $n - 1$ edges, so the spanning tree has $n - 1$ edges, which is every edge of the graph.",
        "So the graph is its spanning tree, and is a tree.",
      ].join("\n"),
      alternatives: [
        [
          "Suppose the graph had a cycle. Removing one edge of the cycle leaves it connected, as the rest of the cycle still joins that edge's ends.",
          "Then $n$ vertices would be connected by $n - 2$ edges. But each edge joins at most two components into one, so $n - 2$ edges leave at least 2 components. A contradiction.",
          "So the graph is connected with no cycle: a tree.",
        ].join("\n"),
      ],
      anchors: [
        {
          label: "spanning tree",
          answer: [
            "Being connected, the graph has a spanning tree T on all n vertices.",
            "T is a tree on n vertices, so it has n − 1 edges, and those are all the graph's edges.",
            "So the graph equals T, a tree.",
          ].join("\n"),
          scores: { strategy: 2, justified: 2, definitions: 2, conclusion: 2 },
          failsAt: null,
        },
        {
          label: "remove a cycle edge",
          answer: [
            "If there were a cycle, delete one of its edges; the graph stays connected.",
            "Now it is connected with n vertices and only n − 2 edges, but a connected graph on n vertices has at least n − 1 edges.",
            "Contradiction, so there is no cycle, and a connected graph with no cycle is a tree.",
          ].join("\n"),
          scores: { strategy: 2, justified: 2, definitions: 2, conclusion: 2 },
          failsAt: null,
        },
        {
          label: "reads the theorem backwards",
          answer: [
            "Every tree on n vertices has n − 1 edges.",
            "This graph has n − 1 edges and n vertices.",
            "So it is a tree.",
          ].join("\n"),
          scores: { strategy: 0, justified: 0, definitions: 1, conclusion: 1 },
          failsAt: 3,
          failure: "non-sequitur",
        },
        {
          label: "never counts",
          answer: [
            "While the graph has a cycle, remove an edge of it; it stays connected.",
            "When no cycle is left, what remains is a tree.",
            "So the graph is a tree.",
          ].join("\n"),
          scores: { strategy: 1, justified: 0, definitions: 2, conclusion: 1 },
          failsAt: 3,
          failure: "unjustified-step",
        },
      ],
      hints: [
        "A connected graph has a spanning tree. How many edges has it?",
        "Or: suppose there is a cycle, and remove one of its edges.",
      ],
    }),
  }),

  // Rooted and binary trees.
  written({
    id: "rt-most-nodes",
    concept: "dm.rooted-trees",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 40,
    slot: "rt-levels",
    prompt: "What is the most nodes a binary tree of height 5 can have?",
    question: { kind: "number" },
    key: { kind: "number", value: 63 },
    wrong: ["32", "31", "64"],
    explanation: "Depth d holds at most 2ᵈ nodes, so depths 0 to 5 hold at most 1 + 2 + 4 + 8 + 16 + 32 = 2⁶ − 1 = 63.",
    hints: ["How many nodes can each depth hold?", "Add them from depth 0 to depth 5."],
    check: "sum(2 ** d for d in range(5 + 1))",
  }),
  written({
    id: "rt-least-height",
    concept: "dm.rooted-trees",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "rt-levels",
    prompt: "A binary tree has 100 nodes. What is the least height it can have?",
    question: { kind: "number" },
    key: { kind: "number", value: 6 },
    wrong: ["7", "5", "50"],
    explanation:
      "A binary tree of height 5 holds at most 2⁶ − 1 = 63 nodes, too few, and one of height 6 holds up to 127. So the height is at least 6.",
    hints: ["How many nodes fit in a binary tree of height h?", "Find the first h where that reaches 100."],
    check: "next(h for h in range(100) if sum(2 ** d for d in range(h + 1)) >= 100)",
  }),
  written({
    id: "rt-full-leaves",
    concept: "dm.rooted-trees",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "rt-levels",
    prompt:
      "In a full binary tree every node has no children or two. One has 20 nodes with children. How many leaves has it?",
    question: { kind: "number" },
    key: { kind: "number", value: 21 },
    wrong: ["20", "40", "19"],
    explanation:
      "The 20 nodes with children have 2 each, so there are 40 edges, and a tree has one node more than edges: 41 nodes, of which 41 − 20 = 21 are leaves.",
    hints: ["How many edges are there?", "How many nodes has a tree with that many edges?"],
    check: "next(L for L in range(100) if 2 * 20 == (20 + L) - 1)",
  }),
  written({
    id: "rt-ternary",
    concept: "dm.rooted-trees",
    mode: "fluency",
    difficulty: 0,
    seconds: 40,
    slot: "rt-levels",
    prompt:
      "Every node of a rooted tree has at most 3 children, and its height is 4. What is the most leaves it can have?",
    question: { kind: "number" },
    key: { kind: "number", value: 81 },
    wrong: ["12", "121", "64"],
    explanation:
      "Each depth holds at most 3 times the one above, so depth 4 holds at most 3⁴ = 81, and all can be leaves.",
    hints: ["How many nodes can depth 1 hold? Depth 2?", "Leaves can sit no deeper than depth 4."],
    check: "len([path for path in __import__('itertools').product(range(3), repeat=4)])",
  }),
  written({
    id: "rt-heap-depth",
    concept: "dm.rooted-trees",
    mode: "fluency",
    difficulty: 0.5,
    seconds: 50,
    slot: "rt-levels",
    prompt:
      "A complete binary tree is kept in a list, its root at position 1 and the children of position $i$ at $2i$ and $2i + 1$. At what depth is the node at position 37?",
    question: { kind: "number" },
    key: { kind: "number", value: 5 },
    wrong: ["6", "18", "4"],
    explanation:
      "Its parent is at ⌊37 / 2⌋ = 18, then 9, 4, 2 and the root, 1: five steps up, so depth 5. In general position i is at depth ⌊log₂ i⌋, as depth d holds positions 2ᵈ to 2ᵈ⁺¹ − 1.",
    hints: ["Which position is its parent?", "Count the steps up to the root."],
    check: "next(d for d in range(20) if 37 // 2 ** d == 1)",
  }),
  written({
    id: "rt-shapes",
    concept: "dm.rooted-trees",
    mode: "reasoning",
    difficulty: 1,
    seconds: 150,
    slot: "rt-levels",
    prompt:
      "How many differently shaped binary trees have 4 nodes, where a node with only a left child and a node with only a right child count as different?",
    question: { kind: "number" },
    key: { kind: "number", value: 14 },
    explanation:
      "A binary tree is a root with a left subtree and a right subtree, either of which may be empty. With b(n) shapes on n nodes, b(0) = 1 and b(n) adds b(k) × b(n − 1 − k) over the k nodes on the left: b(1) = 1, b(2) = 2, b(3) = 5, and b(4) = 5 + 2 + 2 + 5 = 14.",
    hints: [
      "Split the 3 nodes below the root between its left and right subtrees.",
      "Count shapes for 1, 2 and 3 nodes first.",
    ],
    check: "(lambda b: b(b, 4))(lambda b, n: 1 if n == 0 else sum(b(b, k) * b(b, n - 1 - k) for k in range(n)))",
  }),
  written({
    id: "rt-sort-decisions",
    concept: "dm.rooted-trees",
    mode: "reasoning",
    difficulty: 1,
    seconds: 100,
    slot: "rt-levels",
    prompt:
      "A sort compares two items at a time and puts any order of 5 different items right. Its comparisons make a binary tree with a leaf for each of the 120 orders the items can arrive in. At least how many comparisons does it make on its worst input?",
    question: { kind: "number" },
    key: { kind: "number", value: 7 },
    explanation:
      "Its worst input takes as many comparisons as the tree's height, and a binary tree of height h has at most 2ʰ leaves. 2⁶ = 64 is fewer than 120, and 2⁷ = 128 is enough, so the height is at least 7.",
    hints: ["How many leaves can a binary tree of height h have?", "Find the least h with room for 120."],
    check: "next(k for k in range(20) if 2 ** k >= __import__('math').factorial(5))",
  }),
  written({
    id: "rt-complete-leaves",
    concept: "dm.rooted-trees",
    mode: "reasoning",
    difficulty: 1,
    seconds: 90,
    slot: "rt-levels",
    prompt: "A complete binary tree has 50 nodes. How many of them are leaves?",
    question: { kind: "number" },
    key: { kind: "number", value: 25 },
    explanation:
      "Number the nodes 1 to 50 level by level, so that node i has children 2i and 2i + 1. Node i has a child exactly when 2i ≤ 50, that is when i ≤ 25. So nodes 26 to 50 are the leaves: 25.",
    hints: ["Number the nodes level by level, as a list keeps them.", "Which numbers have a child among 1 to 50?"],
    check: "sum(1 for i in range(1, 51) if 2 * i > 50)",
  }),
  written({
    id: "rt-prove-full",
    concept: "dm.rooted-trees",
    mode: "reasoning",
    difficulty: 1,
    slot: "tr-prove",
    ...proof(
      "In a full binary tree every node has no children or two. Prove that a full binary tree with $i$ nodes that have children has exactly $i + 1$ leaves.",
      {
        rubric: [
          {
            criterion: "strategy",
            guide:
              "Counts the edges two ways, or uses strong induction on the number of nodes, splitting the tree at its root.",
            concepts: ["dm.rooted-trees"],
          },
          {
            criterion: "justified",
            guide:
              "Counting: each of the i nodes with children has exactly 2, and every edge joins a node to its parent, so there are 2i edges; a tree with i + L nodes has i + L − 1 edges, so 2i = i + L − 1. Induction: the root's two subtrees are full binary trees with i₁ and i₂ nodes with children, i₁ + i₂ = i − 1, so they have (i₁ + 1) + (i₂ + 1) = i + 1 leaves.",
            concepts: ["dm.rooted-trees", "dm.trees"],
          },
          {
            criterion: "cases",
            guide:
              "With induction, starts from a single node, with no node with children and one leaf. With counting, nothing more is needed.",
            concepts: ["dm.strong-induction"],
          },
          {
            criterion: "conclusion",
            guide: "Concludes that L = i + 1.",
          },
        ],
        solution: [
          "Let the tree have $L$ leaves, so $i + L$ nodes in all.",
          "Every edge joins a node to its parent, and each of the $i$ nodes with children has exactly two, so there are $2i$ edges.",
          "A tree has one edge fewer than nodes, so $2i = (i + L) - 1$, which gives $L = i + 1$.",
        ].join("\n"),
        alternatives: [
          [
            "By strong induction on the number of nodes. A single node has no node with children and one leaf: $0 + 1$.",
            "Otherwise the root has two children, and the subtrees below them are full binary trees with fewer nodes, with $i_1$ and $i_2$ nodes that have children, where $i_1 + i_2 = i - 1$ as the root is the other one.",
            "By the hypothesis they have $i_1 + 1$ and $i_2 + 1$ leaves, and those are all the tree's leaves: $(i_1 + 1) + (i_2 + 1) = i + 1$.",
          ].join("\n"),
        ],
        anchors: [
          {
            label: "counts edges",
            answer: [
              "Say there are L leaves, so i + L nodes.",
              "Each internal node has two children, and each edge goes from a child up to its parent, so there are 2i edges.",
              "A tree with i + L nodes has i + L − 1 edges. So 2i = i + L − 1, and L = i + 1.",
            ].join("\n"),
            scores: { strategy: 2, justified: 2, cases: 2, conclusion: 2 },
            failsAt: null,
          },
          {
            label: "induction at the root",
            answer: [
              "Strong induction on the size. One node: i = 0 and one leaf.",
              "Bigger: the root has a left and a right subtree, both full, with i₁ and i₂ internal nodes, i₁ + i₂ = i − 1.",
              "They have i₁ + 1 and i₂ + 1 leaves by hypothesis, so the tree has i₁ + i₂ + 2 = i + 1.",
            ].join("\n"),
            scores: { strategy: 2, justified: 2, cases: 2, conclusion: 2 },
            failsAt: null,
          },
          {
            label: "grows trees one way",
            answer: [
              "Start with one node: 0 internal nodes and 1 leaf.",
              "Every full binary tree is built by giving a leaf two children, which adds one internal node and one leaf overall.",
              "So the leaves always number one more than the internal nodes.",
            ].join("\n"),
            scores: { strategy: 1, justified: 1, cases: 1, conclusion: 1 },
            failsAt: 2,
            failure: "unjustified-step",
          },
          {
            label: "small cases",
            answer: [
              "One node: 0 internal, 1 leaf. A root with two children: 1 internal, 2 leaves.",
              "Giving one of those leaves children: 2 internal, 3 leaves.",
              "So it is always i + 1.",
            ].join("\n"),
            scores: { strategy: 0, justified: 0, cases: 1, conclusion: 1 },
            failsAt: 3,
            failure: "quantifier-slip",
          },
        ],
        hints: [
          "Count the edges once from the nodes with children, and once from the number of nodes.",
          "Or split the tree at its root and use strong induction.",
        ],
      },
    ),
  }),
];
