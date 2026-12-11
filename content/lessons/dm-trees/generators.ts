import "server-only";
import { mistakes } from "@/content/algebra";
import { number, quick, short } from "@/content/make";
import { generated, type Generator } from "@/engine/learn/items";

const TOOLS = "__import__('itertools')";

/** How many components the vertices fall into, merging the parts each edge touches: Python for a check. */
const components = (vertices: string, edges: string) =>
  `len(__import__('functools').reduce(lambda parts, e: [p for p in parts if not (p & set(e))] + [set(e).union(*[p for p in parts if p & set(e)])], ${edges}, [{v} for v in ${vertices}]))`;

/** "a binary tree", or a rooted tree whose nodes have at most k children, in words. */
const kAry = (k: number) => (k === 2 ? "a binary tree" : `a rooted tree in which every node has at most ${k} children`);

/** The most nodes a rooted tree of height h holds with at most k children to a node: 1 + k + … + kʰ. */
const capacity = (k: number, h: number) => Array.from({ length: h + 1 }, (_, d) => k ** d).reduce((t, x) => t + x, 0);

/** A whole number written as a power: 5 as ⁵. */
const sup = (n: number) =>
  String(n)
    .split("")
    .map((d) => "⁰¹²³⁴⁵⁶⁷⁸⁹"[Number(d)])
    .join("");

