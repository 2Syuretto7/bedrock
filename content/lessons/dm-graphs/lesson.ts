import { defineLesson } from "@/content/types";

export const lesson = defineLesson({
  id: "dm-graphs",
  title: "Graphs and trees",
  dek: "Points joined by lines: friendships, road maps, computer networks and the steps of a computation. Degrees and the handshake lemma, paths and the pieces a graph falls into, and graphs as a program keeps them. Then trees, the graphs that connect their points with as few lines as possible, and why every tree on n points has n − 1 of them.",
  minutes: 55,
  teaches: [
    {
      id: "dm.graphs",
      title:
        "Graphs: vertices and edges, degree and the handshake lemma, paths, cycles and connected components, and graphs kept as adjacency lists",
    },
    {
      id: "dm.trees",
      title:
        "Trees: connected graphs with no cycle, n − 1 edges, exactly one path between any two vertices, leaves, forests and spanning trees",
    },
  ],
  requires: ["dm.sets", "dm.relations", "dm.induction", "count.combinations", "dm.congruences", "dm.bezout"],
  revisits: ["dm.strong-induction", "py.dicts", "py.sets"],
  links: [
    {
      type: "applies",
      from: "dm.relations",
      to: "dm.graphs",
      note: "Being joined by a path is an equivalence relation on a graph's vertices, and its classes are the graph's connected components.",
    },
    {
      type: "applies",
      from: "dm.bezout",
      to: "dm.graphs",
      note: "Joining each of 0 to n − 1 to the vertices k either side of it, modulo n, reaches from 0 exactly the multiples of gcd(n, k), so the graph is connected exactly when n and k are coprime.",
    },
    {
      type: "applies",
      from: "dm.strong-induction",
      to: "dm.trees",
      note: "Removing any edge of a tree leaves two smaller trees, so a strong induction on the number of vertices proves that every tree on n vertices has n − 1 edges.",
    },
  ],
});
