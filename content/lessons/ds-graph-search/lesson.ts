import { defineLesson } from "@/content/types";

export const lesson = defineLesson({
  id: "ds-graph-search",
  title: "Searching a graph",
  dek: "Visit every vertex a graph can reach from a start, each once. Breadth-first search goes out a layer at a time with a queue and finds the fewest steps to everything, which solves mazes and puzzles; depth-first search goes as deep as it can before turning back, with recursion or a stack, and finds a graph's pieces. When edges have directions and no cycle, either way puts the vertices in an order that every edge follows. All take time in proportion to the vertices and edges.",
  minutes: 60,
  teaches: [
    {
      id: "ds.bfs",
      title:
        "Breadth-first search: exploring a graph a layer at a time with a queue and a set of vertices seen, shortest paths by number of edges, parents to rebuild a path, grids and puzzles as graphs, and time in proportion to V + E",
    },
    {
      id: "ds.dfs",
      title:
        "Depth-first search: going as deep as possible before turning back, by recursion or with a stack, connected components, and the cycles every edge beyond a spanning tree closes",
    },
    {
      id: "ds.topological-sort",
      title:
        "Topological order of a directed graph with no cycle: finishing order in depth-first search, Kahn's algorithm with counts of edges coming in, and why an order exists exactly when there is no cycle",
    },
  ],
  requires: ["dm.graphs", "dm.connectivity", "ds.stacks-queues", "py.recursion", "py.sets", "py.dicts", "ds.big-o"],
  revisits: [
    "dm.trees",
    "dm.spanning-trees",
    "dm.euler-paths",
    "ds.heaps",
    "dm.relations",
    "dm.partial-orders",
    "py.call-stack",
    "py.tuples",
    "py.nested-loops",
    "dm.induction",
    "ds.binary-trees",
    "ds.hashing-patterns",
  ],
  links: [
    {
      type: "applies",
      from: "dm.connectivity",
      to: "ds.bfs",
      note: "Breadth-first search finds the component of its start and the length of a shortest path to every vertex in it, so it measures distances in a graph.",
    },
    {
      type: "applies",
      from: "dm.spanning-trees",
      to: "ds.bfs",
      note: "The parent breadth-first search records for each vertex it reaches joins it by one edge to a vertex one step nearer the start, and those edges make a spanning tree of the component: the tree of shortest paths.",
    },
    {
      type: "applies",
      from: "dm.relations",
      to: "ds.dfs",
      note: "Being joined by a path is an equivalence relation, and the vertices each new depth-first search reaches are one of its classes, a connected component.",
    },
    {
      type: "applies",
      from: "ds.dfs",
      to: "ds.topological-sort",
      note: "Finishing each vertex only after everything it leads to is finished, as depth-first search does, lists a graph with no cycle in topological order, backwards.",
    },
    {
      type: "applies",
      from: "dm.relations",
      to: "ds.topological-sort",
      note: "Must come before is a partial order on the tasks of a graph with no cycle, and a topological order is a total order that agrees with it wherever it says anything.",
    },
    {
      type: "contrasts",
      from: "ds.bfs",
      to: "ds.dfs",
      note: "The two searches differ in one line: taking the oldest waiting vertex from a queue goes out a layer at a time, and taking the newest from a stack goes as deep as it can.",
    },
  ],
  tries: [
    {
      id: "gs-try-deep",
      fileName: "deep.py",
      code: 'graph = {v: [v + 1] for v in range(5000)}\ngraph[5000] = []\n\n\ndef visit(v, seen):\n    seen.add(v)\n    for w in graph[v]:\n        if w not in seen:\n            visit(w, seen)\n\n\ntry:\n    visit(0, set())\nexcept RecursionError as error:\n    print("recursion:", error)\n\nseen = set()\nstack = [0]\nwhile stack:\n    v = stack.pop()\n    if v not in seen:\n        seen.add(v)\n        stack.extend(graph[v])\nprint("stack:", len(seen), "vertices visited")\n',
    },
  ],
});
