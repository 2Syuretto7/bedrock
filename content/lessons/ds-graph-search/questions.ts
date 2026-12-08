import "server-only";
import { proof } from "@/content/make";
import { written } from "@/engine/learn/items";

const BFS = `from collections import deque


def bfs(graph, start):
    dist = {start: 0}
    line = deque([start])
    while line:
        v = line.popleft()
        for w in graph[v]:
            if w not in dist:
                dist[w] = dist[v] + 1
                line.append(w)
    return dist
`;

const DFS = `def dfs(graph, v, seen, order):
    seen.add(v)
    order.append(v)
    for w in graph[v]:
        if w not in seen:
            dfs(graph, w, seen, order)
    return order
`;

/** The questions written for Searching a graph, each served as written. */
export const questions = [
  // Breadth first.
  written({
    id: "bf-order",
    concept: "ds.bfs",
    mode: "fluency",
    difficulty: 0,
    seconds: 55,
    slot: "bf-order",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `from collections import deque

graph = {"s": ["b", "a"], "a": ["s", "d"], "b": ["s", "c"], "c": ["b", "d"], "d": ["a", "c", "t"], "t": ["d"]}
seen = {"s"}
line = deque(["s"])
order = []
while line:
    v = line.popleft()
    order.append(v)
    for w in graph[v]:
        if w not in seen:
            seen.add(w)
            line.append(w)
print(order)
`,
    },
    key: { kind: "output", expected: "['s', 'b', 'a', 'c', 'd', 't']" },
    wrong: ["['s', 'b', 'c', 'd', 'a', 't']", "['s', 'a', 'b', 'd', 'c', 't']", "['s', 'a', 'b', 'c', 'd', 't']"],
    explanation:
      "s's neighbours join the queue in the order listed, b then a. b is taken first and adds c; then a adds d; c adds nothing new; d adds t. Each vertex is visited a layer at a time.",
    hints: ["Keep the queue written down, front on the left.", "Neighbours join in the order their list gives."],
  }),
  written({
    id: "bf-dist",
    concept: "ds.bfs",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 50,
    slot: "bf-dist",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `${BFS}

graph = {"P": ["Q", "R"], "Q": ["P", "S"], "R": ["P", "S", "T"], "S": ["Q", "R", "U"], "T": ["R"], "U": ["S"]}
print(bfs(graph, "P")["U"])
`,
    },
    key: { kind: "output", expected: "3" },
    wrong: ["2", "4", "5"],
    explanation:
      "Q and R are 1 edge from P, S and T are 2, and U, reached only through S, is 3. The shortest path is P, Q, S, U, or P, R, S, U.",
    hints: ["Work out the distances a layer at a time.", "Which vertex is U joined to?"],
  }),
  written({
    id: "bf-cost",
    concept: "ds.bfs",
    mode: "fluency",
    difficulty: 0,
    seconds: 50,
    slot: "bf-cost",
    prompt:
      "Breadth-first search, as in the lesson, runs on a connected graph of 1,000 vertices and 5,000 edges, kept as an adjacency list. How many times in all does it look at a neighbour, in `for w in graph[v]`?",
    question: { kind: "number" },
    key: { kind: "number", value: 10000 },
    wrong: ["5000", "1000", "6000"],
    explanation:
      "Every vertex is taken from the queue once, and its whole list is read. Each edge is in two lists, one for each end, so the lists hold 2 × 5,000 = 10,000 neighbours in all.",
    hints: ["How many times is each vertex taken from the queue?", "How many lists is each edge in?"],
    check: "2 * 5000",
  }),
  written({
    id: "bf-grid-far",
    concept: "ds.bfs",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 45,
    slot: "bf-dist",
    prompt:
      "Breadth-first search starts in a corner of a 5 by 5 grid of cells with no walls, moving up, down, left or right one cell at a time. What is the largest distance it finds?",
    question: { kind: "number" },
    key: { kind: "number", value: 8 },
    wrong: ["5", "4", "24"],
    explanation:
      "The far corner is 4 cells across and 4 down, and each move changes only one of those, so it is 4 + 4 = 8 moves away, the farthest of any cell.",
    hints: ["Which cell is farthest from the corner?", "Each move goes one cell across or one cell down, not both."],
    check: "(5 - 1) + (5 - 1)",
  }),
  written({
    id: "bf-which",
    concept: "ds.bfs",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 45,
    slot: "bf-dist",
    prompt:
      "Airports are vertices, and two are joined when a direct flight links them. Which search finds a route between two airports with the fewest flights?",
    question: { kind: "word" },
    key: {
      kind: "word",
      expected: "breadth-first",
      accept: ["breadth first", "breadth-first search", "breadth first search", "bfs"],
    },
    wrong: ["depth-first", "binary search", "linear search"],
    explanation:
      "Breadth-first search reaches every airport one flight away before any two flights away, so the first time it reaches an airport, it has used the fewest flights. Depth-first search can reach it first by a long way round.",
    hints: ["Which search goes out a layer at a time?"],
  }),
  written({
    id: "bf-maze",
    concept: "ds.bfs",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 150,
    slot: "bf-dist",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `from collections import deque

maze = [
    "S..#....",
    ".#.#.##.",
    ".#...#..",
    ".####.#.",
    "......#T",
]
rows, cols = len(maze), len(maze[0])
dist = {(0, 0): 0}
line = deque([(0, 0)])
while line:
    r, c = line.popleft()
    for nr, nc in [(r + 1, c), (r - 1, c), (r, c + 1), (r, c - 1)]:
        if 0 <= nr < rows and 0 <= nc < cols and maze[nr][nc] != "#" and (nr, nc) not in dist:
            dist[(nr, nc)] = dist[(r, c)] + 1
            line.append((nr, nc))
print(dist[(rows - 1, cols - 1)])
`,
    },
    key: { kind: "output", expected: "15" },
    explanation:
      "The search finds the fewest moves from S to T. The way down the left side is a dead end, as the # in the bottom row blocks it, so the route goes two cells right, two down, two right, two back up to the top row, three right and four down the last column: 15 moves.",
    hints: [
      "The program prints the fewest moves from the top left to the bottom right.",
      "Which openings lead towards T, and which are dead ends?",
    ],
  }),
  written({
    id: "bf-path",
    concept: "ds.bfs",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 100,
    slot: "bf-dist",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `from collections import deque

graph = {"a": ["b", "c"], "b": ["a", "d"], "c": ["a", "d", "e"], "d": ["b", "c", "f"], "e": ["c", "f"], "f": ["d", "e"]}
parent = {"a": None}
line = deque(["a"])
while line:
    v = line.popleft()
    for w in graph[v]:
        if w not in parent:
            parent[w] = v
            line.append(w)
path = []
v = "f"
while v is not None:
    path.append(v)
    v = parent[v]
print(path[::-1])
`,
    },
    key: { kind: "output", expected: "['a', 'b', 'd', 'f']" },
    explanation:
      "Each vertex records the vertex it was first reached from. d is first reached from b, which is taken before c, and f from d, which is taken before e. Following parents back from f gives f, d, b, a, reversed to a, b, d, f: one of the two shortest paths, the one found first.",
    hints: ["Record each vertex's parent as it joins the queue.", "Which of b and c is taken from the queue first?"],
  }),
  written({
    id: "bf-late",
    concept: "ds.bfs",
    mode: "reasoning",
    difficulty: 1,
    seconds: 120,
    slot: "bf-cost",
    prompt: "This search marks a vertex only when it is taken from the queue, not when it joins. What does it print?",
    question: {
      kind: "output",
      code: `from collections import deque

graph = {"A": ["B", "C", "E"], "B": ["A", "D"], "C": ["A", "D"], "E": ["A", "D"], "D": ["B", "C", "E"]}
visited = set()
line = deque(["A"])
joins = 0
while line:
    v = line.popleft()
    if v in visited:
        continue
    visited.add(v)
    for w in graph[v]:
        if w not in visited:
            line.append(w)
            if w == "D":
                joins += 1
print(joins)
`,
    },
    key: { kind: "output", expected: "3" },
    explanation:
      "B, C and E are each taken before D is, and each sees D not yet visited, so D joins the queue three times. The answer is still right, but the queue can hold a vertex once for every edge into it, which is why the lesson marks a vertex as it joins.",
    hints: ["Which vertices are taken from the queue before D is?", "Does each of them see D as visited?"],
  }),
  written({
    id: "bf-write-path",
    concept: "ds.bfs",
    mode: "reasoning",
    difficulty: 1,
    slot: "bf-dist",
    prompt:
      'Define `shortest_path(graph, start, goal)` that returns a list of the vertices on a path from `start` to `goal` with the fewest edges, both ends included, or `None` if there is no path. `graph` is an adjacency list. Then print `shortest_path({"a": ["b"], "b": ["a", "c", "d"], "c": ["b", "e"], "d": ["b"], "e": ["c"]}, "a", "e")`.',
    question: {
      kind: "code",
      fileName: "path.py",
      starterCode: `from collections import deque


def shortest_path(graph, start, goal):
    return None
`,
      tests: `def is_path(graph, path, start, goal):
    return path[0] == start and path[-1] == goal and all(b in graph[a] for a, b in zip(path, path[1:]))


def test_small():
    graph = {1: [2, 3], 2: [1, 4], 3: [1, 4], 4: [2, 3, 5], 5: [4]}
    path = shortest_path(graph, 1, 5)
    expect_equal(is_path(graph, path, 1, 5), True, f"{path} is not a path from 1 to 5")
    expect_equal(len(path), 4)


def test_start_is_goal():
    expect_equal(shortest_path({1: [2], 2: [1]}, 1, 1), [1])


def test_no_path():
    expect_equal(shortest_path({1: [2], 2: [1], 3: []}, 1, 3), None)


def test_many_ways():
    # A ladder 30 rungs long has more paths than any search could list, and the shortest takes 30 steps.
    graph = {}
    for k in range(31):
        graph[("l", k)] = [("r", k)] + [("l", j) for j in (k - 1, k + 1) if 0 <= j <= 30]
        graph[("r", k)] = [("l", k)] + [("r", j) for j in (k - 1, k + 1) if 0 <= j <= 30]
    path = shortest_path(graph, ("l", 0), ("l", 30))
    expect_equal(is_path(graph, path, ("l", 0), ("l", 30)), True)
    expect_equal(len(path), 31)


def test_program():
    expect_equal(output(), "['a', 'b', 'c', 'e']\\n")
`,
    },
    solution: `from collections import deque


def shortest_path(graph, start, goal):
    came_from = {start: None}
    queue = deque([start])
    while queue:
        node = queue.popleft()
        if node == goal:
            route = []
            while node is not None:
                route.append(node)
                node = came_from[node]
            return route[::-1]
        for nxt in graph[node]:
            if nxt not in came_from:
                came_from[nxt] = node
                queue.append(nxt)
    return None


print(shortest_path({"a": ["b"], "b": ["a", "c", "d"], "c": ["b", "e"], "d": ["b"], "e": ["c"]}, "a", "e"))
`,
    hints: [
      "Run breadth-first search from start, recording each vertex's parent.",
      "Once goal is reached, follow the parents back to start and reverse the list.",
    ],
  }),
  written({
    id: "gs-prove",
    concept: "ds.bfs",
    mode: "reasoning",
    difficulty: 1,
    slot: "gs-prove",
    ...proof(
      "Breadth-first search, as in the lesson, puts `start` in `dist` and in the queue; then, until the queue is empty, it takes a vertex $v$ from the front and gives every neighbour of $v$ not yet in `dist` a distance and puts it at the back. Prove that every vertex joined to `start` by a path is in `dist` when the search ends.",
      {
        rubric: [
          {
            criterion: "strategy",
            guide: "Takes a path start = v₀, v₁, …, v_k and proves by induction on i that each v_i ends up in dist.",
            concepts: ["dm.induction", "dm.graphs"],
          },
          {
            criterion: "justified",
            guide:
              "Justifies the step: a vertex given a distance is put in the queue at that moment, every vertex in the queue is taken out, because the search runs until the queue is empty, and taking v_i out leaves each of its neighbours, v_{i+1} among them, in dist.",
            concepts: ["ds.bfs"],
          },
          {
            criterion: "cases",
            guide:
              "Covers the base case, start in dist from the beginning, and that the search ends: a vertex joins the queue only when it first gets a distance, so at most once.",
            concepts: ["dm.induction"],
          },
          {
            criterion: "conclusion",
            guide: "Concludes that v_k, and so every vertex joined to start by a path, is in dist at the end.",
          },
        ],
        solution: [
          "Let $v_0, v_1, \\ldots, v_k$ be a path with $v_0$ = `start`. We prove by induction on $i$ that $v_i$ is in `dist` when the search ends.",
          "First, the search ends: a vertex joins the queue only when it is first given a distance, so each joins at most once, and each pass of the loop removes one.",
          "Base case: $v_0$ = `start` is in `dist` from the beginning, and nothing is ever removed from `dist`.",
          "Step: suppose $v_i$ is in `dist`. It was put in the queue when it was given its distance, and since the loop runs until the queue is empty, $v_i$ is taken out at some pass.",
          "In that pass every neighbour of $v_i$ not yet in `dist` is added to it, so afterwards $v_{i+1}$, a neighbour of $v_i$, is in `dist`.",
          "By induction $v_k$ is in `dist`. As the path was any path from `start`, every vertex joined to `start` by a path is in `dist`. $\\blacksquare$",
        ].join("\n"),
        anchors: [
          {
            label: "complete",
            answer: [
              "Take a path start = v0, v1, ..., vk. Each vertex enters the queue only when it gets its distance, so at most once, and each pass takes one out: the search ends.",
              "Induction on i. v0 = start is in dist from the beginning, and dist only grows.",
              "If vi is in dist, it went into the queue then, and the loop runs until the queue is empty, so vi is taken out. That pass puts every neighbour of vi without a distance into dist, so v(i+1) is in dist after it.",
              "So vk is in dist at the end, and this holds for any vertex joined to start by a path.",
            ].join("\n"),
            scores: { strategy: 2, justified: 2, cases: 2, conclusion: 2 },
            failsAt: null,
          },
          {
            label: "the step taken for granted",
            answer: [
              "Induction along a path start = v0, ..., vk. v0 is in dist at the start.",
              "If vi is in dist then it was queued, so it comes out, and then its neighbour v(i+1) gets a distance if it has none.",
              "So every vertex of the path, vk included, is in dist.",
            ].join("\n"),
            scores: { strategy: 2, justified: 1, cases: 1, conclusion: 2 },
            failsAt: null,
          },
          {
            label: "every vertex",
            answer: [
              "Breadth-first search looks at every vertex of the graph, so every vertex gets a distance.",
              "In particular the vertices joined to start by a path do.",
            ].join("\n"),
            scores: { strategy: 0, justified: 0, cases: 0, conclusion: 1 },
            failsAt: 1,
            failure: "unjustified-step",
          },
          {
            label: "assumes what it proves",
            answer: [
              "Induction on the distance d from start. A vertex at distance 0 is start, which is in dist.",
              "A vertex at distance d + 1 has a neighbour at distance d, which is in dist by the hypothesis, so the vertex is in dist too.",
              "So every vertex joined to start is in dist.",
            ].join("\n"),
            scores: { strategy: 2, justified: 0, cases: 1, conclusion: 1 },
            failsAt: 2,
            failure: "unjustified-step",
          },
        ],
        hints: [
          "Fix a path from start and work along it, one vertex at a time.",
          "Why is every vertex that gets a distance eventually taken from the queue?",
        ],
      },
    ),
  }),

  // Depth first.
  written({
    id: "df-order",
    concept: "ds.dfs",
    mode: "fluency",
    difficulty: 0,
    seconds: 55,
    slot: "df-order",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `${DFS}

graph = {1: [2, 5], 2: [1, 3, 4], 3: [2, 6], 4: [2], 5: [1, 6], 6: [3, 5, 7], 7: [6]}
print(dfs(graph, 1, set(), []))
`,
    },
    key: { kind: "output", expected: "[1, 2, 3, 6, 5, 7, 4]" },
    wrong: ["[1, 2, 5, 3, 4, 6, 7]", "[1, 2, 3, 6, 7, 5, 4]", "[1, 2, 3, 4, 5, 6, 7]"],
    explanation:
      "From 1 it goes to 2, then 3, then 6, then 5, whose neighbours are all seen. Back at 6 it goes on to 7. Back at 2, 4 is still unseen, so it is last. Depth-first search follows each path as far as it can before backing up.",
    hints: [
      "Follow the first unseen neighbour each time.",
      "When a vertex has nothing new, go back to the vertex before it.",
    ],
  }),
  written({
    id: "df-stack-order",
    concept: "ds.dfs",
    mode: "fluency",
    difficulty: 0.5,
    seconds: 60,
    slot: "df-order",
    prompt: "This search uses a stack and pushes each vertex's neighbours in the order listed. What does it print?",
    question: {
      kind: "output",
      code: `graph = {1: [2, 5], 2: [1, 3, 4], 3: [2, 6], 4: [2], 5: [1, 6], 6: [3, 5, 7], 7: [6]}
stack = [1]
order = []
while stack:
    v = stack.pop()
    if v not in order:
        order.append(v)
        for w in graph[v]:
            if w not in order:
                stack.append(w)
print(order)
`,
    },
    key: { kind: "output", expected: "[1, 5, 6, 7, 3, 2, 4]" },
    wrong: ["[1, 2, 3, 6, 5, 7, 4]", "[1, 2, 5, 3, 4, 6, 7]", "[1, 5, 6, 3, 2, 4, 7]"],
    explanation:
      "Pushing 2 then 5 leaves 5 on top, so 5 is visited first. From 5 it pushes 6; from 6 it pushes 3 then 7, and takes 7. Then 3, which pushes 2, then 2, which pushes 4. It is still depth first, but it takes the neighbours last first.",
    hints: ["The last item pushed is the first popped.", "Write the stack down after each vertex is visited."],
  }),
  written({
    id: "df-components",
    concept: "ds.dfs",
    mode: "fluency",
    difficulty: 0,
    seconds: 50,
    slot: "df-components",
    prompt:
      "A graph has vertices 1 to 9 and edges $1$–$2$, $2$–$3$, $4$–$5$, $6$–$7$, $7$–$8$ and $8$–$6$. How many connected components does it have?",
    question: { kind: "number" },
    key: { kind: "number", value: 4 },
    wrong: ["3", "6", "9"],
    explanation:
      "The pieces are {1, 2, 3}, {4, 5}, {6, 7, 8} and {9}, which has no edges but is a component on its own: 4. A depth-first search from each vertex not yet seen finds them one at a time.",
    hints: ["Group the vertices joined by paths.", "A vertex with no edges is a component by itself."],
    check: "len([{1, 2, 3}, {4, 5}, {6, 7, 8}, {9}])",
  }),
  written({
    id: "df-calls",
    concept: "ds.dfs",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "df-order",
    prompt:
      "The lesson's recursive `dfs` runs from one vertex of a connected graph with 10 vertices and 20 edges. How many times is `dfs` called in all, the first call included?",
    question: { kind: "number" },
    key: { kind: "number", value: 10 },
    wrong: ["20", "9", "40"],
    explanation:
      "dfs is called only on a vertex not yet seen, and the call marks it seen, so each vertex gets exactly one call. The graph is connected, so all 10 are reached: 10 calls, however many edges there are.",
    hints: ["When is dfs called on a vertex?", "Can it be called twice on the same vertex?"],
    check: "10",
  }),
  written({
    id: "df-recursion",
    concept: "ds.dfs",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 40,
    slot: "df-order",
    prompt:
      "A recursive depth-first search runs along a path of 5,000 vertices, calling itself once for each. With Python's usual settings, which error stops it?",
    question: { kind: "word" },
    key: { kind: "word", expected: "RecursionError" },
    wrong: ["MemoryError", "IndexError", "OverflowError"],
    explanation:
      "Each call waits on the call stack until the one it made returns, and Python allows about 1,000 frames before raising RecursionError. A search with its own stack, a list, has no such limit.",
    hints: ["How deep does the call stack get?", "Python limits how many calls can wait at once."],
  }),
  written({
    id: "df-back-edges",
    concept: "ds.dfs",
    mode: "reasoning",
    difficulty: 1,
    seconds: 90,
    slot: "df-components",
    prompt:
      "Depth-first search runs on a connected graph with 12 vertices and 15 edges. How many of the edges does it never use to reach a new vertex?",
    question: { kind: "number" },
    key: { kind: "number", value: 4 },
    explanation:
      "Each vertex but the start is reached once, along one edge, so the search uses 11 edges, and they form a spanning tree. The other 15 − 11 = 4 edges each lead to a vertex already seen, and each closes a cycle.",
    hints: [
      "How many vertices are reached for the first time along an edge?",
      "A tree on 12 vertices has how many edges?",
    ],
    check: "15 - (12 - 1)",
  }),
  written({
    id: "df-topo",
    concept: "ds.dfs",
    mode: "reasoning",
    difficulty: 1,
    seconds: 120,
    slot: "df-components",
    prompt: "Each task lists the tasks that must be done before it. What does this program print?",
    question: {
      kind: "output",
      code: `needs = {"deploy": ["test", "build"], "test": ["build"], "build": ["fetch"], "fetch": [], "docs": ["fetch"]}
done = []


def finish(task):
    if task in done:
        return
    for before in needs[task]:
        finish(before)
    done.append(task)


for task in needs:
    finish(task)
print(done)
`,
    },
    key: { kind: "output", expected: "['fetch', 'build', 'test', 'deploy', 'docs']" },
    explanation:
      "finish goes depth first through what each task needs and records a task only once all it needs is recorded. deploy needs test, which needs build, which needs fetch: fetch, build and test are recorded, then deploy. docs needs only fetch, already done. Every task comes after the tasks it needs: a topological order.",
    hints: ["A task is appended only after everything it needs.", "Follow deploy first, as the loop does."],
  }),
  written({
    id: "df-islands",
    concept: "ds.dfs",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 120,
    slot: "df-components",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `grid = [
    "##..#",
    "#...#",
    "..#..",
    "....#",
    "##..#",
]
rows, cols = len(grid), len(grid[0])
seen = set()
islands = 0
for r in range(rows):
    for c in range(cols):
        if grid[r][c] == "#" and (r, c) not in seen:
            islands += 1
            todo = [(r, c)]
            while todo:
                y, x = todo.pop()
                if (y, x) in seen:
                    continue
                seen.add((y, x))
                for ny, nx in [(y + 1, x), (y - 1, x), (y, x + 1), (y, x - 1)]:
                    if 0 <= ny < rows and 0 <= nx < cols and grid[ny][nx] == "#":
                        todo.append((ny, nx))
print(islands)
`,
    },
    key: { kind: "output", expected: "5" },
    explanation:
      "Each # not yet seen starts a new island, and the search marks every # joined to it up, down, left or right. The islands are the three cells at the top left, the two down the top right, the single cell in the middle, the two lower down on the right, and the two at the bottom left: 5. Cells touching only at a corner are not joined.",
    hints: ["Cells are joined only up, down, left or right.", "Count the groups of # joined that way."],
  }),
  written({
    id: "df-write-components",
    concept: "ds.dfs",
    mode: "reasoning",
    difficulty: 1,
    slot: "df-components",
    prompt:
      "Define `components(graph)` that returns the connected components of the graph `graph`, an adjacency list, as a list of lists: each component's vertices sorted, and the components in order of their smallest vertex. It must cope with a path of 20,000 vertices, too deep for recursion. Then print `components({1: [3], 2: [], 3: [1, 5], 4: [6], 5: [3], 6: [4]})`.",
    question: {
      kind: "code",
      fileName: "components.py",
      starterCode: `def components(graph):
    return [sorted(graph)]
`,
      tests: `def test_examples():
    expect_equal(components({}), [])
    expect_equal(components({1: []}), [[1]])
    expect_equal(components({1: [2], 2: [1], 3: []}), [[1, 2], [3]])
    expect_equal(components({"b": ["c"], "c": ["b"], "a": []}), [["a"], ["b", "c"]])


def test_a_cycle():
    expect_equal(components({1: [2, 3], 2: [1, 3], 3: [1, 2], 4: [5], 5: [4]}), [[1, 2, 3], [4, 5]])


def test_deep():
    n = 20_000
    graph = {v: [w for w in (v - 1, v + 1) if 0 <= w < n] for v in range(n)}
    graph[n] = []
    expect_equal(components(graph), [list(range(n)), [n]])


def test_program():
    expect_equal(output(), "[[1, 3, 5], [2], [4, 6]]\\n")
`,
    },
    solution: `def components(graph):
    found = set()
    pieces = []
    for first in sorted(graph):
        if first in found:
            continue
        piece = []
        todo = [first]
        found.add(first)
        while todo:
            node = todo.pop()
            piece.append(node)
            for nxt in graph[node]:
                if nxt not in found:
                    found.add(nxt)
                    todo.append(nxt)
        pieces.append(sorted(piece))
    return pieces


print(components({1: [3], 2: [], 3: [1, 5], 4: [6], 5: [3], 6: [4]}))
`,
    hints: [
      "Search from each vertex not yet found, in sorted order; each search finds one component.",
      "Use a list as a stack instead of recursion, so a long path cannot overflow the call stack.",
    ],
  }),
];
