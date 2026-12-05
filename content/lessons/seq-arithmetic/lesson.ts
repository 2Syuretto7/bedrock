import { defineLesson } from "@/content/types";

export const lesson = defineLesson({
  id: "seq-arithmetic",
  title: "Arithmetic sequences",
  dek: "Sequences that add the same number at every step: their nth term from the first term and the common difference, how many terms lie between two of them, and the sum of the lot, found by writing the series forwards and backwards.",
  minutes: 50,
  teaches: [
    {
      id: "seq.arithmetic",
      title:
        "Arithmetic sequences: a common difference d, the nth term a + (n − 1)d, and how many terms lie between two",
    },
    {
      id: "seq.arithmetic-sum",
      title: "Arithmetic series: the sum of n terms is n ÷ 2 times the first plus the last, found by pairing terms",
    },
  ],
  requires: ["seq.nth-term", "seq.recurrence", "alg.linear-equations"],
  revisits: [
    "fn.gradient",
    "alg.substitution",
    "alg.forming-equations",
    "alg.expand",
    "fn.roots",
    "num.divisibility",
    "py.off-by-one",
    "py.range",
  ],
  links: [
    {
      type: "applies",
      from: "fn.gradient",
      to: "seq.arithmetic",
      note: "Plotted against their positions, the terms of an arithmetic sequence lie on a straight line, and its gradient is the common difference.",
    },
    {
      type: "applies",
      from: "py.off-by-one",
      to: "seq.arithmetic",
      note: "Counting the terms from a to l in steps of d is counting fenceposts: (l − a) ÷ d gaps, and one more term than gap.",
    },
    {
      type: "applies",
      from: "seq.arithmetic",
      to: "py.range",
      note: "A call range(a, b, d) lists the arithmetic sequence with first term a and common difference d, stopping before it reaches b.",
    },
  ],
});
