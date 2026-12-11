import { defineLesson } from "@/content/types";

export const lesson = defineLesson({
  id: "dm-graphs",
  title: "Graphs",
  dek: "Points joined by lines: friendships, road maps, computer networks and the steps of a computation. Degrees and the handshake lemma, with graphs kept as adjacency lists; paths, cycles and the components a graph falls into; and Euler's theorem, the first about graphs, which says from the degrees alone whether a graph can be drawn in one stroke.",
  minutes: 55,
  teaches: [
    { id: "dm.graphs", title: "Graphs: vertices, edges, degree and the handshake lemma, as adjacency lists" },
    { id: "dm.connectivity", title: "Paths, cycles and connected components" },
    {
      id: "dm.euler-paths",
      title: "Euler paths and circuits: when a graph can be drawn without lifting the pen",
    },
  ],
  requires: [
    "dm.sets",
    "dm.equivalence-classes",
    "dm.strong-induction",
    "count.combinations",
    "dm.congruences",
    "dm.bezout",
  ],
  revisits: ["dm.relations", "dm.pigeonhole", "dm.induction", "py.dicts", "py.sets"],
  links: [
    {
      type: "applies",
      from: "dm.equivalence-classes",
      to: "dm.connectivity",
      note: "Being joined by a path is an equivalence relation on a graph's vertices, and its classes are the graph's connected components.",
    },
    {
      type: "applies",
      from: "dm.bezout",
      to: "dm.connectivity",
      note: "Joining each of 0 to n − 1 to the vertices k either side of it, modulo n, reaches from 0 exactly the multiples of gcd(n, k), so the graph is connected exactly when n and k are coprime.",
    },
    {
      type: "applies",
      from: "dm.strong-induction",
      to: "dm.euler-paths",
      note: "Removing one closed walk from a graph whose degrees are all even leaves smaller pieces whose degrees are still even, so a strong induction on the number of edges finds an Euler circuit.",
    },
    {
      type: "applies",
      from: "dm.pigeonhole",
      to: "dm.connectivity",
      note: "Two vertices that each have at least (n − 1)/2 neighbours, and are not adjacent, have n − 1 neighbours between them among n − 2 other vertices, so they share one.",
    },
  ],
});
