import "server-only";
import { mistakes } from "@/content/algebra";
import { number, output, program, quick, short, slow, word } from "@/content/make";
import { generated, type Generator } from "@/engine/learn/items";
import type { Rng } from "@/engine/review/random";

const lines = (xs: string[]) => xs.join("\n") + "\n";

type Edge = [string, string, number];
type Adjacency = Record<string, Record<string, number>>;

const NAMES = "ABCDEFGH".split("");

/** A connected undirected graph on n lettered vertices: a random tree and `extra` more edges, weights 1 to `top`. */
function randomGraph(rng: Rng, n: number, extra: number, top = 9): Edge[] {
  const names = NAMES.slice(0, n);
  const order = rng.shuffle(names);
  const edges: Edge[] = [];
  const has = (a: string, b: string) => edges.some(([x, y]) => (x === a && y === b) || (x === b && y === a));
  for (let i = 1; i < n; i++) edges.push([order[rng.int(0, i - 1)], order[i], rng.int(1, top)]);
  let tries = 0;
  while (edges.length < n - 1 + extra && tries++ < 100) {
    const [a, b] = [rng.pick(names), rng.pick(names)];
    if (a !== b && !has(a, b)) edges.push([a, b, rng.int(1, top)]);
  }
  return edges
    .map(([a, b, w]) => (a < b ? [a, b, w] : [b, a, w]) as Edge)
    .sort((x, y) => (x[0] + x[1] < y[0] + y[1] ? -1 : 1));
}

function adjacency(edges: readonly Edge[], directed = false): Adjacency {
  const adj: Adjacency = {};
  for (const [a, b] of edges) {
    adj[a] ??= {};
    adj[b] ??= {};
  }
  for (const [a, b, w] of edges) {
    adj[a][b] = w;
    if (!directed) adj[b][a] = w;
  }
  return Object.fromEntries(
    Object.keys(adj)
      .sort()
      .map((v) => [v, adj[v]]),
  );
}

/** Dijkstra's algorithm as the lesson's program runs it, ties going to the earlier name, as Python's heap breaks them. */
function dijkstra(adj: Adjacency, start: string) {
  const dist: Record<string, number> = { [start]: 0 };
  const parent: Record<string, string> = {};
  const settled: string[] = [];
  for (;;) {
    const open = Object.keys(dist).filter((v) => !settled.includes(v));
    if (open.length === 0) break;
    const v = open.sort((a, b) => dist[a] - dist[b] || (a < b ? -1 : 1))[0];
    settled.push(v);
    for (const [w, weight] of Object.entries(adj[v]))
      if (dist[v] + weight < (dist[w] ?? Infinity)) {
        dist[w] = dist[v] + weight;
        parent[w] = v;
      }
  }
  return { dist, parent, settled };
}

/** Kruskal's algorithm over (weight, a, b) in Python's sorted order, joining leader[find(a)] = find(b). */
function kruskal(edges: readonly Edge[]) {
  const leader: Record<string, string> = {};
  for (const [a, b] of edges) {
    leader[a] = a;
    leader[b] = b;
  }
  const find = (v: string): string => (leader[v] === v ? v : find(leader[v]));
  const sorted = [...edges].sort((x, y) => x[2] - y[2] || (x[0] < y[0] ? -1 : x[0] > y[0] ? 1 : x[1] < y[1] ? -1 : 1));
  const kept: Edge[] = [];
  const skipped: Edge[] = [];
  for (const e of sorted) {
    const [ra, rb] = [find(e[0]), find(e[1])];
    if (ra === rb) skipped.push(e);
    else {
      leader[ra] = rb;
      kept.push(e);
    }
  }
  return { kept, skipped, sorted, total: kept.reduce((t, e) => t + e[2], 0) };
}

const shown = (edges: readonly Edge[]) => edges.map(([a, b, w]) => `${a}–${b} of weight ${w}`).join(", ");
const pyEdges = (edges: readonly Edge[]) => `[${edges.map(([a, b, w]) => `("${a}", "${b}", ${w})`).join(", ")}]`;
const pyAdjacency = (adj: Adjacency) =>
  `{${Object.entries(adj)
    .map(
      ([v, ws]) =>
        `"${v}": {${Object.entries(ws)
          .map(([w, x]) => `"${w}": ${x}`)
          .join(", ")}}`,
    )
    .join(", ")}}`;

