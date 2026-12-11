import "server-only";
import { proof } from "@/content/make";
import { written } from "@/engine/learn/items";

const MATH = "__import__('math')";
const TOOLS = "__import__('itertools')";

/** How many components the vertices fall into, merging the parts each edge touches: Python for a check. */
const components = (vertices: string, edges: string) =>
  `len(__import__('functools').reduce(lambda parts, e: [p for p in parts if not (p & set(e))] + [set(e).union(*[p for p in parts if p & set(e)])], ${edges}, [{v} for v in ${vertices}]))`;

/** The corners of a cube as the numbers 0 to 7, joined when they differ in one binary digit: Python for a check. */
const CUBE = "[(a, b) for a in range(8) for b in range(a + 1, 8) if bin(a ^ b).count('1') == 1]";

/** A grid of points, each joined to its neighbours left, right, above and below: its degrees, in Python. */
const gridDegrees = (rows: number, columns: number) =>
  `[(r > 0) + (r < ${rows - 1}) + (c > 0) + (c < ${columns - 1}) for r in range(${rows}) for c in range(${columns})]`;

/** The questions written for Graphs, each served as written. */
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
    id: "gr-adjacency-entries",
    concept: "dm.graphs",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 35,
    slot: "gr-degree",
    prompt:
      "A graph with 40 edges is kept as an adjacency list: a dictionary from each vertex to the set of its neighbours. How many entries are there in all its sets together?",
    question: { kind: "number" },
    key: { kind: "number", value: 80 },
    wrong: ["40", "20", "160"],
    explanation:
      "Each edge uv puts v in the set of u and u in the set of v, so the sets hold 2 × 40 = 80 entries: the degrees, added up.",
    hints: ["Where does one edge appear in the dictionary?", "The handshake lemma counts the same thing."],
    check: "len([end for edge in range(40) for end in ('u', 'v')])",
  }),
  written({
    id: "gr-complement",
    concept: "dm.graphs",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "gr-degree",
    prompt:
      "A graph on 9 vertices has 10 edges. Its complement has the same vertices and joins exactly the pairs the graph does not. How many edges has the complement?",
    question: { kind: "number" },
    key: { kind: "number", value: 26 },
    wrong: ["71", "62", "10"],
    explanation:
      "There are C(9, 2) = 36 pairs of vertices. The graph joins 10 of them, and the complement joins the other 36 − 10 = 26.",
    hints: ["How many pairs of vertices are there in all?", "Each pair is an edge of exactly one of the two graphs."],
    check: `${MATH}.comb(9, 2) - 10`,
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
    id: "gr-degree-lists",
    concept: "dm.graphs",
    mode: "reasoning",
    difficulty: 1,
    seconds: 150,
    slot: "gr-degree",
    prompt:
      "How many of these lists are the degrees of some graph: (2, 2, 2, 2), (3, 3, 3, 3, 3), (5, 3, 3, 3, 2), (3, 3, 3, 1) and (3, 3, 2, 2, 2)?",
    question: { kind: "number" },
    key: { kind: "number", value: 2 },
    explanation:
      "(2, 2, 2, 2) is a cycle of four. (3, 3, 3, 3, 3) adds to 15, which is odd. In (5, 3, 3, 3, 2) a vertex would need 5 neighbours among only 4 others. In (3, 3, 3, 1) each vertex of degree 3 is joined to all three others, so the last would have degree 3. (3, 3, 2, 2, 2) is a cycle of five with one more edge across it. So 2.",
    hints: [
      "What must the degrees of any graph add to?",
      "No degree can be more than the number of other vertices, and look hard at (3, 3, 3, 1).",
    ],
    check: `sum(1 for ds in [(2, 2, 2, 2), (3, 3, 3, 3, 3), (5, 3, 3, 3, 2), (3, 3, 3, 1), (3, 3, 2, 2, 2)] if any(sorted(sum(1 for e in g if v in e) for v in range(len(ds))) == sorted(ds) for r in range(len(ds) * (len(ds) - 1) // 2 + 1) for g in ${TOOLS}.combinations(list(${TOOLS}.combinations(range(len(ds)), 2)), r)))`,
  }),
  written({
    id: "gr-fewest-edges",
    concept: "dm.graphs",
    mode: "reasoning",
    difficulty: 1,
    seconds: 120,
    slot: "gr-degree",
    prompt: "A graph has 8 vertices, and every vertex has degree 3 or more. What is the fewest edges it can have?",
    question: { kind: "number" },
    key: { kind: "number", value: 12 },
    explanation:
      "The degrees add to at least 8 × 3 = 24, and they add to twice the number of edges, so there are at least 12. The corners and edges of a cube have exactly that: 8 corners, each on 3 edges, and 12 edges.",
    hints: ["What do the degrees add to, at least?", "Can you find a graph that has exactly that many edges?"],
    check: `(lambda cube: len(cube) if all(sum(v in e for e in cube) >= 3 for v in range(8)) and 2 * len(cube) == 8 * 3 else None)(${CUBE})`,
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

  // Paths, cycles and components.
  written({
    id: "gr-pieces",
    concept: "dm.connectivity",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "gr-paths",
    prompt:
      "A graph has vertices 1 to 8 and edges 1–2, 2–3, 4–5, 6–7, 7–8 and 8–6. How many connected components has it?",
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
    concept: "dm.connectivity",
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
    id: "cn-join",
    concept: "dm.connectivity",
    mode: "fluency",
    difficulty: 0,
    seconds: 40,
    slot: "gr-paths",
    prompt:
      "A graph on 10 vertices has 4 connected components. What is the fewest edges that must be added to make it connected?",
    question: { kind: "number" },
    key: { kind: "number", value: 3 },
    wrong: ["4", "6", "9"],
    explanation:
      "Each new edge joins at most two components into one, so going from 4 components to 1 takes at least 3 edges. And 3 are enough: join a vertex of the first component to a vertex of each of the other three.",
    hints: ["How many components can one new edge join together?", "How many joins take 4 pieces to 1?"],
    check: `next(k for k in range(10) if ${components("range(4)", "[(0, i) for i in range(1, k + 1)]")} == 1)`,
  }),
  written({
    id: "cn-cut",
    concept: "dm.connectivity",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 35,
    slot: "gr-paths",
    prompt: "A graph is a cycle of 9 vertices. What is the fewest edges whose removal leaves it disconnected?",
    question: { kind: "number" },
    key: { kind: "number", value: 2 },
    wrong: ["1", "8", "3"],
    explanation:
      "Removing one edge leaves a path through all 9 vertices, still connected. Removing two leaves two paths, and nothing joins one to the other.",
    hints: ["What is left when one edge of a cycle goes?", "And when a second goes?"],
    check: `min(r for r in range(1, 10) if ${components("range(9)", "[(i, (i + 1) % 9) for i in range(r, 9)]")} > 1)`,
  }),
  written({
    id: "cn-cube-cycle",
    concept: "dm.connectivity",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "gr-paths",
    prompt:
      "The 8 corners of a cube are the vertices of a graph, and the cube's 12 edges are its edges. How many edges has its shortest cycle?",
    question: { kind: "number" },
    key: { kind: "number", value: 4 },
    wrong: ["3", "6", "8"],
    explanation:
      "Two corners joined to the same corner are never joined to each other, as the faces are squares, so there is no cycle of 3. Each face is a cycle of 4.",
    hints: ["Is there a triangle among the corners?", "Look at one face."],
    check: `min(k for k in range(3, 9) for c in ${TOOLS}.permutations(range(8), k) if all(bin(c[i] ^ c[(i + 1) % k]).count('1') == 1 for i in range(k)))`,
  }),
  written({
    id: "gr-two-steps",
    concept: "dm.connectivity",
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
    id: "cn-most-edges",
    concept: "dm.connectivity",
    mode: "reasoning",
    difficulty: 1,
    seconds: 120,
    slot: "gr-paths",
    prompt: "A graph on 10 vertices is not connected. What is the most edges it can have?",
    question: { kind: "number" },
    key: { kind: "number", value: 36 },
    explanation:
      "Its vertices split into two groups with no edge between them, of k and 10 − k vertices, so it has at most C(k, 2) + C(10 − k, 2) edges. That is largest when one group is a single vertex: C(9, 2) = 36. A complete graph on 9 vertices, with the tenth on its own, has exactly 36.",
    hints: [
      "Split the vertices into a component and the rest: which pairs can be edges?",
      "Try groups of 1 and 9, then 5 and 5.",
    ],
    check: `max(${MATH}.comb(k, 2) + ${MATH}.comb(10 - k, 2) for k in range(1, 10))`,
  }),
  written({
    id: "cn-fewest-pieces",
    concept: "dm.connectivity",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 90,
    slot: "gr-paths",
    prompt: "A graph has 15 vertices and 11 edges. What is the fewest connected components it can have?",
    question: { kind: "number" },
    key: { kind: "number", value: 4 },
    explanation:
      "With no edges there are 15 components, and each edge joins at most two of them into one, so 11 edges leave at least 15 − 11 = 4. A path through 12 of the vertices, with the other 3 on their own, has exactly 4.",
    hints: ["Start with no edges: how many components?", "How much can one edge lower that count?"],
    check: `15 - 11 if ${components("range(15)", "[(i, i + 1) for i in range(11)]")} == 15 - 11 else None`,
  }),
  written({
    id: "cn-prove-degree",
    concept: "dm.connectivity",
    mode: "reasoning",
    difficulty: 1.5,
    slot: "gr-prove",
    ...proof(
      "A graph has $n$ vertices, and every vertex has degree at least $(n - 1)/2$. Prove that the graph is connected.",
      {
        rubric: [
          {
            criterion: "strategy",
            guide:
              "Takes any two vertices u and v and shows they are joined by a path, in fact by an edge or through a common neighbour.",
            concepts: ["dm.connectivity"],
          },
          {
            criterion: "cases",
            guide: "Deals with u and v adjacent, where the edge is the path, before the case where they are not.",
            concepts: ["dm.connectivity"],
          },
          {
            criterion: "justified",
            guide:
              "When u and v are not adjacent, their neighbours lie among the other n − 2 vertices, and there are at least (n − 1)/2 + (n − 1)/2 = n − 1 of them counted together, more than n − 2, so some vertex is a neighbour of both: the pigeonhole principle.",
            concepts: ["dm.pigeonhole", "dm.graphs"],
          },
          {
            criterion: "conclusion",
            guide: "Concludes that every two vertices are joined by a path, so the graph is connected.",
          },
        ],
        solution: [
          "Take any two vertices $u \\ne v$. If they are adjacent, the edge $uv$ is a path between them.",
          "If not, every neighbour of $u$ and every neighbour of $v$ is one of the other $n - 2$ vertices, since neither is its own neighbour and they are not each other's.",
          "Counted together, they have at least $\\frac{n-1}{2} + \\frac{n-1}{2} = n - 1 > n - 2$ neighbours, so by the pigeonhole principle some vertex $w$ is a neighbour of both, and $u w v$ is a path.",
          "So every two vertices are joined by a path, and the graph is connected.",
        ].join("\n"),
        anchors: [
          {
            label: "complete",
            answer: [
              "Let u and v be two vertices. If uv is an edge we are done.",
              "Otherwise all neighbours of u and of v are among the n − 2 other vertices.",
              "u has at least (n − 1)/2 of them and v has at least (n − 1)/2, n − 1 in all, which is more than n − 2, so they share one, w.",
              "Then u, w, v is a path. Any two vertices are joined, so the graph is connected.",
            ].join("\n"),
            scores: { strategy: 2, cases: 2, justified: 2, conclusion: 2 },
            failsAt: null,
          },
          {
            label: "by contradiction",
            answer: [
              "Suppose the graph is not connected, and let C be a smallest component, with k ≤ n/2 vertices.",
              "A vertex of C has all its neighbours in C, so its degree is at most k − 1 ≤ n/2 − 1, which is less than (n − 1)/2.",
              "That contradicts the degree condition, so the graph is connected.",
            ].join("\n"),
            scores: { strategy: 2, cases: 2, justified: 2, conclusion: 2 },
            failsAt: null,
          },
          {
            label: "counts the wrong set",
            answer: [
              "Take two vertices u and v that are not adjacent.",
              "Each has at least (n − 1)/2 neighbours among the n vertices, so together n − 1, and n − 1 < n means nothing is forced.",
              "But the degrees are large, so they must share a neighbour, and the graph is connected.",
            ].join("\n"),
            scores: { strategy: 2, cases: 1, justified: 0, conclusion: 1 },
            failsAt: 3,
            failure: "non-sequitur",
          },
          {
            label: "high degree means connected",
            answer: [
              "Every vertex is joined to about half the others.",
              "So there are lots of edges, at least n(n − 1)/4, and a graph with that many edges is connected.",
            ].join("\n"),
            scores: { strategy: 0, cases: 0, justified: 0, conclusion: 1 },
            failsAt: 2,
            failure: "unjustified-step",
          },
        ],
        hints: [
          "Take two vertices that are not adjacent. Where can their neighbours be?",
          "Count their neighbours together, and compare with how many vertices there are to choose from.",
        ],
      },
    ),
  }),

  // Euler paths and circuits.
  written({
    id: "ep-konigsberg",
    concept: "dm.euler-paths",
    mode: "fluency",
    difficulty: 0,
    seconds: 50,
    slot: "ep-euler",
    prompt:
      "Königsberg had four land masses joined by seven bridges: an island with five bridges, and three other land masses with three each. What is the fewest new bridges that would let a walk cross every bridge exactly once?",
    question: { kind: "number" },
    key: { kind: "number", value: 1 },
    wrong: ["2", "0", "4"],
    explanation:
      "All four land masses have an odd number of bridges, and an Euler path allows at most two. One new bridge between two of them makes both even, leaving exactly two odd, so a walk exists, from one of those two to the other.",
    hints: ["How many land masses have an odd number of bridges?", "How many odd ones can an Euler path have?"],
    check: "(sum(d % 2 for d in [5, 3, 3, 3]) - 2) // 2",
  }),
  written({
    id: "ep-which-circuits",
    concept: "dm.euler-paths",
    mode: "fluency",
    difficulty: 0.5,
    seconds: 60,
    slot: "ep-euler",
    prompt:
      "How many of these graphs have an Euler circuit: a cycle of 8 vertices, the complete graph $K_6$, the complete graph $K_7$, the corners and edges of a cube, and a 3 by 3 grid of points, each joined to its neighbours left, right, above and below?",
    question: { kind: "number" },
    key: { kind: "number", value: 2 },
    wrong: ["3", "1", "4"],
    explanation:
      "Each is connected, so it has an Euler circuit exactly when every degree is even. The cycle has degrees 2, and K₇ has degrees 6: yes. K₆ has degrees 5, the cube 3, and the grid's four middle edge points 3: no. So 2.",
    hints: ["Work out the degrees of each.", "Which have every degree even?"],
    check: `sum(1 for degs in [[2] * 8, [6 - 1] * 6, [7 - 1] * 7, [sum(v in e for e in ${CUBE}) for v in range(8)], ${gridDegrees(3, 3)}] if all(d % 2 == 0 for d in degs))`,
  }),
  written({
    id: "ep-path-ends",
    concept: "dm.euler-paths",
    mode: "fluency",
    difficulty: 0,
    seconds: 50,
    slot: "ep-euler",
    prompt:
      "A graph has vertices 1 to 6 and edges 1–2, 2–3, 3–4, 4–5, 5–6, 6–1, 2–5 and 3–5. An Euler path starts at vertex 2. At which vertex does it end?",
    question: { kind: "number" },
    key: { kind: "number", value: 3 },
    wrong: ["2", "5", "6"],
    explanation:
      "The degrees are 2, 3, 3, 2, 4 and 2, so exactly two vertices, 2 and 3, are odd. An Euler path runs from one odd vertex to the other, so it ends at 3.",
    hints: ["Work out each vertex's degree.", "Where must an Euler path start and end?"],
    check:
      "[v for v in range(1, 7) if v != 2 and sum(v in e for e in [(1, 2), (2, 3), (3, 4), (4, 5), (5, 6), (6, 1), (2, 5), (3, 5)]) % 2 == 1][0]",
  }),
  written({
    id: "ep-complete",
    concept: "dm.euler-paths",
    mode: "fluency",
    difficulty: 0.5,
    seconds: 50,
    slot: "ep-euler",
    prompt: "For how many $n$ from 2 to 20 has the complete graph $K_n$ an Euler circuit?",
    question: { kind: "number" },
    key: { kind: "number", value: 9 },
    wrong: ["10", "19", "8"],
    explanation:
      "Every vertex of Kₙ has degree n − 1, which is even exactly when n is odd. From 2 to 20 those are 3, 5, …, 19: 9 of them. K₂ is a single edge, whose ends have degree 1.",
    hints: ["What is the degree of each vertex of Kₙ?", "When is it even?"],
    check: "sum(1 for n in range(2, 21) if (n - 1) % 2 == 0)",
  }),
  written({
    id: "ep-cube-diagonals",
    concept: "dm.euler-paths",
    mode: "fluency",
    difficulty: 0.5,
    seconds: 55,
    slot: "ep-euler",
    prompt:
      "The 8 corners and 12 edges of a cube make a graph. What is the fewest new edges, each joining two corners not yet joined, that give it an Euler circuit?",
    question: { kind: "number" },
    key: { kind: "number", value: 4 },
    wrong: ["8", "2", "1"],
    explanation:
      "Every corner has degree 3, so all 8 are odd. A new edge changes the parity of its two ends only, so at least 8 / 2 = 4 are needed, and the 4 long diagonals, each joining opposite corners, make every degree 4.",
    hints: ["How many corners have odd degree?", "How many of them can one new edge make even?"],
    check: `sum(1 for v in range(8) if sum(v in e for e in ${CUBE}) % 2) // 2`,
  }),
  written({
    id: "ep-complete-strokes",
    concept: "dm.euler-paths",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 75,
    slot: "ep-euler",
    prompt: "What is the fewest strokes that draw the complete graph $K_{10}$, each edge exactly once?",
    question: { kind: "number" },
    key: { kind: "number", value: 5 },
    explanation:
      "Every vertex has degree 9, which is odd, so all 10 vertices are odd. Each stroke has two ends, and every odd vertex must be the end of one, so it takes 10 / 2 = 5 strokes, and 5 are enough.",
    hints: ["How many vertices have odd degree?", "How many odd vertices can one stroke account for?"],
    check: `sum(1 for v in range(10) if sum(v in e for e in ${TOOLS}.combinations(range(10), 2)) % 2) // 2`,
  }),
  written({
    id: "ep-grid",
    concept: "dm.euler-paths",
    mode: "reasoning",
    difficulty: 1,
    seconds: 120,
    slot: "ep-euler",
    prompt:
      "A grid has 5 rows of 7 points, each point joined to its neighbours left, right, above and below. What is the fewest strokes that draw it, each edge exactly once?",
    question: { kind: "number" },
    key: { kind: "number", value: 8 },
    explanation:
      "The corners have degree 2 and the points inside have degree 4. The other points on the border have degree 3: 5 on each long side and 3 on each short side, 16 in all. So it takes 16 / 2 = 8 strokes.",
    hints: ["Which points have odd degree?", "Count the border points that are not corners."],
    check: `sum(d % 2 for d in ${gridDegrees(5, 7)}) // 2`,
  }),
  written({
    id: "ep-wheel",
    concept: "dm.euler-paths",
    mode: "reasoning",
    difficulty: 1,
    seconds: 100,
    slot: "ep-euler",
    prompt:
      "A wheel is a cycle of 7 vertices with one more vertex in the middle, joined to all 7. What is the fewest strokes that draw it, each edge exactly once?",
    question: { kind: "number" },
    key: { kind: "number", value: 4 },
    explanation:
      "Each vertex on the rim has degree 3, and the middle has degree 7: all 8 vertices are odd. So it takes 8 / 2 = 4 strokes.",
    hints: ["Work out the degrees on the rim and in the middle.", "How many are odd?"],
    check:
      "sum(1 for v in range(8) if sum(v in e for e in [(i, (i + 1) % 7) for i in range(7)] + [(i, 7) for i in range(7)]) % 2) // 2",
  }),
  written({
    id: "ep-prove-bridge",
    concept: "dm.euler-paths",
    mode: "reasoning",
    difficulty: 1.5,
    slot: "gr-prove",
    ...proof("A connected graph has every degree even. Prove that removing any one of its edges leaves it connected.", {
      rubric: [
        {
          criterion: "strategy",
          guide:
            "Uses an Euler circuit of the graph, or counts the odd vertices in the component that would hold one end of the removed edge.",
          concepts: ["dm.euler-paths", "dm.graphs"],
        },
        {
          criterion: "justified",
          guide:
            "With a circuit: removing uv from it leaves a walk from v to u through every other edge, so every vertex with an edge is still joined to u. With parity: in the piece containing u after removing uv, u alone would have odd degree, and no graph has exactly one odd vertex.",
          concepts: ["dm.euler-paths", "dm.connectivity"],
        },
        {
          criterion: "definitions",
          guide:
            "Uses that a connected graph with an edge has no vertex of degree 0, so every vertex lies on the circuit, or that the piece is itself a graph, so the handshake lemma applies to it.",
          concepts: ["dm.connectivity"],
        },
        {
          criterion: "conclusion",
          guide: "Concludes that what is left is connected.",
        },
      ],
      solution: [
        "Let the removed edge be $uv$. The graph is connected with every degree even, so by Euler's theorem it has an Euler circuit, a closed walk using every edge once.",
        "Start the circuit at $u$ with the edge $uv$ last. Leaving that edge off gives a walk from $u$ that uses every other edge and ends at $v$.",
        "Every vertex is on an edge, as the graph is connected and has an edge, so every vertex is on this walk, which uses only edges that are left. So every vertex is still joined to $u$, and what is left is connected.",
      ].join("\n"),
      alternatives: [
        [
          "Suppose removing $uv$ disconnects the graph, and let $H$ be the component holding $u$ afterwards; $v$ is not in it.",
          "In $H$, $u$ has degree $\\deg(u) - 1$, which is odd, and every other vertex of $H$ keeps its whole even degree, as all its edges stay inside $H$.",
          "So $H$ has exactly one vertex of odd degree. But by the handshake lemma every graph has an even number of odd vertices. This contradiction shows the graph stays connected.",
        ].join("\n"),
      ],
      anchors: [
        {
          label: "circuit",
          answer: [
            "Every degree is even and the graph is connected, so it has an Euler circuit.",
            "Go round the circuit starting at u so that uv is the last edge. Without that edge it is a walk from u to v using all the other edges.",
            "Every vertex has an edge, so it is on that walk, and the walk joins it to u. So the graph without uv is still connected.",
          ].join("\n"),
          scores: { strategy: 2, justified: 2, definitions: 2, conclusion: 2 },
          failsAt: null,
        },
        {
          label: "parity",
          answer: [
            "Suppose removing uv splits the graph, and look at the piece H containing u.",
            "In H, u has lost one edge, so its degree is odd, while every other vertex of H has all its edges, an even number.",
            "Then H has one odd vertex, but every graph has an even number of odd vertices. Contradiction, so it stays connected.",
          ].join("\n"),
          scores: { strategy: 2, justified: 2, definitions: 2, conclusion: 2 },
          failsAt: null,
        },
        {
          label: "every edge on a cycle, unproved",
          answer: [
            "Every edge of such a graph lies on a cycle.",
            "Removing an edge of a cycle does not disconnect anything, as the rest of the cycle joins its ends.",
            "So the graph stays connected.",
          ].join("\n"),
          scores: { strategy: 1, justified: 0, definitions: 1, conclusion: 1 },
          failsAt: 1,
          failure: "unjustified-step",
        },
        {
          label: "one example",
          answer: [
            "Take a cycle of 5 vertices: every degree is 2.",
            "Removing any edge leaves a path, which is connected.",
            "So removing an edge never disconnects such a graph.",
          ].join("\n"),
          scores: { strategy: 0, justified: 0, definitions: 0, conclusion: 1 },
          failsAt: 3,
          failure: "quantifier-slip",
        },
      ],
      hints: [
        "What does Euler's theorem give a connected graph with every degree even?",
        "Or: if removing uv split the graph, how many odd vertices would the piece holding u have?",
      ],
    }),
  }),
];