const templates: Generator[] = [
  // Trees.
  quick({
    id: "dm.trees.edges",
    concept: "dm.trees",
    slot: "tr-count",
    seconds: 40,
    make(rng) {
      const kind = rng.pick(["tree", "degrees", "cut"] as const);
      const n = rng.int(10, 80);
      if (kind === "tree") {
        // A tree of 57 vertices is written out among the questions.
        const t = n === 57 ? 58 : n;
        const item = number(`A tree has ${t} vertices. How many edges has it?`, t - 1, {
          check: `${t} - 1`,
          explanation: `Every tree has one edge fewer than vertices: ${t} − 1 = ${t - 1}.`,
          hints: ["How do a tree's edges compare with its vertices?", "Try a tree with 2 vertices, and one with 3."],
        });
        return { ...item, wrong: mistakes(String(t - 1), [String(t), String(t + 1), String(t - 2)]) };
      }
      if (kind === "degrees") {
        // A tree of 25 vertices is written out among the questions.
        const t = n === 25 ? 26 : n;
        const value = 2 * (t - 1);
        const item = number(`A tree has ${t} vertices. What do the degrees of its vertices add to?`, value, {
          check: `2 * (${t} - 1)`,
          explanation: `It has ${t} − 1 = ${t - 1} edges, and by the handshake lemma the degrees add to 2 × ${t - 1} = ${value}.`,
          hints: ["How many edges has the tree?", "The handshake lemma turns edges into a sum of degrees."],
        });
        return { ...item, wrong: mistakes(String(value), [String(2 * t), String(t - 1), String(t)]) };
      }
      const drawn = rng.int(2, 9);
      // Three edges from a tree of 20 vertices are written out among the questions.
      const k = n === 20 && drawn === 3 ? 4 : drawn;
      const cuts = rng.shuffle(Array.from({ length: n - 1 }, (_, i) => i)).slice(0, k);
      const item = number(
        `${k === 1 ? "One edge is" : `${["", "", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine"][k]} edges are`} removed from a tree on ${n} vertices. How many components are left?`,
        k + 1,
        {
          check: components(`range(${n})`, `[(i, i + 1) for i in range(${n - 1}) if i not in (${cuts.join(", ")},)]`),
          explanation: `Each edge removed was the only path between its two ends, so each removal splits one component in two: 1 + ${k} = ${k + 1}. Or: ${n} vertices and ${n - 1 - k} edges with no cycle make a forest of ${n} − ${n - 1 - k} = ${k + 1} trees.`,
          hints: ["What does removing one edge of a tree do?", "And each edge after that?"],
        },
      );
      return { ...item, wrong: mistakes(String(k + 1), [String(k), String(n - k - 1), String(k + 2)]) };
    },
  }),
  quick({
    id: "dm.trees.leaves",
    concept: "dm.trees",
    slot: "tr-count",
    seconds: 55,
    make(rng) {
      let inner: number[] = [];
      do {
        inner = Array.from({ length: rng.int(1, 4) }, () => rng.int(3, 6)).sort((a, b) => a - b);
      } while (inner.join() === "3,3,4");
      const k = inner.length;
      const sum = inner.reduce((t, d) => t + d, 0);
      const value = 2 + inner.reduce((t, d) => t + d - 2, 0);
      const counted = Object.entries(
        inner.reduce<Record<number, number>>((c, d) => ({ ...c, [d]: (c[d] ?? 0) + 1 }), {}),
      )
        .map(([d, times]) => `${times === 1 ? "one vertex" : `${times} vertices`} of degree ${d}`)
        .reduce(
          (text, part, i, all) => (i === 0 ? part : `${text}${i === all.length - 1 ? " and " : ", "}${part}`),
          "",
        );
      const item = number(`A tree has ${counted}, and every other vertex is a leaf. How many leaves has it?`, value, {
        check: `next(L for L in range(100) if ${sum} + L == 2 * (${k} + L - 1))`,
        explanation: `With L leaves there are ${k} + L vertices, so ${k - 1} + L edges, and the degrees add to 2(${k - 1} + L). They also add to ${sum} + L. So ${sum} + L = ${2 * (k - 1)} + 2L, and L = ${value}.`,
        hints: [
          "Write the number of vertices, and so of edges, in terms of the leaves L.",
          "Then use the handshake lemma.",
        ],
      });
      return { ...item, wrong: mistakes(String(value), [String(value - 1), String(value + 1), String(sum - k)]) };
    },
  }),
  short({
    id: "dm.trees.degree-and-leaves",
    concept: "dm.trees",
    slot: "tr-count",
    seconds: 90,
    make(rng) {
      const n = rng.int(4, 8);
      const kind = rng.pick(["largest", "fewest"] as const);
      const drawn = kind === "fewest" ? rng.int(3, n - 1) : rng.int(2, n - 1);
      const x = kind === "largest" && n === 7 && drawn === 3 ? 4 : drawn;
      const codes = `${TOOLS}.product(range(${n}), repeat=${n - 2})`;
      // In a Prüfer code of a tree on n vertices, each vertex appears its degree less one times, so leaves are missing.
      if (kind === "largest")
        return number(
          `A tree has ${n} vertices, exactly ${x} of them leaves. What is the largest degree any of its vertices can have?`,
          x,
          {
            check: `max(max(seq.count(v) + 1 for v in range(${n})) for seq in ${codes} if sum(1 for v in range(${n}) if v not in seq) == ${x})`,
            explanation: `Each edge at a vertex starts a branch, and following a branch away from the vertex ends at a leaf, a different one for each branch. So no degree is more than the ${x} leaves, and ${x} happens: one vertex with ${x} paths hanging from it, sharing the other ${n - x - 1} vertices.`,
            hints: [
              "Follow each edge at a vertex away from it: where does it end?",
              "Can different edges end at the same leaf?",
            ],
          },
        );
      return number(
        `A tree has ${n} vertices, and some vertex has degree ${x}. What is the fewest leaves it can have?`,
        x,
        {
          check: `min(sum(1 for v in range(${n}) if v not in seq) for seq in ${codes} if any(seq.count(v) + 1 == ${x} for v in range(${n})))`,
          explanation: `Each of the ${x} edges at that vertex starts a branch, and each branch ends at a leaf of its own, so there are at least ${x}. A vertex with ${x} paths hanging from it has exactly ${x}.`,
          hints: [
            "Follow each edge at that vertex away from it: where does it end?",
            "Can two of those branches end at the same leaf?",
          ],
        },
      );
    },
  }),

  // Spanning trees and forests.
  quick({
    id: "dm.spanning-trees.forest",
    concept: "dm.spanning-trees",
    slot: "tr-spanning",
    seconds: 40,
    make(rng) {
      const kind = rng.pick(["forest-edges", "forest-trees", "remove"] as const);
      const n = rng.int(10, 80);
      let c = rng.int(2, 7);
      if (kind === "forest-edges") {
        // The lesson's Try it asks about 20 vertices in 3 trees.
        if (n === 20 && c === 3) c = 4;
        const item = number(`A forest has ${n} vertices and is made of ${c} trees. How many edges has it?`, n - c, {
          check: `${n} - ${c}`,
          explanation: `Each tree has one edge fewer than its vertices, so the forest has ${c} fewer: ${n} − ${c} = ${n - c}.`,
          hints: ["Each tree has one edge fewer than its vertices.", "How many trees are there?"],
        });
        return { ...item, wrong: mistakes(String(n - c), [String(n - 1), String(n - c - 1), String(n + c)]) };
      }
      if (kind === "forest-trees") {
        if (n === 30 && c === 4) c = 5;
        const item = number(`A forest has ${n} vertices and ${n - c} edges. How many trees is it made of?`, c, {
          check: `${n} - ${n - c}`,
          explanation: `A forest of c trees on ${n} vertices has ${n} − c edges, so c = ${n} − ${n - c} = ${c}.`,
          hints: [
            "Each tree has one edge fewer than its vertices.",
            "How many edges short of its vertices is the forest?",
          ],
        });
        return { ...item, wrong: mistakes(String(c), [String(c + 1), String(c - 1), String(n - c)]) };
      }
      const extra = rng.int(1, 30);
      // 12 vertices and 20 edges is written out among the questions.
      const m = n - 1 + (n === 12 && extra === 9 ? 10 : extra);
      const item = number(
        `A connected graph has ${n} vertices and ${m} edges. How many of its edges must be removed to leave a spanning tree?`,
        m - n + 1,
        {
          check: `${m} - (${n} - 1)`,
          explanation: `A spanning tree on ${n} vertices keeps ${n - 1} edges, so ${m} − ${n - 1} = ${m - n + 1} must go.`,
          hints: [`How many edges has a tree on ${n} vertices?`, "The rest must be removed."],
        },
      );
      return { ...item, wrong: mistakes(String(m - n + 1), [String(m - n), String(m - n + 2), String(n - 1)]) };
    },
  }),
  quick({
    id: "dm.spanning-trees.cycle",
    concept: "dm.spanning-trees",
    slot: "tr-spanning",
    seconds: 45,
    make(rng) {
      const drawn = rng.int(3, 12);
      const tail = rng.int(0, 6);
      // A cycle of 9 on its own is written out among the questions.
      const p = tail === 0 && drawn === 9 ? 10 : drawn;
      const edges = [
        ...Array.from({ length: p }, (_, i) => `(${i}, ${(i + 1) % p})`),
        ...Array.from({ length: tail }, (_, j) => `(${j === 0 ? 0 : p + j - 1}, ${p + j})`),
      ];
      const n = p + tail;
      const prompt =
        tail === 0
          ? `How many spanning trees has a cycle of ${p} vertices?`
          : `A graph is a cycle of ${p} vertices with a path of ${tail} more ${tail === 1 ? "vertex" : "vertices"} hanging from one of them. How many spanning trees has it?`;
      const item = number(prompt, p, {
        check: `sum(1 for g in ${TOOLS}.combinations([${edges.join(", ")}], ${n - 1}) if ${components(`range(${n})`, "g")} == 1)`,
        explanation:
          tail === 0
            ? `A spanning tree keeps ${p - 1} of the ${p} edges, and leaving out any one of them leaves a path through every vertex: ${p} ways.`
            : `A spanning tree keeps ${n - 1} of the ${n} edges, so it leaves out one. Leaving out an edge of the hanging path cuts vertices off, so the edge left out is one of the cycle's ${p}, and any of those leaves a tree: ${p} ways.`,
        hints: [
          "How many edges must a spanning tree leave out?",
          "Which edges can it leave out, and which must it keep?",
        ],
      });
      return { ...item, wrong: mistakes(String(p), [String(p - 1), String(n), String(p + 1)]) };
    },
  }),
  short({
    id: "dm.trees.spanning",
    concept: "dm.spanning-trees",
    slot: "tr-spanning",
    seconds: 90,
    make(rng) {
      const kind = rng.pick(["cycle", "shared", "bridge"] as const);
      const p = rng.int(3, 7);
      const drawn = rng.int(3, 6);
      // Cycles of 4 and 5 sharing a vertex are written out among the questions.
      const q = kind === "shared" && p + drawn === 9 && p * drawn === 20 ? 6 : drawn;
      const cycle = (start: number, size: number, through: number) =>
        Array.from({ length: size }, (_, i) => {
          const at = (s: number) => (s === 0 ? through : start + s - 1);
          return [at(i), at((i + 1) % size)] as [number, number];
        });
      let edges: [number, number][];
      let vertices: number;
      let words: string;
      let value: number;
      let why: string;
      if (kind === "cycle") {
        edges = cycle(1, p, 0);
        vertices = p;
        value = p;
        words = `a cycle of ${p} vertices`;
        why = `A spanning tree keeps ${p - 1} of the ${p} edges, and leaving out any one of them leaves a path, which is a tree: ${p}.`;
      } else if (kind === "shared") {
        edges = [...cycle(1, p, 0), ...cycle(p, q, 0)];
        vertices = p + q - 1;
        value = p * q;
        words = `two cycles, one of ${p} vertices and one of ${q}, that share exactly one vertex`;
        why = `A spanning tree must break both cycles, and leaving out one edge of each is enough, as ${vertices} vertices then have ${vertices - 1} edges and no cycle: ${p} × ${q} = ${value}.`;
      } else {
        edges = [...cycle(1, p, 0), ...cycle(p + 1, q, p), [0, p]];
        vertices = p + q;
        value = p * q;
        words = `two cycles, one of ${p} vertices and one of ${q}, joined by one edge between them`;
        why = `The joining edge is in every spanning tree, as leaving it out disconnects the graph. Then one edge of each cycle goes: ${p} × ${q} = ${value}.`;
      }
      return number(`A graph is ${words}. How many spanning trees has it?`, value, {
        check: `sum(1 for g in ${TOOLS}.combinations([${edges.map(([u, v]) => `(${u}, ${v})`).join(", ")}], ${vertices - 1}) if ${components(`range(${vertices})`, "g")} == 1)`,
        explanation: why,
        hints: [
          "How many edges must a spanning tree leave out?",
          "Which edges can it leave out, and which must it keep?",
        ],
      });
    },
  }),

  // Rooted and binary trees.
  quick({
    id: "dm.rooted-trees.capacity",
    concept: "dm.rooted-trees",
    slot: "rt-levels",
    seconds: 50,
    make(rng) {
      const kind = rng.pick(["nodes", "leaves", "height"] as const);
      const k = rng.pick([2, 2, 3, 4]);
      if (kind === "height") {
        const drawn = rng.int(10, 1000);
        // 100 nodes in a binary tree is written out among the questions.
        const n = k === 2 && drawn === 100 ? 101 : drawn;
        let h = 0;
        while (capacity(k, h) < n) h += 1;
        const item = number(`${kAry(k).replace(/^a/, "A")} has ${n} nodes. What is the least height it can have?`, h, {
          check: `next(h for h in range(100) if sum(${k} ** d for d in range(h + 1)) >= ${n})`,
          explanation: `A tree of height ${h - 1} holds at most ${capacity(k, h - 1)} nodes, too few, and one of height ${h} holds up to ${capacity(k, h)}. So the height is at least ${h}.`,
          hints: ["How many nodes fit in such a tree of height h?", `Find the first h where that reaches ${n}.`],
        });
        return { ...item, wrong: mistakes(String(h), [String(h + 1), String(h - 1), String(Math.floor(n / k))]) };
      }
      let h = rng.int(2, k === 2 ? 9 : 5);
      // Height 5 for nodes, and three children to height 4 for leaves, are written out among the questions.
      if ((kind === "nodes" && k === 2 && h === 5) || (kind === "leaves" && k === 3 && h === 4)) h += 1;
      if (kind === "nodes") {
        const value = capacity(k, h);
        const item = number(`What is the most nodes ${kAry(k)} of height ${h} can have?`, value, {
          check: `sum(${k} ** d for d in range(${h} + 1))`,
          explanation: `Depth d holds at most ${k}ᵈ nodes, so depths 0 to ${h} hold at most 1 + ${k} + … + ${k}${sup(h)} = ${value}.`,
          hints: ["How many nodes can each depth hold?", `Add them from depth 0 to depth ${h}.`],
        });
        return { ...item, wrong: mistakes(String(value), [String(k ** h), String(k ** (h + 1)), String(value - 1)]) };
      }
      const value = k ** h;
      const item = number(`What is the most leaves ${kAry(k)} of height ${h} can have?`, value, {
        check: `len(list(${TOOLS}.product(range(${k}), repeat=${h})))`,
        explanation: `Each depth holds at most ${k} times the one above, so depth ${h} holds at most ${k}${sup(h)} = ${value}, and all of them can be leaves.`,
        hints: ["How many nodes can each depth hold?", `Leaves can sit no deeper than depth ${h}.`],
      });
      return { ...item, wrong: mistakes(String(value), [String(capacity(k, h)), String(k * h), String(k ** (h - 1))]) };
    },
  }),
  quick({
    id: "dm.rooted-trees.positions",
    concept: "dm.rooted-trees",
    slot: "rt-levels",
    seconds: 50,
    make(rng) {
      const kind = rng.pick(["parent", "depth", "python-parent", "python-children"] as const);
      const one =
        "A complete binary tree is kept in a list, its root at position 1 and the children of position $i$ at $2i$ and $2i + 1$.";
      const zero =
        "A complete binary tree is kept in a Python list `tree`, its root at `tree[0]` and the children of `tree[i]` at `tree[2 * i + 1]` and `tree[2 * i + 2]`.";
      if (kind === "parent") {
        const i = rng.int(3, 300);
        const value = Math.floor(i / 2);
        const item = number(`${one} At what position is the parent of the node at position ${i}?`, value, {
          check: `next(p for p in range(1, ${i}) if ${i} in (2 * p, 2 * p + 1))`,
          explanation: `Position ${i} is ${i % 2 === 0 ? `2 × ${value}` : `2 × ${value} + 1`}, a child of position ${value}: the parent is at ⌊${i} / 2⌋.`,
          hints: [`Which p has ${i} as 2p or 2p + 1?`, "Halve and round down."],
        });
        return {
          ...item,
          wrong: mistakes(String(value), [String(Math.floor((i - 1) / 2)), String(2 * i), String(value + 1)]),
        };
      }
      if (kind === "depth") {
        const drawn = rng.int(2, 500);
        // Position 37 is written out among the questions.
        const i = drawn === 37 ? 38 : drawn;
        const value = Math.floor(Math.log2(i));
        const item = number(`${one} At what depth is the node at position ${i}?`, value, {
          check: `next(d for d in range(20) if ${i} // 2 ** d == 1)`,
          explanation: `Depth d holds positions 2ᵈ to 2ᵈ⁺¹ − 1, and ${2 ** value} ≤ ${i} < ${2 ** (value + 1)}, so depth ${value}: ⌊log₂ ${i}⌋.`,
          hints: ["Which positions does each depth hold?", "Or halve, rounding down, until you reach 1."],
        });
        return {
          ...item,
          wrong: mistakes(String(value), [String(value + 1), String(Math.floor(i / 2)), String(value - 1)]),
        };
      }
      const i = rng.int(2, 300);
      if (kind === "python-parent") {
        const value = Math.floor((i - 1) / 2);
        const item = number(`${zero} At what index is the parent of \`tree[${i}]\`?`, value, {
          check: `next(p for p in range(${i}) if ${i} in (2 * p + 1, 2 * p + 2))`,
          explanation: `Index ${i} is ${i % 2 === 1 ? `2 × ${value} + 1` : `2 × ${value} + 2`}, a child of index ${value}: the parent is at (${i} − 1) // 2.`,
          hints: [`Which p has ${i} as 2p + 1 or 2p + 2?`, "Take 1 away, then halve and round down."],
        });
        return {
          ...item,
          wrong: mistakes(String(value), [String(Math.floor(i / 2)), String(value - 1), String(2 * i + 1)]),
        };
      }
      const value = 2 * i + 2;
      const item = number(`${zero} At what index is the right child of \`tree[${i}]\`?`, value, {
        check: `max(c for c in range(${4 * i + 4}) if (c - 1) // 2 == ${i})`,
        explanation: `The children of index ${i} are at 2 × ${i} + 1 = ${2 * i + 1} and 2 × ${i} + 2 = ${value}; the right one is ${value}.`,
        hints: ["Use the rule for the children of index i.", "The right child is the second of the two."],
      });
      return { ...item, wrong: mistakes(String(value), [String(2 * i + 1), String(2 * i), String(value + 1)]) };
    },
  }),
  short({
    id: "dm.rooted-trees.levels",
    concept: "dm.rooted-trees",
    slot: "rt-levels",
    seconds: 90,
    make(rng) {
      const kind = rng.pick(["full", "empty", "complete-leaves", "complete-height"] as const);
      if (kind === "full") {
        const leaves = rng.int(5, 200);
        return number(
          `In a full binary tree every node has no children or two. One has ${leaves} leaves. How many nodes has it?`,
          2 * leaves - 1,
          {
            check: `next(n for n in range(1, 1000) if 2 * (n - ${leaves}) == n - 1)`,
            explanation: `With i nodes that have children there are 2i edges, one to each child, and a tree has one edge fewer than nodes: 2i = i + ${leaves} − 1, so i = ${leaves - 1} and there are ${leaves - 1} + ${leaves} = ${2 * leaves - 1} nodes.`,
            hints: [
              "How many edges are there, counted from the nodes with children?",
              "A tree has one edge fewer than nodes.",
            ],
          },
        );
      }
      const n = rng.int(10, 500);
      if (kind === "empty")
        return number(
          `A binary tree has ${n} nodes, and each node has room for a left child and a right child. How many of those places are empty?`,
          n + 1,
          {
            check: `2 * ${n} - (${n} - 1)`,
            explanation: `There are 2 × ${n} = ${2 * n} places, and every node but the root fills exactly one, its parent's: ${n} − 1 are filled, so ${n + 1} are empty.`,
            hints: ["How many places are there in all?", "Which nodes fill a place?"],
          },
        );
      if (kind === "complete-leaves") {
        // 50 nodes is written out among the questions.
        const m = n === 50 ? 51 : n;
        const value = m - Math.floor(m / 2);
        return number(`A complete binary tree has ${m} nodes. How many of them are leaves?`, value, {
          check: `sum(1 for i in range(1, ${m} + 1) if 2 * i > ${m})`,
          explanation: `Number the nodes 1 to ${m} level by level, so that node i has children 2i and 2i + 1. Node i has a child exactly when 2i ≤ ${m}, that is when i ≤ ${Math.floor(m / 2)}. So the other ${value} are leaves.`,
          hints: [
            "Number the nodes level by level, as a list keeps them.",
            `Which numbers have a child among 1 to ${m}?`,
          ],
        });
      }
      const value = Math.floor(Math.log2(n));
      return number(`A complete binary tree has ${n} nodes. What is its height?`, value, {
        check: `next(d for d in range(30) if ${n} // 2 ** d == 1)`,
        explanation: `Its last node, number ${n} level by level, is at depth ⌊log₂ ${n}⌋ = ${value}, as ${2 ** value} ≤ ${n} < ${2 ** (value + 1)}, and no node is deeper.`,
        hints: ["Number the nodes level by level: which depth holds numbers 2ᵈ to 2ᵈ⁺¹ − 1?", `Where is node ${n}?`],
      });
    },
  }),
];

export const generators = generated(templates);