/** Python: the shortest distance by relaxing every edge again and again, both ways. */
const relaxCheck = (edges: readonly Edge[], start: string, goal: string) =>
  `(lambda es: (lambda d: [d.update({b: min(d[b], d[a] + w), a: min(d[a], d[b] + w)}) for _ in range(len(es)) for a, b, w in es] and d["${goal}"])({v: (0 if v == "${start}" else float("inf")) for e in es for v in e[:2]}))(${pyEdges(edges)})`;

/** Python: Kruskal's total weight, with its own union-find. */
const kruskalCheck = (edges: readonly Edge[]) =>
  `(lambda es: (lambda lead: sum(w for w, a, b in sorted(es) if (lambda ra, rb: ra != rb and lead.__setitem__(ra, rb) is None)((f := lambda v: v if lead[v] == v else f(lead[v]))(a), f(b))))({v: v for e in es for v in e[1:]}))([${edges.map(([a, b, w]) => `(${w}, "${a}", "${b}")`).join(", ")}])`;

/** Python: how many sets union-find ends with. */
const setsCheck = (n: number, pairs: readonly [number, number][]) =>
  `(lambda p: [p.__setitem__((f := lambda x: x if p[x] == x else f(p[x]))(a), f(b)) for a, b in ${JSON.stringify(pairs).replace(/\[(\d+),(\d+)\]/g, "($1, $2)")}] and len({f(x) for x in range(${n})}))(list(range(${n})))`;

