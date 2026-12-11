import { defineLesson } from "@/content/types";

export const lesson = defineLesson({
  id: "ds-quicksort",
  title: "Quicksort and selection",
  dek: "Sort in place by splitting a list around a pivot, the fastest sort in practice, and see the one kind of input that makes it slow and the random choice that rescues it. The same split finds the median, or any kth smallest item, without sorting at all. Then why no sort that only compares can ever beat about n log₂ n comparisons.",
  minutes: 55,
  teaches: [
    {
      id: "ds.quicksort",
      title:
        "Quicksort: partitioning around a pivot in place, its n(n − 1)/2 comparisons on the worst input, random pivots, and three-way partitioning for repeated items",
    },
    {
      id: "ds.selection",
      title: "Quickselect: the kth smallest item by partitioning and searching one side only, in expected linear time",
    },
    {
      id: "ds.sort-lower-bound",
      title:
        "The lower bound for sorting: a comparison sort as a tree of yes-or-no questions with n! leaves, so at least log₂ n! comparisons, about n log₂ n, and sorts that beat it by not comparing",
    },
  ],
  requires: [
    "ds.merge-sort",
    "ds.quadratic-sorts",
    "ds.big-o",
    "py.recursion",
    "seq.arithmetic-sum",
    "count.factorial",
    "ex.logarithms",
  ],
  revisits: [
    "ds.binary-search",
    "ds.running-time",
    "dm.trees",
    "dm.rooted-trees",
    "prob.equally-likely",
    "py.call-stack",
    "count.permutations",
    "py.special-methods",
  ],
  links: [
    {
      type: "contrasts",
      from: "ds.merge-sort",
      to: "ds.quicksort",
      note: "Merge sort splits without looking and does its work merging; quicksort does its work splitting, around a pivot, and has nothing left to do once the parts are sorted.",
    },
    {
      type: "applies",
      from: "count.factorial",
      to: "ds.sort-lower-bound",
      note: "A list of n different items can arrive in n! orders, and a sort must tell them all apart, so its tree of comparisons has at least n! leaves.",
    },
    {
      type: "contrasts",
      from: "ds.binary-search",
      to: "ds.selection",
      note: "Binary search throws half away by comparing with the middle of a sorted list; quickselect throws a part away by partitioning a list that is not sorted, around a pivot.",
    },
  ],
  tries: [
    {
      id: "qk-try-pivots",
      fileName: "pivots.py",
      code: 'import random\nimport sys\n\nsys.setrecursionlimit(5000)\n\n\ndef quicksort(xs, lo, hi, pick, count):\n    if lo >= hi:\n        return\n    k = pick(lo, hi)\n    xs[k], xs[hi] = xs[hi], xs[k]\n    pivot, i = xs[hi], lo\n    for j in range(lo, hi):\n        count[0] += 1\n        if xs[j] < pivot:\n            xs[i], xs[j] = xs[j], xs[i]\n            i += 1\n    xs[i], xs[hi] = xs[hi], xs[i]\n    quicksort(xs, lo, i - 1, pick, count)\n    quicksort(xs, i + 1, hi, pick, count)\n\n\nfor n in [250, 500, 1000]:\n    for name, pick in [("last", lambda lo, hi: hi), ("random", random.randint)]:\n        xs, count = list(range(n)), [0]\n        quicksort(xs, 0, n - 1, pick, count)\n        print(n, name, count[0])\n',
    },
  ],
});
