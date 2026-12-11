import { defineLesson } from "@/content/types";

export const lesson = defineLesson({
  id: "ds-weighted-graphs",
  title: "Weighted graphs",
  dek: "Give every edge a length or a cost. Dijkstra's algorithm finds the cheapest route from a start by settling the nearest vertex first, with a heap in place of breadth-first search's queue. Union–find keeps track of which vertices are already joined in nearly constant time, and with it Kruskal's algorithm joins every vertex as cheaply as possible, in a minimum spanning tree; Prim's algorithm grows the same tree from one vertex.",
  minutes: 60,
  teaches: [
    {
      id: "ds.dijkstra",
      title:
        "Dijkstra's algorithm: settling the nearest vertex not yet settled, with a heap, for shortest paths when no weight is negative, parents to rebuild a path, and time (V + E) log V",
    },
    {
      id: "ds.union-find",
      title:
        "Union–find: a forest of parent references for sets that only merge, find with path compression and union by size, in nearly constant time each",
    },
    {
      id: "ds.mst",
      title:
        "Minimum spanning trees: Kruskal's algorithm with union–find, Prim's algorithm with a heap, and the cut property that makes both right",
    },
  ],
  requires: ["ds.bfs", "ds.dfs", "ds.heaps", "dm.graphs", "dm.trees", "py.dicts", "ds.big-o"],
  revisits: [
    "ds.top-k",
    "ds.topological-sort",
    "ds.merge-sort",
    "ds.amortised",
    "ds.balanced-trees",
    "dm.relations",
    "dm.induction",
    "py.tuples",
    "ex.logarithms",
  ],
  links: [
    {
      type: "contrasts",
      from: "ds.bfs",
      to: "ds.dijkstra",
      note: "With every weight 1, Dijkstra's algorithm settles the vertices in the order breadth-first search reaches them: the heap does the queue's work when lengths differ.",
    },
    {
      type: "applies",
      from: "ds.heaps",
      to: "ds.dijkstra",
      note: "Dijkstra's algorithm keeps the vertices it has reached in a heap by distance, so the nearest is always a pop away.",
    },
    {
      type: "applies",
      from: "dm.relations",
      to: "ds.union-find",
      note: "Union–find keeps the classes of an equivalence relation that only grows: each set is a class, and union merges two of them.",
    },
    {
      type: "applies",
      from: "ds.union-find",
      to: "ds.mst",
      note: "Kruskal's algorithm asks union–find, for each edge, whether its ends are already joined, which is the question of whether it would close a cycle.",
    },
    {
      type: "contrasts",
      from: "ds.dijkstra",
      to: "ds.mst",
      note: "Prim's algorithm is Dijkstra's with one change, an edge's own weight in place of the length of the path through it, and it finds the lightest tree joining everything rather than the shortest route from one vertex.",
    },
  ],
  tries: [
    {
      id: "wg-try-compress",
      fileName: "compress.py",
      code: 'def steps_to_find_all(n, compress):\n    parent = list(range(n))\n    for k in range(n - 1):\n        parent[k] = k + 1\n    steps = 0\n    for x in range(n):\n        root = x\n        while parent[root] != root:\n            root = parent[root]\n            steps += 1\n        if compress:\n            while parent[x] != root:\n                parent[x], x = root, parent[x]\n    return steps\n\n\nfor n in [10, 100, 1000]:\n    print(n, "elements:", steps_to_find_all(n, False), "steps without compression,", steps_to_find_all(n, True), "with")\n',
    },
  ],
});