const templates: Generator[] = [
  // Dijkstra's algorithm.
  quick({
    id: "ds.dijkstra.dist",
    concept: "ds.dijkstra",
    slot: "dj-run",
    seconds: 60,
    make(rng) {
      for (;;) {
        const n = rng.int(5, 6);
        const edges = randomGraph(rng, n, rng.int(2, 3));
        const adj = adjacency(edges);
        const { dist, parent } = dijkstra(adj, "A");
        const goal = rng.pick(Object.keys(adj).filter((v) => v !== "A" && parent[v] !== "A"));
        if (!goal) continue;
        const value = dist[goal];
        const route = [goal];
        while (route[0] !== "A") route.unshift(parent[route[0]]);
        const direct = adj.A[goal];
        const item = number(
          `An undirected graph has the edges ${shown(edges)}. What is the shortest distance from A to ${goal}?`,
          value,
          {
            check: relaxCheck(edges, "A", goal),
            explanation: `The shortest route is ${route.join(", ")}, of length ${route
              .slice(1)
              .map((v, i) => adj[route[i]][v])
              .join(" + ")} = ${value}. Settling the nearest vertex each time from A finds it.`,
            hints: [
              "Settle the vertex nearest to A, then the next nearest, and so on.",
              "A route with more edges can be shorter.",
            ],
          },
        );
        return {
          ...item,
          wrong: mistakes(
            String(value),
            [direct, value + 1, value - 1, value + 2, Math.min(...edges.map((e) => e[2])) * (route.length - 1)]
              .filter((x): x is number => x !== undefined && x > 0)
              .map(String),
          ),
        };
      }
    },
  }),
  quick({
    id: "ds.dijkstra.order",
    concept: "ds.dijkstra",
    slot: "dj-run",
    seconds: 75,
    make(rng) {
      for (;;) {
        const names = ["s", ...rng.shuffle(["a", "b", "c", "d", "t"]).slice(0, rng.int(3, 4))];
        const edges: Edge[] = [];
        for (let i = 1; i < names.length; i++) edges.push([names[rng.int(0, i - 1)], names[i], rng.int(1, 9)]);
        for (let k = 0; k < 3; k++) {
          const [a, b] = [rng.pick(names), rng.pick(names.slice(1))];
          if (a !== b && !edges.some(([x, y]) => x === a && y === b)) edges.push([a, b, rng.int(1, 9)]);
        }
        const adj = adjacency(edges, true);
        const ordered: Adjacency = Object.fromEntries(names.map((v) => [v, adj[v] ?? {}]));
        const { settled, dist } = dijkstra(ordered, "s");
        if (settled.length !== names.length) continue;
        const byEdges = names.filter((v) => v in dist);
        const byDirect = ["s", ...Object.keys(ordered.s).sort((x, y) => ordered.s[x] - ordered.s[y])];
        const right = settled.join(" ");
        if (right === byEdges.join(" ")) continue;
        const item = output(
          lines([
            "import heapq",
            "",
            `graph = ${pyAdjacency(ordered)}`,
            'dist = {"s": 0}',
            "settled = []",
            'heap = [(0, "s")]',
            "while heap:",
            "    d, v = heapq.heappop(heap)",
            "    if v in settled:",
            "        continue",
            "    settled.append(v)",
            "    for w, weight in graph[v].items():",
            '        if d + weight < dist.get(w, float("inf")):',
            "            dist[w] = d + weight",
            "            heapq.heappush(heap, (dist[w], w))",
            "print(*settled)",
          ]),
          right,
          {
            explanation: `The vertices are settled nearest first: ${settled.map((v) => `${v} at ${dist[v]}`).join(", ")}.`,
            hints: [
              "The heap always gives back the smallest distance.",
              "Track each vertex's best distance as it falls.",
            ],
          },
        );
        return {
          ...item,
          wrong: mistakes(right, [
            byEdges.join(" "),
            [...byDirect, ...names.filter((v) => !byDirect.includes(v))].join(" "),
            ["s", ...[...names.slice(1)].sort()].join(" "),
            ["s", ...[...settled.slice(1)].reverse()].join(" "),
          ]),
        };
      }
    },
  }),
  slow({
    id: "ds.dijkstra.write",
    concept: "ds.dijkstra",
    slot: "dj-run",
    make(rng) {
      const edges = randomGraph(rng, 6, 3);
      const adj = adjacency(edges);
      const { dist } = dijkstra(adj, "A");
      const graph = `graph = ${pyAdjacency(adj)}`;
      if (rng.int(0, 1) === 0) {
        const far = Math.max(...Object.values(dist));
        const who = Object.keys(dist)
          .filter((v) => dist[v] === far)
          .sort()[0];
        return program(
          'The graph is a dictionary of dictionaries of weights, none negative. Define `farthest(graph, start)` that returns the pair `(vertex, distance)` for the vertex reachable from `start` whose shortest distance is largest, the earliest name in alphabetical order on a tie, using Dijkstra\'s algorithm. Then print `farthest(graph, "A")` for the graph in the starter code.',
          {
            fileName: "farthest.py",
            starterCode: lines([
              "import heapq",
              "",
              "",
              "def farthest(graph, start):",
              "    return (start, 0)",
              "",
              "",
              graph,
            ]),
            tests: `def test_examples():
    expect_equal(farthest({"x": {}}, "x"), ("x", 0))
    expect_equal(farthest({"x": {"y": 5, "z": 1}, "y": {}, "z": {"y": 1}}, "x"), ("y", 2))
    expect_equal(farthest({"x": {"y": 2, "z": 2}, "y": {}, "z": {}}, "x"), ("y", 2))


def test_unreachable_left_out():
    expect_equal(farthest({"x": {"y": 1}, "y": {}, "q": {"x": 50}}, "x"), ("y", 1))


def test_program():
    expect_equal(output(), ${JSON.stringify(`('${who}', ${far})\n`)})
`,
          },
          lines([
            "import heapq",
            "",
            "",
            "def farthest(graph, start):",
            "    best = {start: 0}",
            "    done = set()",
            "    waiting = [(0, start)]",
            "    while waiting:",
            "        far, here = heapq.heappop(waiting)",
            "        if here in done:",
            "            continue",
            "        done.add(here)",
            "        for there, cost in graph[here].items():",
            '            if far + cost < best.get(there, float("inf")):',
            "                best[there] = far + cost",
            "                heapq.heappush(waiting, (far + cost, there))",
            "    top = max(best.values())",
            "    return (min(v for v in best if best[v] == top), top)",
            "",
            "",
            graph,
            'print(farthest(graph, "A"))',
          ]),
          [
            "Run Dijkstra's algorithm to find every shortest distance.",
            "Then take the largest, breaking ties by name.",
          ],
        );
      }
      const limit = rng.int(4, 9);
      const near = Object.keys(dist)
        .filter((v) => dist[v] <= limit)
        .sort();
      return program(
        `The graph is a dictionary of dictionaries of weights, none negative. Define \`within(graph, start, limit)\` that returns a sorted list of the vertices whose shortest distance from \`start\` is at most \`limit\`, using Dijkstra's algorithm and stopping once the nearest vertex left is farther than \`limit\`. Then print \`within(graph, "A", ${limit})\` for the graph in the starter code.`,
        {
          fileName: "within.py",
          starterCode: lines([
            "import heapq",
            "",
            "",
            "def within(graph, start, limit):",
            "    return [start]",
            "",
            "",
            graph,
          ]),
          tests: `def test_examples():
    graph = {"x": {"y": 5, "z": 1}, "y": {}, "z": {"y": 1}}
    expect_equal(within(graph, "x", 0), ["x"])
    expect_equal(within(graph, "x", 1), ["x", "z"])
    expect_equal(within(graph, "x", 2), ["x", "y", "z"])


def test_long_line():
    n = 20_000
    line = {k: {k + 1: 1} for k in range(n)}
    line[n] = {}
    expect_equal(len(within(line, 0, 500)), 501)


def test_program():
    expect_equal(output(), ${JSON.stringify(`[${near.map((v) => `'${v}'`).join(", ")}]\n`)})
`,
        },
        lines([
          "import heapq",
          "",
          "",
          "def within(graph, start, limit):",
          "    best = {start: 0}",
          "    done = []",
          "    waiting = [(0, start)]",
          "    while waiting:",
          "        far, here = heapq.heappop(waiting)",
          "        if far > limit:",
          "            break",
          "        if here in best and best[here] < far:",
          "            continue",
          "        if here not in done:",
          "            done.append(here)",
          "        for there, cost in graph[here].items():",
          '            if far + cost < best.get(there, float("inf")):',
          "                best[there] = far + cost",
          "                heapq.heappush(waiting, (far + cost, there))",
          "    return sorted(done)",
          "",
          "",
          graph,
          `print(within(graph, "A", ${limit}))`,
        ]),
        [
          "Settle vertices nearest first, as Dijkstra's algorithm does.",
          "Once the nearest vertex left is farther than the limit, every other one is too.",
        ],
      );
    },
  }),

  // Union–find.
  quick({
    id: "ds.union-find.sets",
    concept: "ds.union-find",
    slot: "uf-uses",
    seconds: 45,
    make(rng) {
      for (;;) {
        const n = rng.int(8, 12);
        const pairs = Array.from(
          { length: rng.int(5, 8) },
          () => [rng.int(0, n - 1), rng.int(0, n - 1)] as [number, number],
        );
        const parent = Array.from({ length: n }, (_, i) => i);
        const find = (x: number): number => (parent[x] === x ? x : find(parent[x]));
        let joins = 0;
        for (const [a, b] of pairs) {
          const [ra, rb] = [find(a), find(b)];
          if (ra !== rb) {
            parent[ra] = rb;
            joins++;
          }
        }
        if (joins === pairs.length) continue;
        const value = new Set(parent.map((_, i) => find(i))).size;
        const item = number(
          `Union–find starts with the elements 0 to ${n - 1}, each in a set of its own, and makes these unions: ${pairs.map(([a, b]) => `(${a}, ${b})`).join(", ")}. How many sets are there at the end?`,
          value,
          {
            check: setsCheck(n, pairs),
            explanation: `${joins} of the ${pairs.length} unions join two different sets, each leaving one set fewer; the others find their two elements already together. So ${n} − ${joins} = ${value} sets remain.`,
            hints: [
              "Each union that joins two different sets leaves one fewer.",
              "Watch for a union whose elements are already together.",
            ],
          },
        );
        return {
          ...item,
          wrong: mistakes(
            String(value),
            [n - pairs.length, value - 1, value + 1, pairs.length].filter((x) => x > 0).map(String),
          ),
        };
      }
    },
  }),
  quick({
    id: "ds.union-find.parent",
    concept: "ds.union-find",
    slot: "uf-ops",
    seconds: 75,
    make(rng) {
      for (;;) {
        const n = rng.int(6, 7);
        const pairs = Array.from({ length: rng.int(4, 5) }, () => {
          const a = rng.int(0, n - 1);
          let b = rng.int(0, n - 1);
          while (b === a) b = rng.int(0, n - 1);
          return [a, b] as [number, number];
        });
        const run = (how: "roots" | "flip" | "direct") => {
          const parent = Array.from({ length: n }, (_, i) => i);
          const find = (x: number): number => (parent[x] === x ? x : find(parent[x]));
          for (const [a, b] of pairs) {
            const [ra, rb] = [find(a), find(b)];
            if (ra === rb) continue;
            if (how === "roots") parent[ra] = rb;
            else if (how === "flip") parent[rb] = ra;
            else parent[a] = b;
          }
          return `[${parent.join(", ")}]`;
        };
        const right = run("roots");
        if (right === run("direct")) continue;
        const item = output(
          lines([
            `parent = list(range(${n}))`,
            "",
            "",
            "def find(x):",
            "    while parent[x] != x:",
            "        x = parent[x]",
            "    return x",
            "",
            "",
            "def union(a, b):",
            "    ra, rb = find(a), find(b)",
            "    if ra != rb:",
            "        parent[ra] = rb",
            "",
            "",
            `for a, b in [${pairs.map(([a, b]) => `(${a}, ${b})`).join(", ")}]:`,
            "    union(a, b)",
            "print(parent)",
          ]),
          right,
          {
            explanation: `Each union finds both roots and, if they differ, sets the first root's parent to the second root. Only roots ever change, so the list ends as ${right}.`,
            hints: ["union changes only the parent of a root.", "Find each root by following parents up."],
          },
        );
        return {
          ...item,
          wrong: mistakes(right, [
            run("direct"),
            run("flip"),
            `[${Array.from({ length: n }, (_, i) => i).join(", ")}]`,
          ]),
        };
      }
    },
  }),
  slow({
    id: "ds.union-find.write",
    concept: "ds.union-find",
    slot: "uf-uses",
    make(rng) {
      const n = rng.int(7, 9);
      const pairs = Array.from({ length: rng.int(5, 7) }, () => {
        const a = rng.int(0, n - 1);
        let b = rng.int(0, n - 1);
        while (b === a) b = rng.int(0, n - 1);
        return [a, b] as [number, number];
      });
      const shownPairs = `[${pairs.map(([a, b]) => `(${a}, ${b})`).join(", ")}]`;
      const parent = Array.from({ length: n }, (_, i) => i);
      const find = (x: number): number => (parent[x] === x ? x : find(parent[x]));
      let first: [number, number] | null = null;
      for (const [a, b] of pairs) {
        const [ra, rb] = [find(a), find(b)];
        if (ra === rb) first ??= [a, b];
        else parent[ra] = rb;
      }
      if (rng.int(0, 1) === 0) {
        const sizes = new Map<number, number>();
        for (let i = 0; i < n; i++) sizes.set(find(i), (sizes.get(find(i)) ?? 0) + 1);
        const sorted = [...sizes.values()].sort((a, b) => b - a);
        return program(
          `Define \`group_sizes(n, pairs)\` that puts the elements 0 to \`n - 1\` in sets, joins the two elements of each pair with union–find, and returns the sizes of the sets, largest first. Then print \`group_sizes(${n}, ${shownPairs})\`.`,
          {
            fileName: "groups.py",
            starterCode: "def group_sizes(n, pairs):\n    return [1] * n\n",
            tests: `import time


def test_examples():
    expect_equal(group_sizes(3, []), [1, 1, 1])
    expect_equal(group_sizes(4, [(0, 1), (2, 3), (1, 0)]), [2, 2])
    expect_equal(group_sizes(5, [(0, 1), (1, 2), (3, 3)]), [3, 1, 1])


def test_long_chain_is_quick():
    n = 100_000
    start = time.perf_counter()
    expect_equal(group_sizes(n, [(k, k + 1) for k in range(n - 1)]), [n])
    expect_equal(time.perf_counter() - start < 2.0, True, "took too long: keep the trees shallow")


def test_program():
    expect_equal(output(), ${JSON.stringify(`[${sorted.join(", ")}]\n`)})
`,
          },
          lines([
            "def group_sizes(n, pairs):",
            "    up = list(range(n))",
            "    count = [1] * n",
            "",
            "    def root(x):",
            "        while up[x] != x:",
            "            up[x] = up[up[x]]",
            "            x = up[x]",
            "        return x",
            "",
            "    for a, b in pairs:",
            "        big, small = root(a), root(b)",
            "        if big == small:",
            "            continue",
            "        if count[big] < count[small]:",
            "            big, small = small, big",
            "        up[small] = big",
            "        count[big] += count[small]",
            "    return sorted((count[x] for x in range(n) if root(x) == x), reverse=True)",
            "",
            "",
            `print(group_sizes(${n}, ${shownPairs}))`,
          ]),
          [
            "Keep a size for each root, and add the sizes when two roots are joined.",
            "At the end, the roots' sizes are the sets' sizes.",
          ],
        );
      }
      return program(
        `Define \`first_cycle(n, edges)\` that takes the edges of a graph on the vertices 0 to \`n - 1\` one at a time and returns the first edge whose ends are already joined by the edges before it, or \`None\` if there is none, using union–find. Then print \`first_cycle(${n}, ${shownPairs})\`.`,
        {
          fileName: "cycle.py",
          starterCode: "def first_cycle(n, edges):\n    return None\n",
          tests: `import time


def test_examples():
    expect_equal(first_cycle(3, [(0, 1), (1, 2), (2, 0)]), (2, 0))
    expect_equal(first_cycle(4, [(0, 1), (2, 3), (1, 2)]), None)
    expect_equal(first_cycle(4, [(0, 1), (1, 0)]), (1, 0))


def test_long_chain_is_quick():
    n = 100_000
    edges = [(k, k + 1) for k in range(n - 1)] + [(0, n - 1)]
    start = time.perf_counter()
    expect_equal(first_cycle(n, edges), (0, n - 1))
    expect_equal(time.perf_counter() - start < 2.0, True, "took too long: keep the trees shallow")


def test_program():
    expect_equal(output(), ${JSON.stringify(`${first ? `(${first[0]}, ${first[1]})` : "None"}\n`)})
`,
        },
        lines([
          "def first_cycle(n, edges):",
          "    up = list(range(n))",
          "",
          "    def root(x):",
          "        while up[x] != x:",
          "            up[x] = up[up[x]]",
          "            x = up[x]",
          "        return x",
          "",
          "    for a, b in edges:",
          "        here, there = root(a), root(b)",
          "        if here == there:",
          "            return (a, b)",
          "        up[here] = there",
          "    return None",
          "",
          "",
          `print(first_cycle(${n}, ${shownPairs}))`,
        ]),
        ["Join the ends of each edge as it comes.", "An edge whose ends already share a root closes a cycle."],
      );
    },
  }),

  // Minimum spanning trees.
  short({
    id: "ds.mst.total",
    concept: "ds.mst",
    slot: "mst-kruskal",
    seconds: 120,
    make(rng) {
      for (;;) {
        const edges = randomGraph(rng, 6, rng.int(3, 4));
        const { kept, skipped, total } = kruskal(edges);
        if (skipped.length < 2) continue;
        return number(
          `What is the total weight of a minimum spanning tree of the undirected graph with edges ${shown(edges)}?`,
          total,
          {
            check: kruskalCheck(edges),
            explanation: `Kruskal's algorithm keeps ${kept.map(([a, b, w]) => `${a}–${b} ${w}`).join(", ")}, skipping any edge whose ends are already joined: ${kept.map((e) => e[2]).join(" + ")} = ${total}.`,
            hints: [
              "Take the edges from lightest to heaviest.",
              "Skip an edge that would close a cycle; stop at five edges.",
            ],
          },
        );
      }
    },
  }),
  quick({
    id: "ds.mst.kruskal",
    concept: "ds.mst",
    slot: "mst-kruskal",
    seconds: 75,
    make(rng) {
      for (;;) {
        const edges = randomGraph(rng, 5, rng.int(2, 3)).map(
          ([a, b, w]) => [a.toLowerCase(), b.toLowerCase(), w] as Edge,
        );
        const { kept, skipped, sorted } = kruskal(edges);
        if (skipped.length === 0) continue;
        const right = kept.map(([a, b]) => a + b).join(" ");
        const item = output(
          lines([
            `edges = [${rng
              .shuffle([...edges])
              .map(([a, b, w]) => `(${w}, "${a}", "${b}")`)
              .join(", ")}]`,
            `leader = {v: v for v in "${[...new Set(edges.flatMap(([a, b]) => [a, b]))].sort().join("")}"}`,
            "",
            "",
            "def find(v):",
            "    while leader[v] != v:",
            "        v = leader[v]",
            "    return v",
            "",
            "",
            "tree = []",
            "for w, a, b in sorted(edges):",
            "    if find(a) != find(b):",
            "        leader[find(a)] = find(b)",
            "        tree.append(a + b)",
            "print(*tree)",
          ]),
          right,
          {
            explanation: `In order of weight, it keeps ${kept.map(([a, b, w]) => `${a + b} ${w}`).join(", ")} and skips ${skipped.map(([a, b, w]) => `${a + b} ${w}`).join(", ")}, whose ends were already joined.`,
            hints: [
              "sorted takes the edges lightest first.",
              "An edge is kept only if its ends have different leaders.",
            ],
          },
        );
        return {
          ...item,
          wrong: mistakes(right, [
            sorted
              .slice(0, kept.length)
              .map(([a, b]) => a + b)
              .join(" "),
            [...kept, skipped[0]].map(([a, b]) => a + b).join(" "),
            [...kept]
              .reverse()
              .map(([a, b]) => a + b)
              .join(" "),
            kept.map(([a, b]) => b + a).join(" "),
          ]),
        };
      }
    },
  }),
  quick({
    id: "ds.mst.cut",
    concept: "ds.mst",
    slot: "mst-cut",
    seconds: 50,
    make(rng) {
      for (;;) {
        const edges = randomGraph(rng, 6, 3);
        const names = [...new Set(edges.flatMap(([a, b]) => [a, b]))].sort();
        const inside = rng.shuffle(names).slice(0, rng.int(2, 3)).sort();
        const crossing = edges.filter(([a, b]) => inside.includes(a) !== inside.includes(b));
        if (crossing.length < 2) continue;
        const lightest = Math.min(...crossing.map((e) => e[2]));
        const best = crossing.filter((e) => e[2] === lightest);
        if (best.length > 1) continue;
        const [a, b] = best[0];
        const joins = inside.includes(a) ? b : a;
        const item = word(
          `Prim's algorithm is growing a tree in the undirected graph with edges ${shown(edges)}. The tree so far holds ${inside.join(", ")}. Which vertex joins it next?`,
          joins,
          {
            check: `min((w, b if a in ${JSON.stringify(inside)} else a) for a, b, w in ${pyEdges(edges)} if (a in ${JSON.stringify(inside)}) != (b in ${JSON.stringify(inside)}))[1]`,
            explanation: `The edges leaving the tree are ${crossing.map(([x, y, w]) => `${x}–${y} ${w}`).join(", ")}. The lightest, ${a}–${b} of weight ${lightest}, brings in ${joins}.`,
            hints: ["Only edges with exactly one end in the tree count.", "Take the lightest of them."],
          },
        );
        return {
          ...item,
          wrong: mistakes(joins, [...names.filter((v) => !inside.includes(v) && v !== joins), ...inside]),
        };
      }
    },
  }),
  slow({
    id: "ds.mst.write",
    concept: "ds.mst",
    slot: "mst-cut",
    make(rng) {
      const edges = randomGraph(rng, 6, 3);
      const { kept, total } = kruskal(edges);
      if (rng.int(0, 1) === 0) {
        const adj = adjacency(edges);
        return program(
          "The graph is connected and undirected, a dictionary of dictionaries of weights. Define `prim_weight(graph)` that returns the total weight of a minimum spanning tree, by Prim's algorithm with a heap, starting from any vertex. Then print `prim_weight(graph)` for the graph in the starter code.",
          {
            fileName: "prim.py",
            starterCode: lines([
              "import heapq",
              "",
              "",
              "def prim_weight(graph):",
              "    return 0",
              "",
              "",
              `graph = ${pyAdjacency(adj)}`,
            ]),
            tests: `import random
import time


def test_examples():
    expect_equal(prim_weight({"x": {}}), 0)
    expect_equal(prim_weight({"x": {"y": 4}, "y": {"x": 4}}), 4)
    triangle = {"x": {"y": 1, "z": 5}, "y": {"x": 1, "z": 2}, "z": {"x": 5, "y": 2}}
    expect_equal(prim_weight(triangle), 3)


def test_large_graph_is_quick():
    rng = random.Random(3)
    n = 3000
    graph = {k: {} for k in range(n)}
    for k in range(1, n):
        j = rng.randrange(k)
        graph[k][j] = graph[j][k] = 1
    for _ in range(20_000):
        a, b = rng.randrange(n), rng.randrange(n)
        if a != b and b not in graph[a]:
            graph[a][b] = graph[b][a] = 2
    start = time.perf_counter()
    expect_equal(prim_weight(graph), n - 1)
    expect_equal(time.perf_counter() - start < 3.0, True, "took too long: use a heap")


def test_program():
    expect_equal(output(), ${JSON.stringify(`${total}\n`)})
`,
          },
          lines([
            "import heapq",
            "",
            "",
            "def prim_weight(graph):",
            "    first = next(iter(graph))",
            "    joined = set()",
            "    waiting = [(0, first)]",
            "    total = 0",
            "    while waiting:",
            "        cost, here = heapq.heappop(waiting)",
            "        if here in joined:",
            "            continue",
            "        joined.add(here)",
            "        total += cost",
            "        for there, edge in graph[here].items():",
            "            if there not in joined:",
            "                heapq.heappush(waiting, (edge, there))",
            "    return total",
            "",
            "",
            `graph = ${pyAdjacency(adj)}`,
            "print(prim_weight(graph))",
          ]),
          [
            "Keep a heap of the edges leaving the tree, each as (weight, vertex).",
            "Pop the lightest; skip it if its vertex is already in the tree.",
          ],
        );
      }
      const heaviest = Math.max(...kept.map((e) => e[2]));
      const numbered = edges.map(([a, b, w]) => `(${w}, ${NAMES.indexOf(a)}, ${NAMES.indexOf(b)})`).join(", ");
      return program(
        `Vertices are numbered 0 to \`n - 1\` and each edge is a triple \`(weight, a, b)\`. Define \`bottleneck(n, edges)\` that returns the weight of the heaviest edge in a minimum spanning tree of the connected graph, by Kruskal's algorithm with union–find. Then print \`bottleneck(6, [${numbered}])\`.`,
        {
          fileName: "bottleneck.py",
          starterCode: "def bottleneck(n, edges):\n    return 0\n",
          tests: `def test_examples():
    expect_equal(bottleneck(2, [(7, 0, 1)]), 7)
    expect_equal(bottleneck(3, [(1, 0, 1), (9, 0, 2), (4, 1, 2)]), 4)
    expect_equal(bottleneck(4, [(5, 0, 1), (5, 1, 2), (1, 2, 3), (8, 0, 3)]), 5)


def test_skips_cycles():
    expect_equal(bottleneck(3, [(1, 0, 1), (2, 1, 0), (3, 0, 1), (6, 1, 2)]), 6)


def test_program():
    expect_equal(output(), ${JSON.stringify(`${heaviest}\n`)})
`,
        },
        lines([
          "def bottleneck(n, edges):",
          "    up = list(range(n))",
          "",
          "    def root(x):",
          "        while up[x] != x:",
          "            up[x] = up[up[x]]",
          "            x = up[x]",
          "        return x",
          "",
          "    heaviest = 0",
          "    for cost, a, b in sorted(edges):",
          "        ra, rb = root(a), root(b)",
          "        if ra != rb:",
          "            up[ra] = rb",
          "            heaviest = cost",
          "    return heaviest",
          "",
          "",
          `print(bottleneck(6, [${numbered}]))`,
        ]),
        ["Kruskal's algorithm keeps edges in order of weight.", "The last edge it keeps is the heaviest in the tree."],
      );
    },
  }),
];

export const generators = generated(templates);
