import { defineLesson } from "@/content/types";

export const lesson = defineLesson({
  id: "ds-sorting",
  title: "Sorting",
  dek: "Put a list in order two simple ways, count the comparisons each makes, and see why both take about n² steps on the worst inputs. Then merge sort: merge two sorted lists in one pass, sort by halving and merging, solve its recurrence to get n log n, and see why no sort that only compares can do better.",
  minutes: 55,
  teaches: [
    {
      id: "ds.quadratic-sorts",
      title:
        "Simple sorts: insertion sort and selection sort, the comparisons each makes, their best and worst inputs, inversions, and stable sorting",
    },
    {
      id: "ds.merge-sort",
      title:
        "Merge sort: merging two sorted lists in one pass, sorting by halving and merging, the recurrence T(n) = 2T(n/2) + n with its solution n log₂ n, and why no comparison sort needs fewer than about n log₂ n comparisons",
    },
  ],
  requires: [
    "ds.running-time",
    "ds.big-o",
    "ds.binary-search",
    "py.recursion",
    "py.slicing",
    "py.list-methods",
    "ex.logarithms",
  ],
  revisits: [
    "py.iterators",
    "py.generators",
    "dm.induction",
    "dm.strong-induction",
    "dm.unrolling",
    "dm.rooted-trees",
    "py.first-class",
    "seq.arithmetic-sum",
  ],
  links: [
    {
      type: "applies",
      from: "seq.arithmetic-sum",
      to: "ds.quadratic-sorts",
      note: "The comparisons of a simple sort on its worst input are 1 + 2 + ⋯ + (n − 1), an arithmetic series adding to n(n − 1)/2.",
    },
    {
      type: "applies",
      from: "py.recursion",
      to: "ds.merge-sort",
      note: "Merge sort calls itself on each half of the list, and the halves stop being split when they hold one item, the base case.",
    },
    {
      type: "contrasts",
      from: "ds.binary-search",
      to: "ds.merge-sort",
      note: "Both halve, but binary search throws one half away and takes log₂ n steps, while merge sort keeps both halves and does n steps of merging at each of log₂ n levels.",
    },
  ],
  tries: [
    {
      id: "so-try-race",
      fileName: "race.py",
      code: 'import random\nimport time\n\n\ndef insertion_sort(xs):\n    xs = list(xs)\n    for i in range(1, len(xs)):\n        j = i\n        while j > 0 and xs[j - 1] > xs[j]:\n            xs[j - 1], xs[j] = xs[j], xs[j - 1]\n            j -= 1\n    return xs\n\n\nfor n in [500, 1000, 2000]:\n    xs = [random.random() for _ in range(n)]\n    start = time.perf_counter()\n    insertion_sort(xs)\n    middle = time.perf_counter()\n    sorted(xs)\n    end = time.perf_counter()\n    print(n, f"insertion {middle - start:.4f}s", f"sorted {end - middle:.6f}s")\n',
    },
  ],
});
