import "server-only";
import { mistakes } from "@/content/algebra";
import { number, output, program, quick, short, slow } from "@/content/make";
import { generated, type Generator } from "@/engine/learn/items";
import type { Rng } from "@/engine/review/random";

const lines = (xs: string[]) => xs.join("\n") + "\n";

type Graph = Record<string, string[]>;

const LETTERS = "abcdefghjkmnpqrstuvwxyz".split("");

/** A connected graph on n lettered vertices: a random tree and `extra` more edges, each list in alphabetical order. */
function randomGraph(rng: Rng, n: number, extra: number): Graph {
  const names = rng.shuffle(LETTERS).slice(0, n);
  const edges = new Set<string>();
  const key = (a: string, b: string) => (a < b ? `${a}${b}` : `${b}${a}`);
  for (let i = 1; i < n; i++) edges.add(key(names[i], names[rng.int(0, i - 1)]));
  let tries = 0;
  while (edges.size < n - 1 + extra && tries++ < 100) {
    const [a, b] = [rng.pick(names), rng.pick(names)];
    if (a !== b) edges.add(key(a, b));
  }
  const graph: Graph = {};
  for (const v of [...names].sort()) graph[v] = [];
  for (const e of edges) {
    graph[e[0]].push(e[1]);
    graph[e[1]].push(e[0]);
  }
  for (const v of Object.keys(graph)) graph[v].sort();
  return graph;
}

/** A graph as Python writes it: {"a": ["b"], "b": ["a"]}. */
const literal = (graph: Graph) =>
  `{${Object.entries(graph)
    .map(([v, ws]) => `"${v}": [${ws.map((w) => `"${w}"`).join(", ")}]`)
    .join(", ")}}`;

const listed = (xs: string[]) => `[${xs.map((x) => `'${x}'`).join(", ")}]`;

function bfsDist(graph: Graph, start: string): Record<string, number> {
  const dist: Record<string, number> = { [start]: 0 };
  const line = [start];
  while (line.length > 0) {
    const v = line.shift()!;
    for (const w of graph[v])
      if (!(w in dist)) {
        dist[w] = dist[v] + 1;
        line.push(w);
      }
  }
  return dist;
}

const bfsOrder = (graph: Graph, start: string) => Object.keys(bfsDist(graph, start));

function dfsOrder(graph: Graph, start: string, seen = new Set<string>(), order: string[] = []): string[] {
  seen.add(start);
  order.push(start);
  for (const w of graph[start]) if (!seen.has(w)) dfsOrder(graph, w, seen, order);
  return order;
}

/** A stack search that pushes neighbours in the order listed, so takes them last first. */
function stackOrder(graph: Graph, start: string): string[] {
  const stack = [start];
  const order: string[] = [];
  while (stack.length > 0) {
    const v = stack.pop()!;
    if (order.includes(v)) continue;
    order.push(v);
    for (const w of graph[v]) if (!order.includes(w)) stack.push(w);
  }
  return order;
}

const reversed = (graph: Graph): Graph =>
  Object.fromEntries(Object.entries(graph).map(([v, ws]) => [v, [...ws].reverse()]));

/** A maze of open cells and walls, its top left and bottom right open and joined; the fewest moves between them. */
function maze(rng: Rng): { rows: string[]; moves: number } {
  for (;;) {
    const h = rng.int(4, 5);
    const w = rng.int(6, 7);
    const cells: string[][] = Array.from({ length: h }, (_, r) =>
      Array.from({ length: w }, (_, c) =>
        (r === 0 && c === 0) || (r === h - 1 && c === w - 1) || rng.int(0, 9) >= 3 ? "." : "#",
      ),
    );
    cells[0][0] = "S";
    cells[h - 1][w - 1] = "T";
    const dist = new Map<string, number>([["0,0", 0]]);
    const line: [number, number][] = [[0, 0]];
    while (line.length > 0) {
      const [r, c] = line.shift()!;
      for (const [nr, nc] of [
        [r + 1, c],
        [r - 1, c],
        [r, c + 1],
        [r, c - 1],
      ]) {
        if (nr < 0 || nr >= h || nc < 0 || nc >= w || cells[nr][nc] === "#" || dist.has(`${nr},${nc}`)) continue;
        dist.set(`${nr},${nc}`, dist.get(`${r},${c}`)! + 1);
        line.push([nr, nc]);
      }
    }
    const moves = dist.get(`${h - 1},${w - 1}`);
    // A maze worth searching: T reachable, but not by the straightest way.
    if (moves !== undefined && moves > h + w - 2) return { rows: cells.map((row) => row.join("")), moves };
  }
}

