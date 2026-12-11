import { defineLesson } from "@/content/types";

export const lesson = defineLesson({
  id: "ds-backtracking",
  title: "Backtracking",
  dek: "Some answers are arrangements, not numbers: queens that do not attack one another, a subset with a given sum, every ordering of a list. Backtracking builds an arrangement one choice at a time, explores each choice in turn, and undoes it before trying the next. Pruning makes it practical: a partial arrangement that cannot be completed, or cannot beat the best found so far, is abandoned at once, with everything below it.",
  minutes: 50,
  teaches: [
    {
      id: "ds.backtracking",
      title:
        "Backtracking: a depth-first search of partial solutions that chooses, explores and undoes each choice, generating every subset, ordering and selection, and placing queens one row at a time",
    },
    {
      id: "ds.pruning",
      title:
        "Pruning: abandoning a partial solution as soon as no completion can succeed, checking constraints at each step, bounding by the best found so far, and choosing the most constrained choice first",
    },
  ],
  requires: ["ds.dfs", "py.recursion", "py.list-methods", "py.aliasing", "count.permutations", "count.combinations"],
  revisits: [
    "ds.dp",
    "ds.dp-tables",
    "ds.dp-reconstruction",
    "ds.greedy",
    "ds.recursion-trees",
    "ds.big-o",
    "dm.induction",
    "py.call-stack",
  ],
  links: [
    {
      type: "applies",
      from: "ds.dfs",
      to: "ds.backtracking",
      note: "Backtracking is depth-first search on a tree that is never built: each node a partial solution, each child one more choice, and going back up a choice undone.",
    },
    {
      type: "formalises",
      from: "ds.backtracking",
      to: "ds.pruning",
      note: "Pruning is what turns backtracking from trying every arrangement into trying only those that could still succeed.",
    },
    {
      type: "contrasts",
      from: "ds.dp-tables",
      to: "ds.backtracking",
      note: "A table for subset sums says whether a total can be made, in time proportional to the items times the total; backtracking lists every subset that makes it, which may be exponentially many.",
    },
    {
      type: "applies",
      from: "ds.greedy",
      to: "ds.pruning",
      note: "A greedy fill of a knapsack that may take fractions gives an upper bound on what a branch can still reach, and branch and bound prunes every branch whose bound cannot beat the best found.",
    },
  ],
  tries: [
    {
      id: "bk-try-queens",
      fileName: "queens.py",
      code: 'def count(n, prune):\n    queens, nodes, solutions = [], [0], [0]\n\n    def ok(qs):\n        return all(qs[a] != qs[b] and abs(qs[a] - qs[b]) != b - a for a in range(len(qs)) for b in range(a + 1, len(qs)))\n\n    def go():\n        nodes[0] += 1\n        if prune and not ok(queens):\n            return\n        if len(queens) == n:\n            solutions[0] += ok(queens)\n            return\n        for col in range(n):\n            queens.append(col)\n            go()\n            queens.pop()\n\n    go()\n    return solutions[0], nodes[0]\n\n\nfor n in range(4, 7):\n    print(n, "pruned", count(n, True), "unpruned", count(n, False))\n',
    },
  ],
});
