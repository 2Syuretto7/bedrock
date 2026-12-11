import { defineLesson } from "@/content/types";

export const lesson = defineLesson({
  id: "ds-greedy",
  title: "Greedy algorithms",
  dek: "A greedy algorithm builds its answer one choice at a time, always taking what looks best now and never going back. Sometimes that is exactly right: the meeting that ends first, the coin that is largest, the job that is shortest. Sometimes it is wrong, and a small example shows it. An exchange argument tells the two apart, by turning any best answer into the greedy one without making it worse.",
  minutes: 55,
  teaches: [
    {
      id: "ds.greedy",
      title:
        "Greedy algorithms: taking the choice that looks best now and never undoing it, scheduling the most meetings by earliest finish, the fewest rooms, change in coins, and filling a knapsack that takes fractions",
    },
    {
      id: "ds.exchange-argument",
      title:
        "Exchange arguments: proving a greedy algorithm right by swapping its choice into any best answer without making it worse, swapping neighbours in an order, and finding a counterexample when the greedy choice fails",
    },
  ],
  requires: ["ds.mst", "ds.dijkstra", "ds.merge-sort", "ds.heaps", "dm.induction", "py.first-class"],
  revisits: [
    "ds.bfs",
    "ds.bst",
    "ds.union-find",
    "ds.top-k",
    "logic.proof-methods",
    "py.tuples",
    "ds.running-time",
    "py.dict-loops",
  ],
  links: [
    {
      type: "formalises",
      from: "ds.greedy",
      to: "ds.exchange-argument",
      note: "An exchange argument is what makes a greedy rule a proved algorithm rather than a hopeful one: it shows some best answer begins with the greedy choice.",
    },
    {
      type: "applies",
      from: "ds.mst",
      to: "ds.greedy",
      note: "Kruskal's and Prim's algorithms are greedy, and the cut property is the exchange argument that proves them right.",
    },
    {
      type: "applies",
      from: "logic.proof-methods",
      to: "ds.exchange-argument",
      note: "Many exchange arguments run as a contradiction: suppose no best answer agrees with the greedy choice, take the one that agrees longest, and swap to agree longer.",
    },
  ],
  tries: [
    {
      id: "gr-try-coins",
      fileName: "coins.py",
      code: 'from collections import deque\n\n\ndef greedy_coins(amount, coins):\n    used = 0\n    for coin in sorted(coins, reverse=True):\n        used += amount // coin\n        amount %= coin\n    return used\n\n\ndef fewest_coins(amount, coins):\n    # Breadth-first search over amounts: each edge adds one coin.\n    steps = {0: 0}\n    line = deque([0])\n    while line:\n        a = line.popleft()\n        if a == amount:\n            return steps[a]\n        for c in coins:\n            if a + c <= amount and a + c not in steps:\n                steps[a + c] = steps[a] + 1\n                line.append(a + c)\n\n\nfor coins in [[1, 2, 5, 10, 20, 50], [1, 3, 4], [1, 10, 25]]:\n    bad = [a for a in range(1, 100) if greedy_coins(a, coins) != fewest_coins(a, coins)]\n    print(coins, "greedy is beaten at", len(bad), "amounts below 100, first", bad[:1])\n',
    },
  ],
});