/** Numbered vertices in a few pieces: the edges, and how many components there are. */
function pieces(rng: Rng): { n: number; edges: [number, number][]; count: number } {
  const n = rng.int(7, 10);
  const order = rng.shuffle(Array.from({ length: n }, (_, i) => i + 1));
  const count = rng.int(2, 4);
  // Cut the shuffled vertices into `count` groups, and join each group into a tree, sometimes with one more edge.
  const cuts = rng
    .shuffle(Array.from({ length: n - 1 }, (_, i) => i + 1))
    .slice(0, count - 1)
    .sort((a, b) => a - b);
  const groups = [0, ...cuts, n].slice(1).map((end, i, ends) => order.slice(i === 0 ? 0 : ends[i - 1], end));
  const edges: [number, number][] = [];
  for (const g of groups) {
    for (let i = 1; i < g.length; i++) edges.push([g[rng.int(0, i - 1)], g[i]]);
    if (g.length >= 3 && rng.int(0, 1) === 0) edges.push([g[0], g[g.length - 1]]);
  }
  return { n, edges: rng.shuffle(edges).map(([a, b]) => (a < b ? [a, b] : [b, a])), count };
}

/** A directed graph with no cycle on n lettered vertices: each edge goes from earlier to later in a hidden order; vertices and lists alphabetical. */
function randomDag(rng: Rng, n: number, edges: number): Graph {
  const hidden = rng.shuffle(LETTERS).slice(0, n);
  const chosen = new Set<string>();
  let tries = 0;
  while (chosen.size < edges && tries++ < 200) {
    const i = rng.int(0, n - 2);
    chosen.add(`${hidden[i]}${hidden[rng.int(i + 1, n - 1)]}`);
  }
  const graph: Graph = {};
  for (const v of [...hidden].sort()) graph[v] = [];
  for (const e of chosen) graph[e[0]].push(e[1]);
  for (const v of Object.keys(graph)) graph[v].sort();
  return graph;
}

const edgesOf = (graph: Graph) => Object.entries(graph).flatMap(([v, ws]) => ws.map((w) => [v, w] as const));
const arrows = (graph: Graph) => edgesOf(graph).map(([v, w]) => `${v} → ${w}`);

/** Kahn's algorithm, serving ready vertices from a queue, or from a stack when `lifo`. */
function kahnOrder(graph: Graph, lifo = false): string[] {
  const count: Record<string, number> = Object.fromEntries(Object.keys(graph).map((v) => [v, 0]));
  for (const [, w] of edgesOf(graph)) count[w]++;
  const ready = Object.keys(graph).filter((v) => count[v] === 0);
  const order: string[] = [];
  while (ready.length > 0) {
    const v = lifo ? ready.pop()! : ready.shift()!;
    order.push(v);
    for (const w of graph[v]) if (--count[w] === 0) ready.push(w);
  }
  return order;
}

/** Depth-first finishing order over the vertices in the dictionary's order, reversed. */
function finishOrder(graph: Graph): string[] {
  const done: string[] = [];
  const visit = (v: string) => {
    if (done.includes(v)) return;
    for (const w of graph[v]) visit(w);
    done.push(v);
  };
  for (const v of Object.keys(graph)) visit(v);
  return done.reverse();
}

/** The day each task can run, all tasks taking a day: one more than the latest day of what it waits for. */
function daysOf(graph: Graph): Record<string, number> {
  const day: Record<string, number> = {};
  for (const v of kahnOrder(graph)) {
    day[v] ??= 1;
    for (const w of graph[v]) day[w] = Math.max(day[w] ?? 1, day[v] + 1);
  }
  return day;
}

