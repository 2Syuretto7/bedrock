import { defineLesson } from "@/content/types";

export const lesson = defineLesson({
  id: "dm-trees",
  title: "Trees",
  dek: "The graphs that connect their vertices with as few edges as possible. Why every tree on n vertices has n − 1 edges and one path between any two vertices; spanning trees and forests, and Cayley's count of them; and rooted and binary trees, how many nodes fit in a given height, and how a list keeps one.",
  minutes: 55,
  teaches: [
    {
      id: "dm.trees",
      title: "Trees: connected with no cycle, n − 1 edges, one path between any two vertices",
    },
    { id: "dm.spanning-trees", title: "Spanning trees, and forests" },
    { id: "dm.rooted-trees", title: "Rooted and binary trees: height, leaves, and how many nodes fit" },
  ],
  requires: ["dm.graphs", "dm.connectivity", "dm.induction", "dm.strong-induction"],
  revisits: [
    "dm.recursive-definitions",
    "count.combinations",
    "seq.geometric-sum",
    "ex.logarithms",
    "num.binary",
    "py.lists",
  ],
  links: [
    {
      type: "applies",
      from: "dm.strong-induction",
      to: "dm.trees",
      note: "Removing any edge of a tree leaves two smaller trees, so a strong induction on the number of vertices proves that every tree on n vertices has n − 1 edges.",
    },
    {
      type: "applies",
      from: "seq.geometric-sum",
      to: "dm.rooted-trees",
      note: "Depth d of a binary tree holds at most 2ᵈ nodes, so a binary tree of height h holds at most 1 + 2 + ⋯ + 2ʰ = 2ʰ⁺¹ − 1.",
    },
    {
      type: "applies",
      from: "dm.recursive-definitions",
      to: "dm.rooted-trees",
      note: "A binary tree is either empty or a root with a left and a right binary tree below it, a recursive definition, so facts about binary trees are proved by induction on that definition.",
    },
    {
      type: "applies",
      from: "ex.logarithms",
      to: "dm.rooted-trees",
      note: "A binary tree with n nodes has height at least log₂(n + 1) − 1, which is why a well-balanced tree reaches any of a million nodes in about twenty steps.",
    },
  ],
});
