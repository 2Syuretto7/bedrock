import { defineLesson } from "@/content/types";

export const lesson = defineLesson({
  id: "seq-sigma",
  title: "Sigma notation",
  dek: "Write a long sum in one line with Σ, count its terms, and work it out; then handle sums by rules rather than by writing them out: constants out, sums split, the standard sums of k and k², and sums whose terms cancel in a chain.",
  minutes: 50,
  teaches: [
    {
      id: "seq.sigma",
      title: "Sigma notation: the sum from k = a to b of a term, its b − a + 1 terms, written out and worked out",
    },
    {
      id: "seq.sum-rules",
      title: "Rules for sums: constants out, sums split, the standard sums of k and k², and sums that telescope",
    },
  ],
  requires: ["seq.nth-term", "seq.arithmetic-sum"],
  revisits: [
    "seq.arithmetic",
    "py.accumulator",
    "py.range",
    "py.off-by-one",
    "alg.expand",
    "alg.like-terms",
    "num.fraction-add",
    "num.negative-multiplication",
  ],
  links: [
    {
      type: "applies",
      from: "seq.sigma",
      to: "py.accumulator",
      note: "A running total over range(a, b + 1) works out the sum from k = a to b: the loop is the sigma written as a program.",
    },
    {
      type: "applies",
      from: "py.off-by-one",
      to: "seq.sigma",
      note: "A sum from k = a to b has b − a + 1 terms, both ends included: the same fencepost count that range(a, b + 1) needs.",
    },
    {
      type: "applies",
      from: "num.fraction-add",
      to: "seq.sum-rules",
      note: "Writing 1/(k(k + 1)) as 1/k − 1/(k + 1), a difference of two fractions, makes a sum telescope until only its first and last parts are left.",
    },
  ],
});
