/**
 * What the weighted-graph visual shows, worked out here so that the tests
 * can hold it against real Python (tests/unit/viz-dsa.test.ts): one small
 * graph with weights on its edges, and three greedy algorithms run on it
 * a step at a time. Dijkstra's algorithm settles the nearest vertex not yet
 * settled; Prim's algorithm adds the vertex joined to the tree by the
 * lightest edge; Kruskal's algorithm takes the edges from lightest to
 * heaviest, skipping any that would close a cycle.
 */

export const VERTICES = ["A", "B", "C", "D", "E", "F"] as const;
export type Vertex = (typeof VERTICES)[number];

/** Where each vertex is drawn, in a 400 by 200 box. */
export const POSITIONS: Record<Vertex, [number, number]> = {
  A: [40, 100],
  B: [150, 40],
  C: [150, 160],
  D: [260, 40],
  E: [260, 160],
  F: [360, 100],
};

export type Edge = readonly [Vertex, Vertex, number];

/** The edges and their weights; the graph is undirected. */
export const EDGES: readonly Edge[] = [
  ["A", "B", 4],
  ["A", "C", 2],
  ["B", "C", 1],
  ["B", "D", 5],
  ["C", "D", 8],
  ["C", "E", 7],
  ["D", "E", 2],
  ["D", "F", 6],
  ["E", "F", 3],
];

export type Algorithm = "Dijkstra from A" | "Prim from A" | "Kruskal";
export const ALGORITHMS: Algorithm[] = ["Dijkstra from A", "Prim from A", "Kruskal"];

/** One moment of a run: what has been decided, the best known values, and the edges chosen. */
export type Frame = {
  /** Vertices settled (Dijkstra) or in the tree (Prim), in the order they were taken. */
  taken: Vertex[];
  /** Dijkstra: the best distance known; Prim: the lightest edge joining the tree. Missing means none yet. */
  best: Partial<Record<Vertex, number>>;
  /** The edges chosen so far: the tree of shortest paths, or the spanning tree. */
  tree: Edge[];
  /** Kruskal: the edges skipped because they would close a cycle. */
  skipped: Edge[];
  /** The edge looked at in this step, if any. */
  looked: Edge | null;
  /** What happened in this step, in words. */
  note: string;
};

const neighbours = (v: Vertex): [Vertex, number][] =>
  EDGES.flatMap(([a, b, w]) => (a === v ? [[b, w]] : b === v ? [[a, w]] : [])) as [Vertex, number][];

const edgeOf = (a: Vertex, b: Vertex): Edge => EDGES.find(([x, y]) => (x === a && y === b) || (x === b && y === a))!;

/** The nearest vertex not yet taken, ties to the earlier letter. */
function nearest(best: Partial<Record<Vertex, number>>, taken: Vertex[]): Vertex | null {
  let pick: Vertex | null = null;
  for (const v of VERTICES) {
    const d = best[v];
    if (d === undefined || taken.includes(v)) continue;
    if (pick === null || d < best[pick]!) pick = v;
  }
  return pick;
}

/** Dijkstra's algorithm and Prim's differ only in what they keep for each vertex: a distance, or an edge's weight. */
function grow(prim: boolean): Frame[] {
  const best: Partial<Record<Vertex, number>> = { A: 0 };
  const via: Partial<Record<Vertex, Vertex>> = {};
  const taken: Vertex[] = [];
  const frames: Frame[] = [
    {
      taken: [],
      best: { ...best },
      tree: [],
      skipped: [],
      looked: null,
      note: prim ? "A starts the tree, with nothing else in it yet." : "A is at distance 0, and nothing else is known.",
    },
  ];
  for (;;) {
    const v = nearest(best, taken);
    if (v === null) break;
    taken.push(v);
    const changed: string[] = [];
    for (const [w, weight] of neighbours(v)) {
      if (taken.includes(w)) continue;
      const offer = prim ? weight : best[v]! + weight;
      if (best[w] === undefined || offer < best[w]!) {
        best[w] = offer;
        via[w] = v;
        changed.push(`${w} to ${offer}`);
      }
    }
    const tree = taken.filter((u) => via[u] !== undefined).map((u) => edgeOf(via[u]!, u));
    const how =
      v === "A"
        ? prim
          ? "A goes in first"
          : "A is settled at 0"
        : prim
          ? `${v} joins the tree by its lightest edge, from ${via[v]}, of weight ${best[v]}`
          : `${v} is the nearest vertex not yet settled, at ${best[v]}, reached from ${via[v]}`;
    frames.push({
      taken: [...taken],
      best: { ...best },
      tree,
      skipped: [],
      looked: via[v] ? edgeOf(via[v]!, v) : null,
      note: `${how}.${changed.length ? ` That lowers ${changed.join(", ")}.` : ""}`,
    });
  }
  return frames;
}

