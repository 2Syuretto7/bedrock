import { defineLesson } from "@/content/types";

export const lesson = defineLesson({
  id: "ds-complexity",
  title: "Running time and big O",
  dek: "Two programs can give the same answer and differ by hours in how long they take. Count the steps a program takes as its input grows, learn what Python's own operations cost, and describe the growth with big O, the language every discussion of an algorithm's speed is held in. Then amortised cost: why appending to a list is cheap although an append now and then copies the whole list.",
  minutes: 60,
  teaches: [
    {
      id: "ds.running-time",
      title:
        "Running time: counting the steps a program takes as its input grows, loops inside loops, halving loops and recursive calls, and the cost of Python's list, dictionary and set operations",
    },
    {
      id: "ds.big-o",
      title:
        "Big O: a running time's growth, its dominant term, the ladder from O(1) through O(log n), O(n) and O(n log n) to O(n²) and O(2ⁿ), Θ and Ω, and the doubling test",
    },
    {
      id: "ds.amortised",
      title:
        "Amortised cost: a bound on the total of every sequence of operations, why an array that doubles when full makes appending O(1), why growing by a fixed amount does not, and paying ahead",
    },
  ],
  requires: [
    "py.nested-loops",
    "py.loop-counting",
    "py.list-methods",
    "py.hashing",
    "py.first-class",
    "ex.logarithms",
    "seq.arithmetic-sum",
    "logic.quantifiers",
  ],
  revisits: [
    "py.dicts",
    "py.sets",
    "py.recursion",
    "seq.geometric-sum",
    "ex.exponential-functions",
    "num.binary",
    "py.classes",
    "py.special-methods",
    "dm.unrolling",
    "dm.linear-recurrences",
    "dm.fermat",
  ],
  links: [
    {
      type: "formalises",
      from: "py.loop-counting",
      to: "ds.running-time",
      note: "Counting how many times a loop's body runs, for a given n, becomes running time when the count is written as a function of n.",
    },
    {
      type: "applies",
      from: "py.hashing",
      to: "ds.running-time",
      note: "Hashing is why looking for a value in a set takes about the same time however large the set, while looking in a list takes longer the longer the list.",
    },
    {
      type: "contrasts",
      from: "seq.limits",
      to: "ds.big-o",
      note: "A limit asks where a sequence settles; big O asks only how fast a running time grows, up to a constant factor, and ignores where it starts.",
    },
    {
      type: "applies",
      from: "seq.geometric-sum",
      to: "ds.amortised",
      note: "The copies an array makes as it doubles are 1 + 2 + 4 + ⋯, a geometric series whose sum is less than twice its last term, so appending n items copies fewer than 2n.",
    },
  ],
  tries: [
    {
      id: "cx-try-timing",
      fileName: "timing.py",
      code: 'import time\n\nfor n in [10_000, 20_000, 40_000]:\n    xs = list(range(n))\n    s = set(xs)\n    start = time.perf_counter()\n    for x in range(n - 100, n):\n        x in xs\n    middle = time.perf_counter()\n    for x in range(n - 100, n):\n        x in s\n    end = time.perf_counter()\n    print(n, f"list {middle - start:.5f}s", f"set {end - middle:.5f}s")\n',
    },
  ],
});
