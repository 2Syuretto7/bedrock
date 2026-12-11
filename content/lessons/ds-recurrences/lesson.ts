import { defineLesson } from "@/content/types";

export const lesson = defineLesson({
  id: "ds-recurrences",
  title: "Divide and conquer",
  dek: "Merge sort, quicksort and binary search each split a problem into smaller copies of itself, and their running times obey recurrences. Draw a recurrence's tree of calls and add up its levels, then let the master theorem do it in one line. Then use the idea beyond sorting: multiplying long numbers with three half-size products instead of four, powers by squaring, and counting inversions while merging.",
  minutes: 55,
  teaches: [
    {
      id: "ds.recursion-trees",
      title:
        "Recursion trees: solving a recurrence by drawing its tree of calls, finding each level's work and the number of levels, adding them up, and checking the answer by induction",
    },
    {
      id: "ds.master-theorem",
      title:
        "The master theorem for T(n) = aT(n/b) + n^d: comparing a with b^d to see whether the top, every level or the leaves carry the work, and the recurrences it does not cover",
    },
    {
      id: "ds.divide-conquer",
      title:
        "Divide and conquer beyond sorting: Karatsuba's multiplication with three half-size products, powers by repeated squaring, and counting inversions while merging",
    },
  ],
  requires: ["ds.merge-sort", "ds.quicksort", "ds.big-o", "py.recursion", "ex.logarithms", "seq.geometric-sum"],
  revisits: [
    "ds.binary-search",
    "ds.selection",
    "ds.amortised",
    "ds.quadratic-sorts",
    "seq.recurrence",

    "dm.induction",
    "ex.log-laws",
    "num.binary",
  ],
  links: [
    {
      type: "formalises",
      from: "ds.recursion-trees",
      to: "ds.master-theorem",
      note: "The master theorem is the recursion tree worked out once for every recurrence of one shape: the level sums form a geometric series, and its ratio a/b^d decides which end of the tree wins.",
    },
    {
      type: "applies",
      from: "seq.geometric-sum",
      to: "ds.recursion-trees",
      note: "The work on the levels of a recursion tree often grows or shrinks by a fixed ratio, so adding the levels is summing a geometric series.",
    },
    {
      type: "applies",
      from: "ds.master-theorem",
      to: "ds.divide-conquer",
      note: "Karatsuba's saving is one product in four, and the master theorem turns it into a smaller exponent: n to the log₂ 3, about n^1.585, in place of n².",
    },
  ],
  tries: [
    {
      id: "dc-try-karatsuba",
      fileName: "karatsuba.py",
      code: 'import random\n\nproducts = 0\n\n\ndef karatsuba(x, y):\n    global products\n    if x < 10 or y < 10:\n        products += 1\n        return x * y\n    m = max(len(str(x)), len(str(y))) // 2\n    p = 10 ** m\n    x1, x0 = divmod(x, p)\n    y1, y0 = divmod(y, p)\n    high = karatsuba(x1, y1)\n    low = karatsuba(x0, y0)\n    middle = karatsuba(x1 + x0, y1 + y0) - high - low\n    return high * p * p + middle * p + low\n\n\nfor digits in [8, 16, 32, 64, 128]:\n    x = random.randrange(10 ** (digits - 1), 10 ** digits)\n    y = random.randrange(10 ** (digits - 1), 10 ** digits)\n    products = 0\n    assert karatsuba(x, y) == x * y\n    print(digits, "digits:", products, "small products, against", digits * digits)\n',
    },
  ],
});
