import "server-only";
import { mistakes } from "@/content/algebra";
import { number, quick, short } from "@/content/make";
import { generated, type Generator } from "@/engine/learn/items";
import { graphReport } from "@/lib/viz/discrete";

const TOOLS = "__import__('itertools')";

/** How many components the vertices fall into, merging the parts each edge touches: Python for a check. */
const components = (vertices: string, edges: string) =>
  `len(__import__('functools').reduce(lambda parts, e: [p for p in parts if not (p & set(e))] + [set(e).union(*[p for p in parts if p & set(e)])], ${edges}, [{v} for v in ${vertices}]))`;

const gcd = (a: number, b: number): number => (b === 0 ? a : gcd(b, a % b));

/** Whether some graph has these degrees, by Havel and Hakimi: join the largest to the next largest, and repeat. */
const graphical = (degrees: number[]): boolean => {
  const ds = [...degrees].sort((a, b) => b - a);
  while (ds.length > 0 && ds[0] > 0) {
    const d = ds.shift() as number;
    if (d > ds.length) return false;
    for (let i = 0; i < d; i++) {
      ds[i] -= 1;
      if (ds[i] < 0) return false;
    }
    ds.sort((a, b) => b - a);
  }
  return true;
};

/** A graph's edges as the lessons write them for numbered vertices: 1–2 for the edge joining 1 and 2. */
const edgeList = (edges: [number, number][]) => edges.map(([u, v]) => `${u}–${v}`).join(", ");