function kruskal(): Frame[] {
  const sorted = [...EDGES].sort((x, y) => x[2] - y[2]);
  const leader = new Map<Vertex, Vertex>(VERTICES.map((v) => [v, v]));
  const find = (v: Vertex): Vertex => (leader.get(v) === v ? v : find(leader.get(v)!));
  const tree: Edge[] = [];
  const skipped: Edge[] = [];
  const frames: Frame[] = [
    {
      taken: [],
      best: {},
      tree: [],
      skipped: [],
      looked: null,
      note: "Every vertex starts in a set of its own, and the edges are taken from lightest to heaviest.",
    },
  ];
  for (const edge of sorted) {
    const [a, b, w] = edge;
    const [ra, rb] = [find(a), find(b)];
    if (ra === rb) skipped.push(edge);
    else {
      leader.set(ra, rb);
      tree.push(edge);
    }
    frames.push({
      taken: [],
      best: {},
      tree: [...tree],
      skipped: [...skipped],
      looked: edge,
      note:
        ra === rb
          ? `${a}–${b}, weight ${w}: ${a} and ${b} are already joined, so it would close a cycle, and is skipped.`
          : `${a}–${b}, weight ${w}: ${a} and ${b} are in different sets, so it joins them.`,
    });
  }
  return frames;
}

export function weightedFrames(algorithm: Algorithm): Frame[] {
  return algorithm === "Kruskal" ? kruskal() : grow(algorithm === "Prim from A");
}

const GRAPH_LINE = `graph = {${VERTICES.map(
  (v) =>
    `"${v}": {${neighbours(v)
      .map(([w, weight]) => `"${w}": ${weight}`)
      .join(", ")}}`,
).join(", ")}}`;

/** The program a run stands for. Dijkstra prints the settling order and distances; the others the tree and its weight. */
export function weightedProgram(algorithm: Algorithm): string[] {
  if (algorithm === "Kruskal") {
    return [
      `edges = [${EDGES.map(([a, b, w]) => `(${w}, "${a}", "${b}")`).join(", ")}]`,
      `leader = {v: v for v in "${VERTICES.join("")}"}`,
      "",
      "",
      "def find(v):",
      "    while leader[v] != v:",
      "        v = leader[v]",
      "    return v",
      "",
      "",
      "tree = []",
      "for w, a, b in sorted(edges, key=lambda e: e[0]):",
      "    if find(a) != find(b):",
      "        leader[find(a)] = find(b)",
      "        tree.append(a + b)",
      "print(*tree, sum(w for w, a, b in edges if a + b in tree))",
    ];
  }
  const prim = algorithm === "Prim from A";
  return [
    "import heapq",
    "",
    GRAPH_LINE,
    'best = {"A": 0}',
    "taken = []",
    'heap = [(0, "A")]',
    "while heap:",
    "    d, v = heapq.heappop(heap)",
    "    if v in taken:",
    "        continue",
    "    taken.append(v)",
    "    for w, weight in graph[v].items():",
    `        offer = ${prim ? "weight" : "d + weight"}`,
    '        if w not in taken and offer < best.get(w, float("inf")):',
    "            best[w] = offer",
    "            heapq.heappush(heap, (offer, w))",
    prim ? "print(*taken, sum(best.values()))" : 'print(*taken, *[f"{v}={best[v]}" for v in sorted(best)])',
  ];
}

/** What the program prints, from the last frame. */
export function weightedPrinted(algorithm: Algorithm): string {
  const frames = weightedFrames(algorithm);
  const last = frames[frames.length - 1];
  if (algorithm === "Kruskal")
    return `${last.tree.map(([a, b]) => a + b).join(" ")} ${last.tree.reduce((t, e) => t + e[2], 0)}\n`;
  if (algorithm === "Prim from A")
    return `${last.taken.join(" ")} ${Object.values(last.best).reduce((t, w) => t + (w ?? 0), 0)}\n`;
  return `${last.taken.join(" ")} ${[...VERTICES].map((v) => `${v}=${last.best[v]}`).join(" ")}\n`;
}
