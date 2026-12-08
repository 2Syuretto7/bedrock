import { defineLesson } from "@/content/types";

export const lesson = defineLesson({
  id: "ds-binary-search",
  title: "Binary search",
  dek: "Find a value in a sorted list of a billion items in thirty looks, by halving the part still in doubt. Prove the search right with its invariant, count its looks, then use the same halving to find a boundary: where a value would go, Python's bisect module, and the smallest answer that works.",
  minutes: 55,
  teaches: [
    {
      id: "ds.binary-search",
      title:
        "Binary search: finding a value in a sorted list by looking at the middle of the part still in doubt, the invariant that proves it right, and why it looks at most ⌊log₂ n⌋ + 1 times",
    },
    {
      id: "ds.bisect",
      title:
        "Searching for a boundary: the first position where a condition holds, with lo and hi either side of it, Python's bisect module, and binary search on the answer to a question",
    },
  ],
  requires: ["ds.running-time", "py.bisect-debugging", "py.invariants", "py.while", "py.off-by-one", "ex.logarithms"],
  revisits: ["ds.big-o", "py.search", "py.imports", "dm.induction", "calc.continuity", "py.list-methods"],
  links: [
    {
      type: "applies",
      from: "py.invariants",
      to: "ds.binary-search",
      note: "Binary search is right because of its invariant: if the target is in the list at all, it is between lo and hi, and that stays true at every pass.",
    },
    {
      type: "formalises",
      from: "py.bisect-debugging",
      to: "ds.bisect",
      note: "Halving to find the first bad step is a boundary search: lo and hi either side of the first position where something holds, closing in by half each time.",
    },
    {
      type: "contrasts",
      from: "calc.continuity",
      to: "ds.bisect",
      note: "Bisection closes in on a root of a continuous function and never quite reaches it; a boundary search on whole numbers ends, after about log₂ n looks, on the exact answer.",
    },
  ],
  tries: [
    {
      id: "bs-try-bisect",
      fileName: "scores.py",
      code: 'import bisect\n\nscores = sorted([72, 45, 91, 60, 45, 88, 45, 77])\nprint(scores)\nfor v in [45, 50, 91, 100]:\n    left = bisect.bisect_left(scores, v)\n    right = bisect.bisect_right(scores, v)\n    print(v, "left", left, "right", right, "appears", right - left, "times")\n',
    },
  ],
});
