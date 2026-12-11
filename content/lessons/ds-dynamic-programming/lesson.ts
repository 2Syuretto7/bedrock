import { defineLesson } from "@/content/types";

export const lesson = defineLesson({
  id: "ds-dynamic-programming",
  title: "Dynamic programming",
  dek: "When no greedy choice is safe, try every choice, but work out each smaller problem only once. A recursion that asks the same question many times becomes fast when it remembers its answers, and faster still as a table filled from the smallest problem up. Coin change, ways to climb, the longest rising run of a sequence and the number of search trees all fall to the same recipe.",
  minutes: 55,
  teaches: [
    {
      id: "ds.dp",
      title:
        "Dynamic programming: overlapping subproblems and optimal substructure, memoising a recursion with a dictionary or functools.cache, filling a table from the base cases up, and counting the work as subproblems times the work for each",
    },
    {
      id: "ds.dp-sequences",
      title:
        "Dynamic programming on sequences: the fewest coins and the number of ways to make an amount, the longest increasing subsequence, the best total of items no two of which are neighbours, and the number of search trees on n keys",
    },
  ],
  requires: [
    "ds.greedy",
    "ds.exchange-argument",
    "py.recursion",
    "py.dicts",
    "py.decorators",
    "ds.big-o",
    "dm.strong-induction",
    "ds.recursion-trees",
  ],
  revisits: [
    "ds.bst",
    "ds.binary-trees",
    "ds.divide-conquer",
    "ds.topological-sort",
    "ds.bisect",
    "ds.hash-tables",
    "ds.bfs",
    "seq.recurrence",
  ],
  links: [
    {
      type: "contrasts",
      from: "ds.divide-conquer",
      to: "ds.dp",
      note: "Both solve a problem from smaller ones, but divide and conquer's halves never overlap, so there is nothing to remember; dynamic programming pays off exactly when the same smaller problem comes up again and again.",
    },
    {
      type: "contrasts",
      from: "ds.greedy",
      to: "ds.dp",
      note: "A greedy algorithm commits to one choice at each step; dynamic programming tries every choice and keeps the best, which is slower but right even where no exchange argument holds.",
    },
    {
      type: "applies",
      from: "dm.strong-induction",
      to: "ds.dp",
      note: "A table filled from the base cases up is a strong induction run as a program: each value is worked out from values for smaller cases that are already known.",
    },
    {
      type: "applies",
      from: "ds.dp",
      to: "ds.dp-sequences",
      note: "Each problem on a sequence is the general recipe with one choice of subproblem: an amount, or a prefix of the sequence, or the items ending at a position.",
    },
  ],
  tries: [
    {
      id: "dp-try-calls",
      fileName: "calls.py",
      code: 'from functools import cache\nimport time\n\ncalls = {"plain": 0, "memo": 0}\n\n\ndef fib(n):\n    calls["plain"] += 1\n    return n if n < 2 else fib(n - 1) + fib(n - 2)\n\n\n@cache\ndef fib_memo(n):\n    calls["memo"] += 1\n    return n if n < 2 else fib_memo(n - 1) + fib_memo(n - 2)\n\n\nfor f in (fib, fib_memo):\n    start = time.perf_counter()\n    value = f(27)\n    print(f.__name__, value, f"{time.perf_counter() - start:.3f} s")\nprint(calls)\n',
    },
  ],
});
