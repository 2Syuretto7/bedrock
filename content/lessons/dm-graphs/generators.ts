import "server-only";
import { mistakes } from "@/content/algebra";
import { number, quick, short } from "@/content/make";
import { generated, type Generator } from "@/engine/learn/items";
import type { Rng } from "@/engine/review/random";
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

/** A connected graph on the vertices 1 to n: a random tree, then `extra` more edges, listed in order. */
const randomConnected = (rng: Rng, n: number, extra: number): [number, number][] => {
  const order = rng.shuffle(Array.from({ length: n }, (_, i) => i + 1));
  const edges: [number, number][] = order.slice(1).map((v, i) => {
    const u = order[rng.int(0, i)];
    return [Math.min(u, v), Math.max(u, v)];
  });
  const has = (u: number, v: number) => edges.some(([a, b]) => a === u && b === v);
  const missing: [number, number][] = [];
  for (let u = 1; u <= n; u++) for (let v = u + 1; v <= n; v++) if (!has(u, v)) missing.push([u, v]);
  edges.push(...rng.shuffle(missing).slice(0, extra));
  return edges.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
};

const degree = (edges: [number, number][], v: number) => edges.filter(([a, b]) => a === v || b === v).length;

const oddVertices = (edges: [number, number][], n: number) =>
  Array.from({ length: n }, (_, i) => i + 1).filter((v) => degree(edges, v) % 2 === 1);

/** The vertices first reached at each step out from s: [[s], [its neighbours], ...]. */
const spread = (edges: [number, number][], n: number, s: number) => {
  const seen = new Set([s]);
  const steps = [[s]];
  while (seen.size < n) {
    const next = edges
      .flatMap(([a, b]) => [
        [a, b],
        [b, a],
      ])
      .filter(([a, b]) => steps[steps.length - 1].includes(a) && !seen.has(b))
      .map(([, b]) => b);
    const fresh = [...new Set(next)].sort((a, b) => a - b);
    if (fresh.length === 0) break;
    fresh.forEach((v) => seen.add(v));
    steps.push(fresh);
  }
  return steps;
};

const distance = (edges: [number, number][], n: number, s: number, t: number) =>
  spread(edges, n, s).findIndex((step) => step.includes(t));