const templates: Generator[] = [
  // Breadth first.
  quick({
    id: "ds.bfs.order",
    concept: "ds.bfs",
    slot: "bf-order",
    seconds: 60,
    make(rng) {
      const graph = randomGraph(rng, 6, rng.int(1, 2));
      const start = rng.pick(Object.keys(graph));
      const right = bfsOrder(graph, start);
      const item = output(
        lines([
          "from collections import deque",
          "",
          `graph = ${literal(graph)}`,
          `seen = {"${start}"}`,
          `line = deque(["${start}"])`,
          "order = []",
          "while line:",
          "    v = line.popleft()",
          "    order.append(v)",
          "    for w in graph[v]:",
          "        if w not in seen:",
          "            seen.add(w)",
          "            line.append(w)",
          "print(order)",
        ]),
        listed(right),
        {
          explanation: `Vertices leave the queue in the order they joined: ${start}, then its neighbours, then theirs, a layer at a time, giving ${right.join(", ")}.`,
          hints: ["Keep the queue written down, front on the left.", "Neighbours join in the order their list gives."],
        },
      );
      const wrong = [
        dfsOrder(graph, start),
        bfsOrder(reversed(graph), start),
        [...right].sort(),
        stackOrder(graph, start),
      ];
      return { ...item, wrong: mistakes(listed(right), wrong.map(listed)) };
    },
  }),
  quick({
    id: "ds.bfs.dist",
    concept: "ds.bfs",
    slot: "bf-dist",
    seconds: 60,
    make(rng) {
      const graph = randomGraph(rng, rng.int(6, 7), rng.int(1, 3));
      const names = Object.keys(graph);
      const start = rng.pick(names);
      const dist = bfsDist(graph, start);
      const far = names.filter((v) => dist[v] >= 2);
      const goal = far.length > 0 ? rng.pick(far) : names.find((v) => v !== start)!;
      const d = dist[goal];
      const item = number(
        `A program keeps a graph as the adjacency list \`${literal(graph)}\`. How many edges does a shortest path from \`${start}\` to \`${goal}\` have?`,
        d,
        {
          check: `(lambda g, s, t: next(d for d in range(len(g) + 1) if t in (lambda f: f(f, {s}, d))(lambda f, seen, k: seen if k == 0 else f(f, seen | {w for v in seen for w in g[v]}, k - 1))))(${literal(graph)}, "${start}", "${goal}")`,
          explanation: `Going out from \`${start}\` a layer at a time, \`${goal}\` is first reached in layer ${d}, so a shortest path has ${d} ${d === 1 ? "edge" : "edges"}.`,
          hints: ["List the vertices one edge from the start, then two, and so on.", "Count edges, not vertices."],
        },
      );
      return { ...item, wrong: mistakes(String(d), [d + 1, d - 1, names.length - 1, d + 2].map(String)) };
    },
  }),
  short({
    id: "ds.bfs.grid",
    concept: "ds.bfs",
    slot: "bf-dist",
    seconds: 150,
    make(rng) {
      const { rows, moves } = maze(rng);
      return output(
        lines([
          "from collections import deque",
          "",
          "maze = [",
          ...rows.map((row) => `    "${row}",`),
          "]",
          "rows, cols = len(maze), len(maze[0])",
          "dist = {(0, 0): 0}",
          "line = deque([(0, 0)])",
          "while line:",
          "    r, c = line.popleft()",
          "    for nr, nc in [(r + 1, c), (r - 1, c), (r, c + 1), (r, c - 1)]:",
          '        if 0 <= nr < rows and 0 <= nc < cols and maze[nr][nc] != "#" and (nr, nc) not in dist:',
          "            dist[(nr, nc)] = dist[(r, c)] + 1",
          "            line.append((nr, nc))",
          "print(dist[(rows - 1, cols - 1)])",
        ]),
        String(moves),
        {
          explanation: `The search spreads from S a move at a time, round the walls, and first reaches T after ${moves} moves, ${moves - (rows.length + rows[0].length - 2)} more than a maze with no walls would need.`,
          hints: [
            "The program prints the fewest moves from the top left to the bottom right.",
            "Mark each open cell with its distance, spreading out from S.",
          ],
        },
      );
    },
  }),

  // Depth first.
  quick({
    id: "ds.dfs.order",
    concept: "ds.dfs",
    slot: "df-order",
    seconds: 60,
    make(rng) {
      const graph = randomGraph(rng, 6, rng.int(1, 2));
      const start = rng.pick(Object.keys(graph));
      const right = dfsOrder(graph, start);
      const item = output(
        lines([
          "def dfs(graph, v, seen, order):",
          "    seen.add(v)",
          "    order.append(v)",
          "    for w in graph[v]:",
          "        if w not in seen:",
          "            dfs(graph, w, seen, order)",
          "    return order",
          "",
          "",
          `graph = ${literal(graph)}`,
          `print(dfs(graph, "${start}", set(), []))`,
        ]),
        listed(right),
        {
          explanation: `From ${start} the search follows the first neighbour not yet seen each time, as far as it can, and backs up only when a vertex has nothing new: ${right.join(", ")}.`,
          hints: [
            "Follow the first unseen neighbour each time.",
            "When a vertex has nothing new, go back to the vertex before it.",
          ],
        },
      );
      const wrong = [
        bfsOrder(graph, start),
        stackOrder(graph, start),
        dfsOrder(reversed(graph), start),
        [...right].sort(),
      ];
      return { ...item, wrong: mistakes(listed(right), wrong.map(listed)) };
    },
  }),
  quick({
    id: "ds.dfs.components",
    concept: "ds.dfs",
    slot: "df-components",
    seconds: 60,
    make(rng) {
      const { n, edges, count } = pieces(rng);
      const python = `[${edges.map(([a, b]) => `(${a}, ${b})`).join(", ")}]`;
      const item = number(
        `A graph has vertices 1 to ${n} and edges ${edges.map(([a, b]) => `$${a}$–$${b}$`).join(", ")}. How many connected components does it have?`,
        count,
        {
          check: `(lambda n, E: len({min((lambda f: f(f, {v}))(lambda f, s: (lambda t: s if t == s else f(f, t))(s | {b for a, b in E if a in s} | {a for a, b in E if b in s}))) for v in range(1, n + 1)}))(${n}, ${python})`,
          explanation: `Following edges from each vertex not yet reached splits the ${n} vertices into ${count} groups, with no edge between any two of them: ${count} components. A vertex with no edges would be a component by itself.`,
          hints: [
            "Group the vertices joined by paths.",
            "A search from a vertex not yet seen finds one whole component.",
          ],
        },
      );
      return {
        ...item,
        wrong: mistakes(String(count), [count + 1, count - 1, n - edges.length, edges.length].map(String)),
      };
    },
  }),
  slow({
    id: "ds.dfs.write",
    concept: "ds.dfs",
    slot: "df-components",
    make(rng) {
      if (rng.int(0, 1) === 0) {
        const left = randomGraph(rng, rng.int(3, 4), 1);
        const used = new Set(Object.keys(left));
        const rest = LETTERS.filter((x) => !used.has(x));
        const right = randomGraph(rng, 3, 0);
        // Rename the second piece onto letters the first does not use.
        const names = Object.keys(right);
        const to = Object.fromEntries(names.map((v, i) => [v, rest[i]]));
        const graph: Graph = { ...left };
        for (const v of names) graph[to[v]] = right[v].map((w) => to[w]);
        const ordered: Graph = Object.fromEntries(
          Object.keys(graph)
            .sort()
            .map((v) => [v, graph[v]]),
        );
        const start = rng.pick(Object.keys(ordered));
        const reached = Object.keys(bfsDist(ordered, start)).sort();
        return program(
          `Define \`reachable(graph, start)\` that returns the set of vertices joined to \`start\` by a path in the graph \`graph\`, an adjacency list, \`start\` included. It must cope with a path of 20,000 vertices, too deep for recursion. Then print \`sorted(reachable(${literal(ordered)}, "${start}"))\`.`,
          {
            fileName: "reachable.py",
            starterCode: "def reachable(graph, start):\n    return {start}\n",
            tests: `def test_examples():\n    expect_equal(reachable({1: []}, 1), {1})\n    expect_equal(reachable({1: [2], 2: [1, 3], 3: [2], 4: []}, 1), {1, 2, 3})\n    expect_equal(reachable({1: [2], 2: [1, 3], 3: [2], 4: []}, 4), {4})\n\n\ndef test_a_cycle():\n    expect_equal(reachable({1: [2, 3], 2: [1, 3], 3: [1, 2]}, 2), {1, 2, 3})\n\n\ndef test_deep():\n    n = 20_000\n    graph = {v: [w for w in (v - 1, v + 1) if 0 <= w < n] for v in range(n)}\n    expect_equal(len(reachable(graph, 0)), n)\n\n\ndef test_program():\n    expect_equal(output(), ${JSON.stringify(`${listed(reached)}\n`)})\n`,
          },
          `def reachable(graph, start):\n    found = {start}\n    todo = [start]\n    while todo:\n        node = todo.pop()\n        for nxt in graph[node]:\n            if nxt not in found:\n                found.add(nxt)\n                todo.append(nxt)\n    return found\n\n\nprint(sorted(reachable(${literal(ordered)}, "${start}")))\n`,
          [
            "Keep a set of vertices found and a list of vertices still to explore.",
            "Use the list as a stack: pop a vertex, and push its neighbours not yet found.",
          ],
        );
      }
      const n = rng.int(5, 7);
      const tree = randomGraph(rng, n, 0);
      const cyclic = rng.int(0, 1) === 0;
      const graph = cyclic ? randomGraph(rng, n, 1) : tree;
      const edges = Object.values(graph).reduce((t, ws) => t + ws.length, 0) / 2;
      const answer = edges > n - 1;
      return program(
        `Define \`has_cycle(graph)\` that returns whether the graph \`graph\`, an adjacency list with no edge from a vertex to itself and at most one edge between two vertices, has a cycle. It may be in several pieces, and it must cope with a path of 20,000 vertices, too deep for recursion. Then print \`has_cycle(${literal(graph)})\`.`,
        {
          fileName: "cycle.py",
          starterCode: "def has_cycle(graph):\n    return False\n",
          tests: `def test_trees():\n    expect_equal(has_cycle({1: []}), False)\n    expect_equal(has_cycle({1: [2], 2: [1]}), False)\n    expect_equal(has_cycle({1: [2, 3, 4], 2: [1], 3: [1], 4: [1]}), False)\n\n\ndef test_cycles():\n    expect_equal(has_cycle({1: [2, 3], 2: [1, 3], 3: [1, 2]}), True)\n    expect_equal(has_cycle({1: [2, 4], 2: [1, 3], 3: [2, 4], 4: [3, 1]}), True)\n\n\ndef test_pieces():\n    expect_equal(has_cycle({1: [2], 2: [1], 3: [4], 4: [3], 5: []}), False)\n    expect_equal(has_cycle({1: [2], 2: [1], 3: [4, 5], 4: [3, 5], 5: [3, 4]}), True)\n\n\ndef test_deep():\n    n = 20_000\n    graph = {v: [w for w in (v - 1, v + 1) if 0 <= w < n] for v in range(n)}\n    expect_equal(has_cycle(graph), False)\n    graph[0].append(n - 1)\n    graph[n - 1].append(0)\n    expect_equal(has_cycle(graph), True)\n\n\ndef test_program():\n    expect_equal(output(), ${JSON.stringify(`${answer ? "True" : "False"}\n`)})\n`,
        },
        `def has_cycle(graph):\n    found = set()\n    for first in graph:\n        if first in found:\n            continue\n        found.add(first)\n        todo = [(first, None)]\n        while todo:\n            node, came = todo.pop()\n            for nxt in graph[node]:\n                if nxt == came:\n                    continue\n                if nxt in found:\n                    return True\n                found.add(nxt)\n                todo.append((nxt, node))\n    return False\n\n\nprint(has_cycle(${literal(graph)}))\n`,
        [
          "Search each piece, remembering the vertex you came from.",
          "Meeting a vertex already found, other than the one you came from, means a second way to it: a cycle.",
        ],
      );
    },
  }),

  // Topological order.
  quick({
    id: "ds.topological-sort.kahn",
    concept: "ds.topological-sort",
    slot: "topo-kahn",
    seconds: 90,
    make(rng) {
      for (;;) {
        const graph = randomDag(rng, rng.int(5, 6), rng.int(5, 7));
        const order = kahnOrder(graph);
        const sources = Object.keys(graph).filter((v) => !edgesOf(graph).some(([, w]) => w === v));
        if (sources.length < 2 || order.join("") === Object.keys(graph).join("")) continue;
        const right = order.join(" ");
        const item = output(
          lines([
            "from collections import deque",
            "",
            `after = ${literal(graph)}`,
            "count = {v: 0 for v in after}",
            "for v in after:",
            "    for w in after[v]:",
            "        count[w] += 1",
            "ready = deque(v for v in after if count[v] == 0)",
            "order = []",
            "while ready:",
            "    v = ready.popleft()",
            "    order.append(v)",
            "    for w in after[v]:",
            "        count[w] -= 1",
            "        if count[w] == 0:",
            "            ready.append(w)",
            "print(*order)",
          ]),
          right,
          {
            explanation: `${sources.join(" and ")} have no edges coming in, so they start the queue, in the dictionary's order. Each vertex taken from the queue strikes out its edges, and a vertex joins the queue when its last edge in is struck out: ${right}.`,
            hints: [
              "Count the edges coming into each vertex first.",
              "The queue serves vertices in the order they joined it.",
            ],
          },
        );
        return {
          ...item,
          wrong: mistakes(right, [
            kahnOrder(graph, true).join(" "),
            finishOrder(graph).join(" "),
            Object.keys(graph).join(" "),
            [...order].reverse().join(" "),
          ]),
        };
      }
    },
  }),
  quick({
    id: "ds.topological-sort.check",
    concept: "ds.topological-sort",
    slot: "topo-dfs",
    seconds: 50,
    make(rng) {
      for (;;) {
        const graph = randomDag(rng, rng.int(5, 6), rng.int(5, 7));
        const edges = edgesOf(graph);
        const order = rng.shuffle(Object.keys(graph));
        const back = edges.filter(([v, w]) => order.indexOf(v) > order.indexOf(w));
        if (back.length < 1 || back.length === edges.length) continue;
        const value = back.length;
        const item = number(
          `A directed graph has the edges ${arrows(graph).join(", ")}. Its vertices are listed in the order ${order.join(", ")}. How many edges point backwards, from a vertex later in the list to one earlier?`,
          value,
          {
            check: `sum(${JSON.stringify(order.join(""))}.index(x) > ${JSON.stringify(order.join(""))}.index(y) for x, y in ${JSON.stringify(edges.map(([v, w]) => v + w))})`,
            explanation: `${back.map(([v, w]) => `${v} → ${w}`).join(", ")} ${value === 1 ? "points" : "point"} backwards, so the list is not a topological order: ${value} of the ${edges.length} edges.`,
            hints: ["Take each edge in turn.", "Does its first vertex come before its second in the list?"],
          },
        );
        return {
          ...item,
          wrong: mistakes(
            String(value),
            [value + 1, value - 1, edges.length - value, order.length].filter((x) => x >= 0).map(String),
          ),
        };
      }
    },
  }),
  short({
    id: "ds.topological-sort.days",
    concept: "ds.topological-sort",
    slot: "topo-kahn",
    seconds: 100,
    make(rng) {
      for (;;) {
        const graph = randomDag(rng, rng.int(6, 7), rng.int(6, 8));
        const day = daysOf(graph);
        const value = Math.max(...Object.values(day));
        if (value < 3) continue;
        const byDay = Array.from({ length: value }, (_, d) =>
          Object.keys(graph)
            .filter((v) => day[v] === d + 1)
            .join(", "),
        );
        return number(
          `Tasks ${Object.keys(graph).join(", ")} each take a day, and a task can start once every task it waits for is done; any number of tasks can run on the same day. An edge u → v says v waits for u: ${arrows(graph).join(", ")}. What is the fewest days all the tasks take?`,
          value,
          {
            check: `(lambda after: (lambda f: max(f(f, v) for v in after))(lambda f, v: 1 + max((f(f, w) for w in after[v]), default=0)))(${literal(graph)})`,
            explanation: `Run each task on the first day its waiting is over: ${byDay.map((vs, d) => `day ${d + 1} ${vs}`).join("; ")}. The longest chain of tasks, each waiting for the one before, has ${value}, so no plan is shorter.`,
            hints: ["On each day, run every task whose waiting is over.", "The longest chain of tasks sets the time."],
          },
        );
      }
    },
  }),
  slow({
    id: "ds.topological-sort.write",
    concept: "ds.topological-sort",
    slot: "topo-kahn",
    make(rng) {
      const graph = randomDag(rng, rng.int(6, 7), rng.int(6, 8));
      if (rng.int(0, 1) === 0) {
        const day = daysOf(graph);
        const most = Math.max(...Object.values(day));
        const rows = Array.from({ length: most }, (_, d) => Object.keys(graph).filter((v) => day[v] === d + 1));
        return program(
          "Each vertex of `after` lists the vertices that must come after it, and there is no cycle. Define `layers(after)` that returns a list of lists: first the vertices with nothing before them, then those whose every earlier vertex is in the first list, and so on, each list in alphabetical order. Then print `layers(after)` for the graph in the starter code.",
          {
            fileName: "layers.py",
            starterCode: lines(["def layers(after):", "    return []", "", "", `after = ${literal(graph)}`]),
            tests: `def test_chain():
    expect_equal(layers({"a": ["b"], "b": ["c"], "c": []}), [["a"], ["b"], ["c"]])


def test_diamond():
    expect_equal(layers({"d": [], "b": ["d"], "c": ["d"], "a": ["b", "c"]}), [["a"], ["b", "c"], ["d"]])


def test_waits_for_the_slowest():
    after = {"s": ["t", "x"], "t": ["u"], "u": ["x"], "x": [], "y": ["x"]}
    expect_equal(layers(after), [["s", "y"], ["t"], ["u"], ["x"]])


def test_program():
    expect_equal(output(), ${JSON.stringify(`[${rows.map((r) => `[${r.map((v) => `'${v}'`).join(", ")}]`).join(", ")}]\n`)})
`,
          },
          lines([
            "def layers(after):",
            "    blocked = {v: 0 for v in after}",
            "    for v in after:",
            "        for nxt in after[v]:",
            "            blocked[nxt] += 1",
            "    current = sorted(v for v in after if blocked[v] == 0)",
            "    rounds = []",
            "    while current:",
            "        rounds.append(current)",
            "        freed = []",
            "        for v in current:",
            "            for nxt in after[v]:",
            "                blocked[nxt] -= 1",
            "                if blocked[nxt] == 0:",
            "                    freed.append(nxt)",
            "        current = sorted(freed)",
            "    return rounds",
            "",
            "",
            `after = ${literal(graph)}`,
            "print(layers(after))",
          ]),
          [
            "Count the edges coming into each vertex.",
            "The first list is the vertices with a count of 0; striking out their edges frees the next list.",
          ],
        );
      }
      const valid = rng.int(0, 1) === 0;
      let order = valid ? kahnOrder(graph, true) : rng.shuffle(Object.keys(graph));
      if (!valid && edgesOf(graph).every(([v, w]) => order.indexOf(v) < order.indexOf(w))) order = [...order].reverse();
      const fine = edgesOf(graph).every(([v, w]) => order.indexOf(v) < order.indexOf(w));
      const shown = `[${order.map((v) => `"${v}"`).join(", ")}]`;
      return program(
        `Each vertex of \`after\` lists the vertices that must come after it. Define \`is_order(after, order)\` that returns \`True\` if \`order\` lists every vertex of the graph exactly once and every edge points forwards in it, and \`False\` otherwise, in time proportional to the vertices and edges. Then print \`is_order(after, ${shown})\` for the graph in the starter code.`,
        {
          fileName: "check_order.py",
          starterCode: lines(["def is_order(after, order):", "    return True", "", "", `after = ${literal(graph)}`]),
          tests: `import time


def test_examples():
    diamond = {"a": ["b", "c"], "b": ["d"], "c": ["d"], "d": []}
    expect_equal(is_order(diamond, ["a", "c", "b", "d"]), True)
    expect_equal(is_order(diamond, ["a", "d", "b", "c"]), False)


def test_every_vertex_once():
    diamond = {"a": ["b", "c"], "b": ["d"], "c": ["d"], "d": []}
    expect_equal(is_order(diamond, ["a", "b", "d"]), False)
    expect_equal(is_order(diamond, ["a", "b", "b", "c", "d"]), False)


def test_long_chain_is_quick():
    n = 50_000
    after = {k: [k + 1] for k in range(n)}
    after[n] = []
    start = time.perf_counter()
    expect_equal(is_order(after, list(range(n + 1))), True)
    expect_equal(time.perf_counter() - start < 1.0, True, "took too long: look up positions in a dictionary")


def test_program():
    expect_equal(output(), ${JSON.stringify(`${fine ? "True" : "False"}\n`)})
`,
        },
        lines([
          "def is_order(after, order):",
          "    place = {v: i for i, v in enumerate(order)}",
          "    if len(place) != len(order) or set(place) != set(after):",
          "        return False",
          "    return all(place[v] < place[w] for v in after for w in after[v])",
          "",
          "",
          `after = ${literal(graph)}`,
          `print(is_order(after, ${shown}))`,
        ]),
        [
          "A dictionary from each vertex to its place in the order makes every look-up quick.",
          "Check the order holds each vertex once before checking the edges.",
        ],
      );
    },
  }),
];

export const generators = generated(templates);