const templates: Generator[] = [
  // Graphs.
  quick({
    id: "dm.graphs.handshake",
    concept: "dm.graphs",
    slot: "gr-degree",
    seconds: 45,
    make(rng) {
      const kind = rng.pick(["regular", "list", "complete"] as const);
      if (kind === "complete") {
        // K_10 is written out among the questions.
        const drawn = rng.int(5, 29);
        const n = drawn >= 10 ? drawn + 1 : drawn;
        const value = (n * (n - 1)) / 2;
        const item = number(`How many edges has the complete graph $K_{${n}}$?`, value, {
          check: `len(list(${TOOLS}.combinations(range(${n}), 2)))`,
          explanation: `Every pair of the ${n} vertices is joined: C(${n}, 2) = ${n} × ${n - 1} / 2 = ${value}.`,
          hints: ["Each edge is a pair of vertices.", `How many pairs can ${n} vertices make?`],
        });
        return { ...item, wrong: mistakes(String(value), [String(n * (n - 1)), String(n * n), String(n - 1)]) };
      }
      if (kind === "regular") {
        let n = 0;
        let d = 0;
        do {
          n = rng.int(5, 20);
          d = rng.int(2, Math.min(9, n - 1));
        } while ((n * d) % 2 !== 0 || (n === 9 && d === 4));
        const value = (n * d) / 2;
        const item = number(`A graph has ${n} vertices, each of degree ${d}. How many edges has it?`, value, {
          check: `${n} * ${d} // 2`,
          explanation: `The degrees add to ${n} × ${d} = ${n * d}, which is twice the number of edges: ${value}.`,
          hints: ["Add up the degrees.", "Each edge adds 2 to that total."],
        });
        return { ...item, wrong: mistakes(String(value), [String(n * d), String(n + d), String(value + n)]) };
      }
      let degrees: number[] = [];
      do {
        degrees = Array.from({ length: rng.int(5, 8) }, () => rng.int(1, 4));
      } while (!graphical(degrees));
      const total = degrees.reduce((t, x) => t + x, 0);
      const value = total / 2;
      const item = number(
        `A graph has ${degrees.length} vertices, with degrees ${degrees.join(", ")}. How many edges has it?`,
        value,
        {
          check: `sum([${degrees.join(", ")}]) // 2`,
          explanation: `The degrees add to ${total}, twice the number of edges, so there are ${value}.`,
          hints: ["Add up the degrees.", "Each edge is counted at both its ends."],
        },
      );
      return { ...item, wrong: mistakes(String(value), [String(total), String(degrees.length), String(value + 1)]) };
    },
  }),
  quick({
    id: "dm.graphs.components",
    concept: "dm.graphs",
    slot: "gr-paths",
    seconds: 50,
    make(rng) {
      const n = rng.int(6, 9);
      const all: [number, number][] = [];
      for (let u = 1; u <= n; u++) for (let v = u + 1; v <= n; v++) all.push([u, v]);
      const edges = rng.shuffle(all).slice(0, rng.int(3, n - 2));
      const report = graphReport(
        edges.map(([u, v]) => [u - 1, v - 1] as const),
        n,
      );
      const value = report.components.length;
      const parts = report.components.map((c) => `{${c.map((v) => v + 1).join(", ")}}`).join(", ");
      const item = number(
        `A graph has vertices 1 to ${n} and edges ${edgeList(edges)}. How many connected components has it?`,
        value,
        {
          check: components(`range(1, ${n + 1})`, `[${edges.map(([u, v]) => `(${u}, ${v})`).join(", ")}]`),
          explanation: `The vertices fall into ${parts}: ${value} components. A vertex in no edge is a component on its own.`,
          hints: [
            "Start at 1 and see which vertices you can reach.",
            "Then start again from a vertex not yet reached.",
          ],
        },
      );
      return {
        ...item,
        wrong: mistakes(String(value), [String(value + 1), String(value - 1), String(n - edges.length + 1)]),
      };
    },
  }),
  short({
    id: "dm.graphs.ring",
    concept: "dm.graphs",
    slot: "gr-paths",
    seconds: 90,
    make(rng) {
      const two = rng.int(0, 1) === 1;
      let n = 0;
      let k = 0;
      let j = 0;
      do {
        n = rng.pick([12, 18, 20, 24, 30, 36, 40, 42, 60]);
        k = rng.int(2, n / 2);
        j = two ? rng.int(2, n / 2) : k;
      } while (j === k ? two || (n === 12 && k === 4) : false);
      const d = gcd(gcd(n, k), j);
      const steps = two ? `$i \\pm ${k}$ and to $i \\pm ${j}$` : `$i + ${k}$ and $i - ${k}$`;
      const edges = two
        ? `[(i, (i + ${k}) % ${n}) for i in range(${n})] + [(i, (i + ${j}) % ${n}) for i in range(${n})]`
        : `[(i, (i + ${k}) % ${n}) for i in range(${n})]`;
      return number(
        `A graph has vertices 0 to ${n - 1}, and each $i$ is joined to ${steps}, modulo ${n}. How many connected components has it?`,
        d,
        {
          check: components(`range(${n})`, edges),
          explanation: `From 0, paths reach every combination of ${two ? `${k} and ${j}` : k} reduced modulo ${n}: by Bézout, the multiples of gcd(${two ? `${k}, ${j}, ${n}` : `${k}, ${n}`}) = ${d}. ${d === 1 ? "So every vertex is reached, and the graph is connected: 1 component." : `Each class modulo ${d} is a component, so there are ${d}.`}`,
          hints: ["Which vertices can you reach from 0?", "Bézout: which numbers are combinations of the steps and n?"],
        },
      );
    },
  }),
  short({
    id: "dm.graphs.two-degrees",
    concept: "dm.graphs",
    slot: "gr-degree",
    seconds: 90,
    make(rng) {
      let n = 0;
      let a = 0;
      let b = 0;
      let k = 0;
      do {
        n = rng.int(6, 12);
        a = rng.int(3, Math.min(7, n - 1));
        b = rng.int(1, a - 1);
        k = rng.int(1, n - 1);
      } while ((k * a + (n - k) * b) % 2 !== 0 || !graphical([...Array(k).fill(a), ...Array(n - k).fill(b)]));
      const m = (k * a + (n - k) * b) / 2;
      return number(
        `A graph has ${n} vertices and ${m} edges, and every vertex has degree ${a} or ${b}. How many have degree ${a}?`,
        k,
        {
          check: `next(k for k in range(${n + 1}) if k * ${a} + (${n} - k) * ${b} == 2 * ${m})`,
          explanation: `If k vertices have degree ${a}, the degrees add to ${a}k + ${b}(${n} − k), and by the handshake lemma that is 2 × ${m} = ${2 * m}. So ${a - b}k = ${2 * m - n * b}, and k = ${k}.`,
          hints: ["Write the sum of the degrees in terms of k.", "The handshake lemma says what it must equal."],
        },
      );
    },
  }),

  // Trees.
  quick({
    id: "dm.trees.edges",
    concept: "dm.trees",
    slot: "tr-count",
    seconds: 40,
    make(rng) {
      const kind = rng.pick(["tree", "forest-edges", "forest-trees", "remove"] as const);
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
    id: "dm.trees.spanning",
    concept: "dm.trees",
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
];

export const generators = generated(templates);