/** How the search from s spreads, step by step, up to step d, in words. */
const layers = (edges: [number, number][], n: number, s: number, d: number) =>
  spread(edges, n, s)
    .slice(1, d + 1)
    .map((step, i) => `step ${i + 1} reaches ${step.join(", ")}`)
    .join("; ");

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
    concept: "dm.connectivity",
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
    concept: "dm.connectivity",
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

  quick({
    id: "dm.graphs.adjacency",
    concept: "dm.graphs",
    slot: "gr-degree",
    seconds: 50,
    make(rng) {
      const names = ["a", "b", "c", "d", "e", "f", "g"].slice(0, rng.int(5, 7));
      const edges = randomConnected(rng, names.length, rng.int(1, 4)).map(
        ([u, v]) => [names[u - 1], names[v - 1]] as const,
      );
      const neighbours = (x: string) =>
        names.filter((y) => edges.some(([u, v]) => (u === x && v === y) || (u === y && v === x)));
      const code = [
        "graph = {",
        ...names.map(
          (x) =>
            `    "${x}": {${neighbours(x)
              .map((y) => `"${y}"`)
              .join(", ")}},`,
        ),
        "}",
      ].join("\n");
      const python = `{${names
        .map(
          (x) =>
            `'${x}': {${neighbours(x)
              .map((y) => `'${y}'`)
              .join(", ")}}`,
        )
        .join(", ")}}`;
      const fenced = "```python\n" + code + "\n```";
      const entries = names.reduce((t, x) => t + neighbours(x).length, 0);
      const odd = names.filter((x) => neighbours(x).length % 2 === 1).length;
      if (rng.int(0, 1) === 0) {
        const value = entries / 2;
        const item = number(`${fenced}\n\nThis adjacency list keeps a graph. How many edges has it?`, value, {
          check: `(lambda graph: sum(len(graph[v]) for v in graph) // 2)(${python})`,
          explanation: `The sets hold ${entries} entries in all, and each edge appears in two of them, once from each end: ${entries} / 2 = ${value}.`,
          hints: ["Add up the sizes of the sets.", "How many times does each edge appear?"],
        });
        return { ...item, wrong: mistakes(String(value), [String(entries), String(names.length), String(value + 1)]) };
      }
      const item = number(
        `${fenced}\n\nThis adjacency list keeps a graph. How many of its vertices have odd degree?`,
        odd,
        {
          check: `(lambda graph: sum(1 for v in graph if len(graph[v]) % 2 == 1))(${python})`,
          explanation: `A vertex's degree is the size of its set: ${names.map((x) => `${x} has ${neighbours(x).length}`).join(", ")}. So ${odd} have odd degree, an even number, as always.`,
          hints: ["A vertex's degree is the size of its set.", "Can the answer be odd?"],
        },
      );
      return {
        ...item,
        wrong: mistakes(String(odd), [String(odd + 1), String(odd === 0 ? 1 : odd - 1), String(names.length - odd)]),
      };
    },
  }),
  quick({
    id: "dm.connectivity.distance",
    concept: "dm.connectivity",
    slot: "gr-paths",
    seconds: 55,
    make(rng) {
      const n = rng.int(6, 9);
      let edges: [number, number][] = [];
      let s = 1;
      let t = 2;
      let d = 0;
      do {
        edges = randomConnected(rng, n, rng.int(0, 2));
        s = rng.int(1, n);
        t = rng.int(1, n);
        d = distance(edges, n, s, t);
      } while (d < 2);
      const item = number(
        `A graph has vertices 1 to ${n} and edges ${edgeList(edges)}. How many edges has a shortest path from ${s} to ${t}?`,
        d,
        {
          check: `(lambda E: next(d for d in range(${n}) if ${t} in __import__('functools').reduce(lambda seen, _: seen | {b for a, b in E + [(y, x) for x, y in E] if a in seen}, range(d), {${s}})))([${edges.map(([u, v]) => `(${u}, ${v})`).join(", ")}])`,
          explanation: `Spread out from ${s} a step at a time: ${layers(edges, n, s, d)}. Vertex ${t} is first reached at step ${d}, so a shortest path has ${d} edges.`,
          hints: [`Which vertices are one edge from ${s}? Which are two?`, `Keep going until you reach ${t}.`],
        },
      );
      return { ...item, wrong: mistakes(String(d), [String(d + 1), String(d - 1), String(d + 2)]) };
    },
  }),
  quick({
    id: "dm.euler-paths.ends",
    concept: "dm.euler-paths",
    slot: "ep-euler",
    seconds: 55,
    make(rng) {
      const n = rng.int(5, 8);
      let edges: [number, number][] = [];
      let odd: number[] = [];
      do {
        edges = randomConnected(rng, n, rng.int(1, 4));
        odd = oddVertices(edges, n);
      } while (odd.length !== 2);
      const [a, b] = rng.shuffle(odd);
      const degrees = Array.from({ length: n }, (_, i) => degree(edges, i + 1));
      const others = rng.shuffle(Array.from({ length: n }, (_, i) => i + 1).filter((v) => v !== a && v !== b));
      const item = number(
        `A graph has vertices 1 to ${n} and edges ${edgeList(edges)}. An Euler path starts at vertex ${a}. At which vertex does it end?`,
        b,
        {
          check: `[v for v in range(1, ${n + 1}) if v != ${a} and sum(v in e for e in [${edges.map(([u, v]) => `(${u}, ${v})`).join(", ")}]) % 2 == 1][0]`,
          explanation: `The degrees of 1 to ${n} are ${degrees.join(", ")}, so exactly two vertices, ${Math.min(a, b)} and ${Math.max(a, b)}, are odd. An Euler path runs from one odd vertex to the other, so it ends at ${b}.`,
          hints: ["Work out each vertex's degree.", "Where must an Euler path start and end?"],
        },
      );
      return { ...item, wrong: mistakes(String(b), [String(a), String(others[0]), String(others[1])]) };
    },
  }),
  quick({
    id: "dm.euler-paths.degrees",
    concept: "dm.euler-paths",
    slot: "ep-euler",
    seconds: 45,
    make(rng) {
      const n = rng.int(6, 9);
      const edges = randomConnected(rng, n, rng.int(1, 6));
      const degrees = Array.from({ length: n }, (_, i) => degree(edges, i + 1));
      const odd = degrees.filter((x) => x % 2 === 1).length;
      const value = Math.max(1, odd / 2);
      const item = number(
        `A connected graph has ${n} vertices, with degrees ${degrees.join(", ")}. What is the fewest strokes that draw it, each edge exactly once?`,
        value,
        {
          check: `(lambda E: max(1, sum(1 for v in range(1, ${n + 1}) if sum(v in e for e in E) % 2) // 2) if ${components(`range(1, ${n + 1})`, "E")} == 1 else None)([${edges.map(([u, v]) => `(${u}, ${v})`).join(", ")}])`,
          explanation:
            odd === 0
              ? "Every degree is even, so the graph has an Euler circuit: one stroke draws it all."
              : `${odd} of the degrees are odd. Every odd vertex must end a stroke, and a stroke has two ends, so it takes ${odd} / 2 = ${value}${value === 1 ? ": one stroke, an Euler path" : ""}.`,
          hints: ["How many of the degrees are odd?", "How many odd vertices can one stroke account for?"],
        },
      );
      return {
        ...item,
        wrong: mistakes(String(value), [
          String(odd === 0 ? 2 : odd),
          String(value + 1),
          String(value === 1 ? 3 : value - 1),
        ]),
      };
    },
  }),
  short({
    id: "dm.euler-paths.strokes",
    concept: "dm.euler-paths",
    slot: "ep-euler",
    seconds: 100,
    make(rng) {
      const kind = rng.pick(["complete", "grid", "prism", "wheel"] as const);
      let words = "";
      let edges = "";
      let vertices = 0;
      let why = "";
      let value = 0;
      if (kind === "complete") {
        // K₁₀ is written out among the questions.
        const drawn = rng.int(4, 15);
        const k = drawn === 10 ? 16 : drawn;
        vertices = k;
        words = `the complete graph $K_{${k}}$`;
        edges = `list(${TOOLS}.combinations(range(${k}), 2))`;
        value = k % 2 === 1 ? 1 : k / 2;
        why =
          k % 2 === 1
            ? `Every vertex has degree ${k - 1}, which is even, so it has an Euler circuit: 1 stroke.`
            : `Every vertex has degree ${k - 1}, which is odd, so all ${k} are odd: ${k} / 2 = ${k / 2} strokes.`;
      } else if (kind === "grid") {
        // 5 rows of 7 points are written out among the questions.
        let rows = 0;
        let columns = 0;
        do {
          rows = rng.int(2, 8);
          columns = rng.int(rows, 9);
        } while ((rows === 5 && columns === 7) || (rows === 2 && columns === 2));
        vertices = rows * columns;
        words = `a grid of ${rows} rows of ${columns} points, each joined to its neighbours left, right, above and below`;
        edges = `[(r * ${columns} + c, r * ${columns} + c + 1) for r in range(${rows}) for c in range(${columns - 1})] + [(r * ${columns} + c, (r + 1) * ${columns} + c) for r in range(${rows - 1}) for c in range(${columns})]`;
        const odd = rows === 2 ? 2 * (columns - 2) : 2 * (rows - 2) + 2 * (columns - 2);
        value = odd / 2;
        why =
          rows === 2
            ? `The 4 corners have degree 2, and the other ${odd} points, on the two long sides, have degree 3: ${odd} / 2 = ${odd / 2} strokes.`
            : `The corners have degree 2 and the points inside degree 4. The other border points have degree 3: ${columns - 2} on each long side and ${rows - 2} on each short side, ${odd} in all, so ${odd} / 2 = ${odd / 2} strokes.`;
      } else if (kind === "prism") {
        const k = rng.int(3, 12);
        vertices = 2 * k;
        words = `two cycles of ${k} vertices, one inside the other, with each vertex of the inner cycle joined to the one beside it on the outer`;
        edges = `[(i, (i + 1) % ${k}) for i in range(${k})] + [(${k} + i, ${k} + (i + 1) % ${k}) for i in range(${k})] + [(i, ${k} + i) for i in range(${k})]`;
        value = k;
        why = `Every vertex has degree 3: two on its cycle and one across. So all ${2 * k} are odd, and it takes ${2 * k} / 2 = ${k} strokes.`;
      } else {
        // A wheel of 7 is written out among the questions.
        const drawn = rng.int(4, 15);
        const k = drawn === 7 ? 16 : drawn;
        vertices = k + 1;
        words = `a wheel: a cycle of ${k} vertices with one more vertex in the middle, joined to all ${k}`;
        edges = `[(i, (i + 1) % ${k}) for i in range(${k})] + [(i, ${k}) for i in range(${k})]`;
        const odd = k % 2 === 1 ? k + 1 : k;
        value = odd / 2;
        why =
          k % 2 === 1
            ? `The ${k} rim vertices have degree 3 and the middle has degree ${k}, all odd: ${odd} / 2 = ${odd / 2} strokes.`
            : `The ${k} rim vertices have degree 3, odd, and the middle has degree ${k}, even: ${k} / 2 = ${odd / 2} strokes.`;
      }
      const check = `(lambda E: max(1, sum(1 for v in range(${vertices}) if sum(v in e for e in E) % 2) // 2))(${edges})`;
      return number(`What is the fewest strokes that draw ${words}, each edge exactly once?`, value, {
        check,
        explanation: why,
        hints: ["Which vertices have odd degree?", "Each stroke has two ends, and every odd vertex must be one."],
      });
    },
  }),
];

export const generators = generated(templates);
