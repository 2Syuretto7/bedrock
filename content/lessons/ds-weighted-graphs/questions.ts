import "server-only";
import { proof } from "@/content/make";
import { written } from "@/engine/learn/items";

const DIJKSTRA = `import heapq


def dijkstra(graph, start):
    dist = {start: 0}
    settled = set()
    heap = [(0, start)]
    while heap:
        d, v = heapq.heappop(heap)
        if v in settled:
            continue
        settled.add(v)
        for w, weight in graph[v].items():
            if d + weight < dist.get(w, float("inf")):
                dist[w] = d + weight
                heapq.heappush(heap, (dist[w], w))
    return dist
`;

/** Python for checks: shortest distances by relaxing every edge again and again, and Kruskal's tree weight. */
const RELAX = (edges: string, start: string, goal: string) =>
  `(lambda es: (lambda d: [d.update({b: min(d[b], d[a] + w), a: min(d[a], d[b] + w)}) for _ in range(len(es)) for a, b, w in es] and d[${JSON.stringify(goal)}])({v: (0 if v == ${JSON.stringify(start)} else float("inf")) for e in es for v in e[:2]}))(${edges})`;

/** The questions written for Weighted graphs, each served as written. */
export const questions = [
  // Dijkstra's algorithm.
  written({
    id: "dj-settle-order",
    concept: "ds.dijkstra",
    mode: "fluency",
    difficulty: 0,
    seconds: 75,
    slot: "dj-run",
    prompt: "Each edge here goes one way only. What does this program print?",
    question: {
      kind: "output",
      code: `import heapq

graph = {"s": {"a": 7, "b": 2}, "a": {"t": 1}, "b": {"a": 3, "c": 8}, "c": {"t": 2}, "t": {}}
dist = {"s": 0}
settled = []
heap = [(0, "s")]
while heap:
    d, v = heapq.heappop(heap)
    if v in settled:
        continue
    settled.append(v)
    for w, weight in graph[v].items():
        if d + weight < dist.get(w, float("inf")):
            dist[w] = d + weight
            heapq.heappush(heap, (dist[w], w))
print(*settled)
`,
    },
    key: { kind: "output", expected: "s b a t c" },
    wrong: ["s b a c t", "s a b t c", "s b c a t"],
    explanation:
      "s is settled at 0, then b at 2. Through b, a falls from 7 to 5 and c is reached at 10. a is settled at 5, and t is reached at 6, so t is settled before c, at 10.",
    hints: ["The heap always gives back the smallest distance.", "Track each vertex's best distance as it falls."],
  }),
  written({
    id: "dj-dist-out",
    concept: "ds.dijkstra",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 60,
    slot: "dj-run",
    prompt: "Each edge here goes one way only. What does this program print?",
    question: {
      kind: "output",
      code: `${DIJKSTRA}

graph = {"p": {"q": 6, "r": 1}, "r": {"q": 2, "s": 7}, "q": {"s": 1}, "s": {}}
dist = dijkstra(graph, "p")
print(dist["q"], dist["s"])
`,
    },
    key: { kind: "output", expected: "3 4" },
    wrong: ["6 7", "3 8", "6 4"],
    explanation:
      "From p, r is 1 away, and through r, q is 1 + 2 = 3, less than its own edge of 6. Through q, s is 3 + 1 = 4, less than 1 + 7 = 8 through r.",
    hints: ["The direct edge is not always the shortest way.", "Settle the vertices nearest first."],
  }),
  written({
    id: "dj-parent",
    concept: "ds.dijkstra",
    mode: "fluency",
    difficulty: 0,
    seconds: 60,
    slot: "dj-run",
    prompt:
      "A directed graph has the edges s → a of weight 7, s → b of 2, b → a of 3, b → c of 8, a → t of 1 and c → t of 2. Dijkstra's algorithm runs from s, recording each vertex's parent. Which vertex is t's parent?",
    question: { kind: "word" },
    key: { kind: "word", expected: "a" },
    wrong: ["c", "b", "s"],
    explanation:
      "The shortest route to t is s, b, a, t, of length 2 + 3 + 1 = 6; through c it would be 2 + 8 + 2 = 12. The parent is the vertex just before t on that route: a.",
    hints: ["Find the shortest route from s to t.", "The parent is the vertex the best distance came through."],
  }),
  written({
    id: "dj-heap-bound",
    concept: "ds.dijkstra",
    mode: "fluency",
    difficulty: 0.5,
    seconds: 40,
    slot: "dj-limits",
    prompt:
      "The lesson's `dijkstra` runs on a directed graph of 1,000 vertices and 6,000 edges. At most how many entries can it push onto the heap, counting the start's?",
    question: { kind: "number" },
    key: { kind: "number", value: 6001 },
    wrong: ["1000", "7000", "6000"],
    explanation:
      "Each edge is looked at once, when the vertex it leaves is settled, and can push at most one entry; the start's entry makes one more: 6,001. Old entries are skipped when popped, so vertices can appear more than once.",
    hints: ["When can an entry be pushed?", "How many times is each edge looked at?"],
    check: "6000 + 1",
  }),
  written({
    id: "dj-negative-word",
    concept: "ds.dijkstra",
    mode: "fluency",
    difficulty: -1,
    seconds: 20,
    slot: "dj-limits",
    prompt: "Dijkstra's algorithm can give wrong distances when some edge's weight is what?",
    question: { kind: "word" },
    key: { kind: "word", expected: "negative", accept: ["a negative weight", "negative weight", "below zero"] },
    wrong: ["zero", "large", "fractional"],
    explanation:
      "A settled distance is final only because every route found later adds weights that cannot shrink it. A negative edge can shrink it, and the algorithm never goes back. Zero, large and fractional weights are all fine.",
    hints: ["Why is a settled distance final?", "What could make a longer route cheaper?"],
  }),
  written({
    id: "dj-unit-weights",
    concept: "ds.dijkstra",
    mode: "fluency",
    difficulty: 0,
    seconds: 25,
    slot: "dj-limits",
    prompt:
      "Every edge of a graph has weight 1. Which search finds the same distances as Dijkstra's algorithm, with a plain queue instead of a heap?",
    question: { kind: "word" },
    key: {
      kind: "word",
      expected: "breadth-first search",
      accept: ["breadth-first", "breadth first", "breadth first search", "bfs"],
    },
    wrong: ["depth-first search", "binary search", "topological sort"],
    explanation:
      "With every weight 1, a distance is a number of edges, and breadth-first search reaches the vertices a layer at a time, nearest first, just as Dijkstra's algorithm settles them.",
    hints: ["What is a distance when every weight is 1?", "Which search goes out a layer at a time?"],
  }),
  written({
    id: "dj-dist-calc",
    concept: "ds.dijkstra",
    mode: "reasoning",
    difficulty: 1,
    seconds: 120,
    slot: "dj-run",
    prompt:
      "An undirected graph has the edges S–A of weight 4, S–B of 1, B–A of 2, A–C of 5, B–C of 8, C–T of 3, A–T of 9, B–D of 6 and D–T of 7. What is the shortest distance from S to T?",
    question: { kind: "number" },
    key: { kind: "number", value: 11 },
    explanation:
      "Settle from S: B at 1, A at 3 through B, D at 7 through B, C at 8 through A, and T at 11 through C, against 12 through A directly and 14 through D. The route is S, B, A, C, T.",
    hints: ["Settle the nearest vertex each time.", "Compare every way into T once its neighbours are settled."],
    check: RELAX(
      `[("S", "A", 4), ("S", "B", 1), ("B", "A", 2), ("A", "C", 5), ("B", "C", 8), ("C", "T", 3), ("A", "T", 9), ("B", "D", 6), ("D", "T", 7)]`,
      "S",
      "T",
    ),
  }),
  written({
    id: "dj-neg-report",
    concept: "ds.dijkstra",
    mode: "reasoning",
    difficulty: 1.5,
    seconds: 120,
    slot: "dj-limits",
    prompt:
      'The lesson\'s `dijkstra` runs from "a" on this directed graph, which has a negative edge. What distance does it return for "d"?',
    question: {
      kind: "number",
      code: `graph = {"a": {"b": 1, "c": 4}, "b": {"d": 5}, "c": {"b": -4}, "d": {}}
`,
    },
    key: { kind: "number", value: 6 },
    explanation:
      "b is settled first, at 1, and offers d 1 + 5 = 6. Then c is settled at 4 and lowers b to 0, but b's new entry is skipped when popped, since b is already settled, so d is never offered 0 + 5. It returns 6, though the true distance to d is 5.",
    hints: ["Settle b, then c, and see what each offers.", "What happens to an entry for a vertex already settled?"],
    check: `(lambda ns: (exec(${JSON.stringify(DIJKSTRA)}, ns), ns["dijkstra"]({"a": {"b": 1, "c": 4}, "b": {"d": 5}, "c": {"b": -4}, "d": {}}, "a")["d"])[1])({})`,
  }),
  written({
    id: "dj-pushes",
    concept: "ds.dijkstra",
    mode: "reasoning",
    difficulty: 1,
    seconds: 150,
    slot: "dj-limits",
    prompt:
      "The lesson's `dijkstra` runs from A on the undirected graph with edges A–B of weight 5, A–C of 1, C–B of 2, B–D of 1, C–D of 6, D–E of 2 and C–E of 9, taking each vertex's edges in that order. How many entries does it push onto the heap in all, counting the start's?",
    question: { kind: "number" },
    key: { kind: "number", value: 8 },
    explanation:
      "The start makes 1. Settling A pushes B at 5 and C at 1. Settling C pushes B at 3, D at 7 and E at 10. Settling B pushes D at 4, and settling D pushes E at 6. Settling E lowers nothing. That is 8 entries, three of them old by the time they are popped.",
    hints: ["An entry is pushed each time a distance falls.", "Settle one vertex at a time and list what each lowers."],
    check: `(lambda ns: (exec(${JSON.stringify(
      DIJKSTRA.replace("heap = [(0, start)]", "heap = [(0, start)]\n    pushes[0] += 1").replace(
        "heapq.heappush(heap, (dist[w], w))",
        "heapq.heappush(heap, (dist[w], w))\n                pushes[0] += 1",
      ) + "\n\npushes = [0]\n",
    )}, ns), ns["dijkstra"]({"A": {"B": 5, "C": 1}, "B": {"A": 5, "C": 2, "D": 1}, "C": {"A": 1, "B": 2, "D": 6, "E": 9}, "D": {"B": 1, "C": 6, "E": 2}, "E": {"D": 2, "C": 9}}, "A"), ns["pushes"][0])[2])({})`,
  }),
  written({
    id: "dj-write-path",
    concept: "ds.dijkstra",
    mode: "reasoning",
    difficulty: 1.5,
    slot: "dj-run",
    prompt:
      'Define `cheapest(graph, start, goal)` that returns a pair: the shortest distance from `start` to `goal` in a graph kept as a dictionary of dictionaries of weights, none negative, and the route as a list of vertices from `start` to `goal`. Return `(None, [])` if `goal` cannot be reached. Use Dijkstra\'s algorithm, recording parents. Then print `cheapest(roads, "A", "F")` for the graph in the starter code.',
    question: {
      kind: "code",
      fileName: "cheapest.py",
      starterCode: `import heapq


def cheapest(graph, start, goal):
    return (None, [])


roads = {
    "A": {"B": 4, "C": 2}, "B": {"A": 4, "C": 1, "D": 5}, "C": {"A": 2, "B": 1, "D": 8, "E": 7},
    "D": {"B": 5, "C": 8, "E": 2, "F": 6}, "E": {"C": 7, "D": 2, "F": 3}, "F": {"D": 6, "E": 3},
}
`,
      tests: `import time


def test_small():
    expect_equal(cheapest({"x": {"y": 3}, "y": {}}, "x", "y"), (3, ["x", "y"]))
    expect_equal(cheapest({"x": {"y": 3}, "y": {}}, "y", "x"), (None, []))
    expect_equal(cheapest({"x": {}}, "x", "x"), (0, ["x"]))


def test_longer_route_is_cheaper():
    graph = {"s": {"t": 10, "a": 1}, "a": {"b": 1}, "b": {"t": 1}, "t": {}}
    expect_equal(cheapest(graph, "s", "t"), (3, ["s", "a", "b", "t"]))


def test_large_grid_is_quick():
    n = 120
    grid = {}
    for r in range(n):
        for c in range(n):
            grid[(r, c)] = {}
            if r + 1 < n:
                grid[(r, c)][(r + 1, c)] = 1 + (r * c) % 3
            if c + 1 < n:
                grid[(r, c)][(r, c + 1)] = 1 + (r + c) % 4
    start = time.perf_counter()
    distance, route = cheapest(grid, (0, 0), (n - 1, n - 1))
    expect_equal(route[0], (0, 0))
    expect_equal(route[-1], (n - 1, n - 1))
    expect_equal(len(route), 2 * n - 1)
    expect_equal(time.perf_counter() - start < 3.0, True, "took too long: use a heap")


def test_program():
    expect_equal(output(), "(12, ['A', 'C', 'E', 'F'])\\n")
`,
    },
    solution: `import heapq


def cheapest(graph, start, goal):
    best = {start: 0}
    came_from = {start: None}
    done = set()
    waiting = [(0, start)]
    while waiting:
        far, here = heapq.heappop(waiting)
        if here in done:
            continue
        if here == goal:
            route = []
            while here is not None:
                route.append(here)
                here = came_from[here]
            return (far, route[::-1])
        done.add(here)
        for there, cost in graph[here].items():
            if far + cost < best.get(there, float("inf")):
                best[there] = far + cost
                came_from[there] = here
                heapq.heappush(waiting, (far + cost, there))
    return (None, [])


roads = {
    "A": {"B": 4, "C": 2}, "B": {"A": 4, "C": 1, "D": 5}, "C": {"A": 2, "B": 1, "D": 8, "E": 7},
    "D": {"B": 5, "C": 8, "E": 2, "F": 6}, "E": {"C": 7, "D": 2, "F": 3}, "F": {"D": 6, "E": 3},
}
print(cheapest(roads, "A", "F"))
`,
    hints: [
      "Record each vertex's parent whenever its distance falls.",
      "When the goal is popped and not already settled, its distance is final.",
      "Walk the parents back from the goal, then reverse the list.",
    ],
  }),
  written({
    id: "wg-prove",
    concept: "ds.dijkstra",
    mode: "reasoning",
    difficulty: 1.5,
    slot: "wg-prove",
    ...proof(
      "In a graph whose edge weights are all zero or more, Dijkstra's algorithm settles, at each step, the vertex not yet settled with the smallest distance found so far. Prove that when it settles a vertex $v$, the distance found for $v$ is the length of a shortest path from the start to $v$.",
      {
        rubric: [
          {
            criterion: "strategy",
            guide:
              "Argues by induction on the settled vertices, or by taking the first vertex settled with a wrong distance, and compares the found distance with a shortest path.",
            concepts: ["dm.induction"],
          },
          {
            criterion: "justified",
            guide:
              "Takes a shortest path P to v and the first vertex y on it not yet settled, with x before it settled; says that y's found distance is at most d(x) + w(x, y), the length of P up to y, because x was settled with its true distance and offered y that.",
            concepts: ["ds.dijkstra"],
          },
          {
            criterion: "cases",
            guide:
              "Uses that no weight is negative: the rest of P from y to v has length at least 0, so the length of P is at least y's found distance, which is at least v's, since v was chosen as the smallest. Hence v's found distance is at most the length of P.",
            concepts: ["ds.dijkstra"],
          },
          {
            criterion: "conclusion",
            guide:
              "Notes that every found distance is the length of some real path, so it is at least the shortest, and concludes the two are equal.",
            concepts: ["ds.dijkstra"],
          },
        ],
        solution: [
          "By induction on the order of settling. The start is settled first, at 0, which is right, since no weight is negative.",
          "Suppose every vertex settled before $v$ has its true distance. Every found distance is the length of some path, so $\\text{found}(v) \\ge d(v)$, the true distance.",
          "Take a shortest path $P$ from the start to $v$. It begins at a settled vertex and ends at $v$, not yet settled, so it has a first vertex $y$ not yet settled, and the vertex $x$ before $y$ on $P$ is settled.",
          "When $x$ was settled, with its true distance $d(x)$ by the hypothesis, it offered $y$ the distance $d(x) + w(x, y)$, so $\\text{found}(y) \\le d(x) + w(x, y)$, the length of $P$ up to $y$.",
          "The rest of $P$, from $y$ to $v$, has no negative weights, so its length is at least 0: the length of $P$, $d(v)$, is at least $\\text{found}(y)$.",
          "The algorithm settles $v$ rather than $y$, so $\\text{found}(v) \\le \\text{found}(y) \\le d(v)$. With $\\text{found}(v) \\ge d(v)$, the two are equal. $\\blacksquare$",
        ].join("\n"),
        anchors: [
          {
            label: "complete",
            answer: [
              "Induction on the settling order; the start is right at 0.",
              "Assume all earlier settled vertices have true distances. found(v) is the length of some path, so found(v) ≥ d(v).",
              "Let P be a shortest path to v, y its first unsettled vertex, and x the settled vertex before it. When x was settled it offered y d(x) + w(x, y), so found(y) ≤ d(x) + w(x, y) = length of P up to y ≤ d(v), as the rest of P has weights ≥ 0.",
              "v was picked as the smallest, so found(v) ≤ found(y) ≤ d(v). So found(v) = d(v).",
            ].join("\n"),
            scores: { strategy: 2, justified: 2, cases: 2, conclusion: 2 },
            failsAt: null,
          },
          {
            label: "right, without saying found distances are lengths of real paths",
            answer: [
              "Induction. Let P be a shortest path to v and y the first vertex on it not settled, after the settled x.",
              "found(y) ≤ d(x) + w(x, y), which is at most d(v) because the rest of P is not negative.",
              "v is the smallest unsettled, so found(v) ≤ found(y) ≤ d(v), so found(v) is the shortest distance.",
            ].join("\n"),
            scores: { strategy: 2, justified: 2, cases: 2, conclusion: 1 },
            failsAt: null,
          },
          {
            label: "never uses that the weights are not negative",
            answer: [
              "Let y be the first unsettled vertex on a shortest path to v. found(y) ≤ d(x) + w(x, y).",
              "Since v is the nearest unsettled vertex, found(v) ≤ found(y).",
              "So found(v) ≤ d(v), and found(v) is the shortest distance.",
            ].join("\n"),
            scores: { strategy: 1, justified: 2, cases: 0, conclusion: 1 },
            failsAt: 3,
            failure: "missing-case",
          },
          {
            label: "assumes the claim",
            answer: [
              "Dijkstra's algorithm always takes the nearest vertex, so it always finds the shortest path to it.",
              "So the settled distance is the shortest distance.",
            ].join("\n"),
            scores: { strategy: 0, justified: 0, cases: 0, conclusion: 0 },
            failsAt: 1,
            failure: "circular-step",
          },
        ],
        hints: [
          "Take a shortest path to v. Where does it first leave the settled vertices?",
          "What distance was that first unsettled vertex offered, and when?",
          "Where do you need the weights to be zero or more?",
        ],
      },
    ),
  }),

  // Union–find.
  written({
    id: "uf-parent-out",
    concept: "ds.union-find",
    mode: "fluency",
    difficulty: 0,
    seconds: 75,
    slot: "uf-ops",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `parent = list(range(6))


def find(x):
    while parent[x] != x:
        x = parent[x]
    return x


def union(a, b):
    ra, rb = find(a), find(b)
    if ra != rb:
        parent[ra] = rb


for a, b in [(0, 1), (2, 3), (1, 3), (4, 5), (0, 5)]:
    union(a, b)
print(parent)
`,
    },
    key: { kind: "output", expected: "[1, 3, 3, 5, 5, 5]" },
    wrong: ["[1, 3, 3, 3, 5, 5]", "[1, 1, 3, 3, 5, 5]", "[5, 3, 3, 5, 5, 5]"],
    explanation:
      "union(0, 1) sets parent[0] = 1 and union(2, 3) parent[2] = 3. union(1, 3) joins the roots 1 and 3: parent[1] = 3. union(4, 5) sets parent[4] = 5. union(0, 5) joins 0's root, 3, to 5: parent[3] = 5. Only roots change; 0 still points at 1.",
    hints: ["union changes only the parent of a root.", "Find each root by following parents up."],
  }),
  written({
    id: "uf-sets-count",
    concept: "ds.union-find",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 45,
    slot: "uf-uses",
    prompt:
      "Union–find starts with the elements 0 to 9, each in a set of its own, and makes these unions: (0, 1), (2, 3), (1, 3), (4, 5), (6, 7), (5, 6), (8, 8) and (0, 2). How many sets are there at the end?",
    question: { kind: "number" },
    key: { kind: "number", value: 4 },
    wrong: ["2", "3", "5"],
    explanation:
      "0, 1, 2 and 3 end in one set and 4, 5, 6 and 7 in another. (8, 8) joins nothing, and (0, 2) finds 0 and 2 already together. 8 and 9 stay alone: 4 sets.",
    hints: [
      "Follow which elements each union brings together.",
      "A union of an element with its own set changes nothing.",
    ],
    check:
      "(lambda p: [p.__setitem__((f := lambda x: x if p[x] == x else f(p[x]))(a), f(b)) for a, b in [(0, 1), (2, 3), (1, 3), (4, 5), (6, 7), (5, 6), (8, 8), (0, 2)]] and len({f(x) for x in range(10)}))(list(range(10)))",
  }),
  written({
    id: "uf-compress-out",
    concept: "ds.union-find",
    mode: "fluency",
    difficulty: 0.5,
    seconds: 60,
    slot: "uf-ops",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `parent = [1, 2, 3, 4, 4, 2]


def find(x):
    root = x
    while parent[root] != root:
        root = parent[root]
    while parent[x] != root:
        parent[x], x = root, parent[x]
    return root


find(0)
print(parent)
`,
    },
    key: { kind: "output", expected: "[4, 4, 4, 4, 4, 2]" },
    wrong: ["[1, 2, 3, 4, 4, 2]", "[4, 4, 4, 4, 4, 4]", "[1, 4, 4, 4, 4, 2]"],
    explanation:
      "find(0) climbs 0, 1, 2, 3 to the root, 4, then points every element on that path straight at 4. Element 5 is not on the path, so it still points at 2, though its root is 4 too.",
    hints: ["Which elements does find(0) pass through?", "Only elements on that path are changed."],
  }),
  written({
    id: "uf-depth-bound",
    concept: "ds.union-find",
    mode: "fluency",
    difficulty: 0.5,
    seconds: 35,
    slot: "uf-ops",
    prompt:
      "Union–find on 1,024 elements always hangs the smaller tree below the larger, and never compresses paths. At most how many parent steps can `find` take from any element?",
    question: { kind: "number" },
    key: { kind: "number", value: 10 },
    wrong: ["1023", "512", "32"],
    explanation:
      "An element sinks a level only when its set joins one at least as large, so its set at least doubles each time. From 1 element to 1,024 there are at most 10 doublings, so at most 10 steps: log₂ 1,024.",
    hints: ["When does an element sink a level?", "How many times can a set of 1 double before it holds 1,024?"],
    check: "(1024).bit_length() - 1",
  }),
  written({
    id: "uf-cycle",
    concept: "ds.union-find",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 25,
    slot: "uf-uses",
    prompt:
      "The edges of a graph arrive one at a time, and for each, union–find is asked to join its ends. For the edge 3–7, `find(3)` and `find(7)` give the same root. What would adding 3–7 to the edges kept so far close?",
    question: { kind: "word" },
    key: { kind: "word", expected: "cycle", accept: ["a cycle", "loop", "a loop"] },
    wrong: ["tree", "component", "path"],
    explanation:
      "The same root means 3 and 7 are already joined by a path of edges kept so far, so the edge 3–7 would close a cycle with that path.",
    hints: ["What does the same root say about 3 and 7?", "An edge between two joined vertices makes what?"],
  }),
  written({
    id: "uf-redundant",
    concept: "ds.union-find",
    mode: "reasoning",
    difficulty: 1,
    seconds: 90,
    slot: "uf-uses",
    prompt:
      "The 15 edges of a graph on 12 vertices arrive one at a time, and each is passed to `union`. At the end there are 3 sets. How many of the 15 calls returned `False`?",
    question: { kind: "number" },
    key: { kind: "number", value: 6 },
    explanation:
      "Each call that returns True joins two sets into one, so going from 12 sets to 3 took 9 such calls. The other 15 − 9 = 6 found their ends already joined.",
    hints: ["What does each union that returns True do to the number of sets?", "How many merges take 12 sets to 3?"],
    check: "15 - (12 - 3)",
  }),
  written({
    id: "uf-size-depth",
    concept: "ds.union-find",
    mode: "reasoning",
    difficulty: 1,
    seconds: 120,
    slot: "uf-ops",
    prompt:
      "Union–find on the elements 0 to 7 uses union by size, without path compression: the smaller set's root goes below the larger's, and when the sizes are equal, the second set's root goes below the first's. The unions are (0, 1), (2, 3), (0, 2), (4, 5), (6, 7), (4, 6) and (0, 4). How many parent steps does `find(7)` take afterwards?",
    question: { kind: "number" },
    key: { kind: "number", value: 3 },
    explanation:
      "1 goes below 0 and 3 below 2; then 2's root goes below 0. Likewise 5 below 4, 7 below 6 and 6 below 4. Last, the two sets of 4 tie, so 4 goes below 0. 7's path is 7, 6, 4, 0: three steps, and no element is deeper than log₂ 8 = 3.",
    hints: ["Draw each tree as the unions are made.", "On a tie, the second set's root goes below the first's."],
    check:
      "(lambda p, s: [(lambda ra, rb: None if ra == rb else (lambda big, small: (p.__setitem__(small, big), s.__setitem__(big, s[big] + s[small])))(*((ra, rb) if s[ra] >= s[rb] else (rb, ra))))((f := lambda x: x if p[x] == x else f(p[x]))(a), f(b)) for a, b in [(0, 1), (2, 3), (0, 2), (4, 5), (6, 7), (4, 6), (0, 4)]] and (lambda g: g(g, 7))(lambda g, x: 0 if p[x] == x else 1 + g(g, p[x])))(list(range(8)), [1] * 8)",
  }),
  written({
    id: "uf-chain",
    concept: "ds.union-find",
    mode: "reasoning",
    difficulty: 1,
    seconds: 90,
    slot: "uf-ops",
    prompt:
      "Union–find on the elements 0 to 9 has no rule about sizes and no path compression: `union(a, b)` sets the parent of `find(a)` to `find(b)`. It makes the unions (0, 1), (0, 2), (0, 3) and so on, up to (0, 9). How many parent steps does `find(0)` take afterwards?",
    question: { kind: "number" },
    key: { kind: "number", value: 9 },
    explanation:
      "union(0, 1) hangs 0 below 1. Then union(0, 2) finds 0's root, 1, and hangs it below 2; union(0, 3) hangs 2 below 3; and so on. The elements end in one chain, 0 to 1 to 2 up to 9, so find(0) takes 9 steps. Union by size would hang each new element below the big set instead: one step each.",
    hints: ["After each union, where is the root of 0's set?", "Draw the tree after the first three unions."],
    check:
      "(lambda p: [p.__setitem__((f := lambda x: x if p[x] == x else f(p[x]))(0), f(k)) for k in range(1, 10)] and (lambda g: g(g, 0))(lambda g, x: 0 if p[x] == x else 1 + g(g, p[x])))(list(range(10)))",
  }),
  written({
    id: "uf-write-earliest",
    concept: "ds.union-find",
    mode: "reasoning",
    difficulty: 1.5,
    slot: "uf-uses",
    prompt:
      "People are numbered 0 to `n - 1`, and each pair `(a, b)` in `links`, in time order, makes `a` and `b` friends. Define `all_joined(n, links)` that returns the position in `links` of the link after which everyone is joined, directly or through friends, or `-1` if that never happens. Use union–find with union by size or path compression. Then print `all_joined(4, [(0, 1), (2, 3), (1, 0), (1, 2), (0, 3)])` and `all_joined(3, [(0, 1)])` on one line.",
    question: {
      kind: "code",
      fileName: "joined.py",
      starterCode: `def all_joined(n, links):
    return -1
`,
      tests: `import time


def test_examples():
    expect_equal(all_joined(1, []), -1)
    expect_equal(all_joined(2, [(0, 1)]), 0)
    expect_equal(all_joined(3, [(0, 1), (0, 1), (1, 2)]), 2)
    expect_equal(all_joined(3, [(0, 1), (0, 1)]), -1)


def test_many_people_is_quick():
    n = 100_000
    links = [(k, k + 1) for k in range(n - 1)]
    start = time.perf_counter()
    expect_equal(all_joined(n, links), n - 2)
    expect_equal(all_joined(n, links[::-1]), n - 2)
    expect_equal(time.perf_counter() - start < 2.0, True, "took too long: keep the trees shallow")


def test_program():
    expect_equal(output(), "3 -1\\n")
`,
    },
    solution: `def all_joined(n, links):
    up = list(range(n))
    weight = [1] * n

    def root(x):
        top = x
        while up[top] != top:
            top = up[top]
        while up[x] != top:
            up[x], x = top, up[x]
        return top

    groups = n
    for when, (a, b) in enumerate(links):
        big, small = root(a), root(b)
        if big == small:
            continue
        if weight[big] < weight[small]:
            big, small = small, big
        up[small] = big
        weight[big] += weight[small]
        groups -= 1
        if groups == 1:
            return when
    return -1


print(all_joined(4, [(0, 1), (2, 3), (1, 0), (1, 2), (0, 3)]), all_joined(3, [(0, 1)]))
`,
    hints: [
      "Count the sets: n at the start, one fewer with each union that joins two.",
      "Return the position of the link that brings the count to 1.",
      "Keep the trees shallow, or a long chain of links makes find slow.",
    ],
  }),

  // Minimum spanning trees.
  written({
    id: "mst-edge-count",
    concept: "ds.mst",
    mode: "fluency",
    difficulty: -1,
    seconds: 25,
    slot: "mst-kruskal",
    prompt: "A connected graph has 50 vertices and 200 edges. How many edges does a minimum spanning tree of it have?",
    question: { kind: "number" },
    key: { kind: "number", value: 49 },
    wrong: ["200", "50", "151"],
    explanation:
      "Every spanning tree of a connected graph on 50 vertices has 50 − 1 = 49 edges, however many edges the graph has: fewer cannot join everything, and more would close a cycle.",
    hints: ["How many edges does any tree on V vertices have?", "The number of edges in the graph plays no part."],
    check: "50 - 1",
  }),
  written({
    id: "mst-kruskal-out",
    concept: "ds.mst",
    mode: "fluency",
    difficulty: 0,
    seconds: 75,
    slot: "mst-kruskal",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `edges = [(4, "a", "b"), (1, "b", "c"), (3, "a", "c"), (2, "c", "d"), (5, "b", "d"), (6, "d", "e"), (7, "c", "e")]
leader = {v: v for v in "abcde"}


def find(v):
    while leader[v] != v:
        v = leader[v]
    return v


total = 0
for w, a, b in sorted(edges):
    if find(a) != find(b):
        leader[find(a)] = find(b)
        total += w
print(total)
`,
    },
    key: { kind: "output", expected: "12" },
    wrong: ["28", "10", "13"],
    explanation:
      "Sorted, the edges are b–c 1, c–d 2, a–c 3, a–b 4 and so on. Kruskal keeps b–c, c–d and a–c, skips a–b and b–d, whose ends are already joined, and keeps d–e 6: 1 + 2 + 3 + 6 = 12.",
    hints: ["Take the edges from lightest to heaviest.", "Skip an edge whose ends already have the same leader."],
  }),
  written({
    id: "mst-first-skip",
    concept: "ds.mst",
    mode: "fluency",
    difficulty: 0,
    seconds: 50,
    slot: "mst-kruskal",
    prompt:
      "Kruskal's algorithm runs on the undirected graph with edges A–B of weight 2, A–C of 3, B–C of 1, B–D of 4, C–D of 6, C–E of 5, D–E of 2, D–F of 7 and E–F of 3. What is the weight of the first edge it skips?",
    question: { kind: "number" },
    key: { kind: "number", value: 3 },
    wrong: ["4", "5", "6"],
    explanation:
      "It keeps B–C 1, then A–B 2 and D–E 2. Next comes A–C 3, but A and C are already joined through B, so it is skipped: weight 3. E–F, also 3, is kept, whichever of the two comes first.",
    hints: ["Sort the edges by weight.", "An edge is skipped when its ends are already joined."],
    check:
      "(lambda es: (lambda lead: next(w for w, a, b in sorted(es) if not (lambda ra, rb: ra != rb and lead.__setitem__(ra, rb) is None)((f := lambda v: v if lead[v] == v else f(lead[v]))(a), f(b))))({v: v for v in 'ABCDEF'}))([(2, 'A', 'B'), (3, 'A', 'C'), (1, 'B', 'C'), (4, 'B', 'D'), (6, 'C', 'D'), (5, 'C', 'E'), (2, 'D', 'E'), (7, 'D', 'F'), (3, 'E', 'F')])",
  }),
  written({
    id: "mst-prim-next",
    concept: "ds.mst",
    mode: "fluency",
    difficulty: 0.5,
    seconds: 60,
    slot: "mst-cut",
    prompt:
      "Prim's algorithm grows a tree from A in the undirected graph with edges A–B of weight 2, A–C of 3, B–C of 1, B–D of 4, C–D of 6, C–E of 5, D–E of 2, D–F of 7 and E–F of 3. Which vertex joins the tree fourth, counting A as first?",
    question: { kind: "word" },
    key: { kind: "word", expected: "D" },
    wrong: ["E", "C", "F"],
    explanation:
      "A is first. The lightest edge out is A–B 2, so B joins; then B–C 1, so C joins. From A, B and C the edges out are B–D 4, C–D 6 and C–E 5, so D joins fourth, by B–D. Then E by D–E 2 and F by E–F 3.",
    hints: [
      "Each step adds the lightest edge with one end in the tree.",
      "List the edges leaving the tree after each step.",
    ],
  }),
  written({
    id: "mst-cut-edge",
    concept: "ds.mst",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 35,
    slot: "mst-cut",
    prompt:
      "The vertices of a connected graph are split into the groups {A, B, C} and {D, E}. The edges between the groups are A–D of weight 7, B–D of 4, C–E of 6 and B–E of 9. The cut property says which of them belongs to some minimum spanning tree. What is its weight?",
    question: { kind: "number" },
    key: { kind: "number", value: 4 },
    wrong: ["6", "7", "9"],
    explanation:
      "The cut property speaks of a lightest edge across the split: B–D, of weight 4. Every spanning tree must cross the split somewhere, and some minimum one crosses it there.",
    hints: ["Which edges cross the split?", "The cut property is about the lightest of them."],
    check: "min(7, 4, 6, 9)",
  }),
  written({
    id: "mst-total",
    concept: "ds.mst",
    mode: "reasoning",
    difficulty: 1,
    seconds: 120,
    slot: "mst-kruskal",
    prompt:
      "What is the total weight of a minimum spanning tree of the undirected graph with edges A–B of weight 2, A–C of 3, B–C of 1, B–D of 4, C–D of 6, C–E of 5, D–E of 2, D–F of 7 and E–F of 3?",
    question: { kind: "number" },
    key: { kind: "number", value: 12 },
    explanation:
      "Kruskal keeps B–C 1, A–B 2, D–E 2 and E–F 3, skips A–C 3, and keeps B–D 4, which joins the two pieces: five edges for six vertices, of weight 1 + 2 + 2 + 3 + 4 = 12.",
    hints: ["Run Kruskal's algorithm.", "Stop when the tree has one edge fewer than the vertices."],
    check:
      "(lambda es: (lambda lead: sum(w for w, a, b in sorted(es) if (lambda ra, rb: ra != rb and lead.__setitem__(ra, rb) is None)((f := lambda v: v if lead[v] == v else f(lead[v]))(a), f(b))))({v: v for v in 'ABCDEF'}))([(2, 'A', 'B'), (3, 'A', 'C'), (1, 'B', 'C'), (4, 'B', 'D'), (6, 'C', 'D'), (5, 'C', 'E'), (2, 'D', 'E'), (7, 'D', 'F'), (3, 'E', 'F')])",
  }),
  written({
    id: "mst-tree-path",
    concept: "ds.mst",
    mode: "reasoning",
    difficulty: 1.5,
    seconds: 150,
    slot: "mst-cut",
    prompt:
      "In the undirected graph with edges A–B of weight 4, A–C of 2, B–C of 1, B–D of 5, C–D of 8, C–E of 7, D–E of 2, D–F of 6 and E–F of 3, the shortest distance from A to E is 9. How long is the path from A to E inside the minimum spanning tree?",
    question: { kind: "number" },
    key: { kind: "number", value: 10 },
    explanation:
      "The minimum spanning tree is B–C 1, A–C 2, D–E 2, E–F 3 and B–D 5, of weight 13. Inside it, A reaches E by A, C, B, D, E: 2 + 1 + 5 + 2 = 10. The shortest route takes C–E 7 instead, which the tree leaves out: the tree keeps the total light, not each route short.",
    hints: ["Find the minimum spanning tree first.", "A tree has exactly one path between two vertices."],
    check: "2 + 1 + 5 + 2",
  }),
  written({
    id: "mst-ties",
    concept: "ds.mst",
    mode: "reasoning",
    difficulty: 1,
    seconds: 90,
    slot: "mst-cut",
    prompt:
      "A graph is a cycle of four vertices, A–B, B–C, C–D and D–A, every edge of weight 1, with one more edge, A–C, of weight 5. How many different minimum spanning trees does it have?",
    question: { kind: "number" },
    key: { kind: "number", value: 4 },
    explanation:
      "A spanning tree needs 3 edges, and the lightest possible weight is 3, using three of the four edges of weight 1; any three of them form a path through all four vertices. A tree with A–C weighs at least 7. So there are 4 minimum spanning trees, one for each edge of the cycle left out.",
    hints: ["What is the lightest any spanning tree can weigh?", "Which sets of three edges of weight 1 make a tree?"],
    check:
      "sum(1 for t in __import__('itertools').combinations([('A', 'B', 1), ('B', 'C', 1), ('C', 'D', 1), ('D', 'A', 1), ('A', 'C', 5)], 3) if len({v for e in t for v in e[:2]}) == 4 and sum(e[2] for e in t) == 3)",
  }),
  written({
    id: "mst-write-kruskal",
    concept: "ds.mst",
    mode: "reasoning",
    difficulty: 1.5,
    slot: "mst-kruskal",
    prompt:
      "Vertices are numbered 0 to `n - 1`, and each edge is a triple `(weight, a, b)`. Define `mst_weight(n, edges)` that returns the total weight of a minimum spanning tree, by Kruskal's algorithm with union–find, or `None` if the graph is not connected. Then print `mst_weight(4, [(1, 0, 1), (4, 1, 2), (3, 0, 2), (2, 2, 3), (5, 1, 3)])` and `mst_weight(3, [(1, 0, 1)])` on one line.",
    question: {
      kind: "code",
      fileName: "kruskal.py",
      starterCode: `def mst_weight(n, edges):
    return 0
`,
      tests: `import random
import time


def test_examples():
    expect_equal(mst_weight(1, []), 0)
    expect_equal(mst_weight(2, [(7, 0, 1), (3, 0, 1)]), 3)
    expect_equal(mst_weight(3, [(1, 0, 1), (1, 1, 2), (1, 0, 2)]), 2)
    expect_equal(mst_weight(4, [(1, 0, 1), (1, 2, 3)]), None)


def test_large_graph_is_quick():
    rng = random.Random(7)
    n = 20_000
    edges = [(rng.randint(1, 100), k, k + 1) for k in range(n - 1)]
    edges += [(rng.randint(1, 100), rng.randrange(n), rng.randrange(n)) for _ in range(60_000)]
    start = time.perf_counter()
    weight = mst_weight(n, edges)
    expect_equal(weight <= sum(w for w, a, b in edges[: n - 1]), True)
    expect_equal(time.perf_counter() - start < 3.0, True, "took too long: use union-find")


def test_program():
    expect_equal(output(), "6 None\\n")
`,
    },
    solution: `def mst_weight(n, edges):
    up = list(range(n))

    def root(x):
        while up[x] != x:
            up[x] = up[up[x]]
            x = up[x]
        return x

    total = 0
    used = 0
    for cost, a, b in sorted(edges):
        ra, rb = root(a), root(b)
        if ra != rb:
            up[ra] = rb
            total += cost
            used += 1
    return total if used == n - 1 else None


print(mst_weight(4, [(1, 0, 1), (4, 1, 2), (3, 0, 2), (2, 2, 3), (5, 1, 3)]), mst_weight(3, [(1, 0, 1)]))
`,
    hints: [
      "Sort the edges by weight and take them in turn.",
      "Keep an edge only if union–find says its ends are in different sets.",
      "A connected graph's tree has n − 1 edges; fewer means it is not connected.",
    ],
  }),
];
