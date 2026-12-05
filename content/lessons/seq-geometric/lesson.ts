import { defineLesson } from "@/content/types";

export const lesson = defineLesson({
  id: "seq-geometric",
  title: "Geometric sequences",
  dek: "Sequences that multiply by the same number at every step: their nth term from the first term and the common ratio, which term first passes a value, found with logarithms, and the sum of n terms, found by multiplying the series by its ratio and subtracting.",
  minutes: 50,
  teaches: [
    {
      id: "seq.geometric",
      title: "Geometric sequences: a common ratio r, the nth term arⁿ⁻¹, and which term first passes a value",
    },
    {
      id: "seq.geometric-sum",
      title: "Geometric series: the sum of n terms is a(1 − rⁿ) ÷ (1 − r), found by multiplying by r and subtracting",
    },
  ],
  requires: ["seq.nth-term", "ex.laws", "seq.arithmetic"],
  revisits: [
    "ex.growth-models",
    "num.compound",
    "ex.exponential-equations",
    "ex.zero-negative",
    "num.binary",
    "seq.sigma",
    "seq.sum-rules",
    "fn.roots",
    "py.bisect-debugging",
  ],
  links: [
    {
      type: "contrasts",
      from: "seq.arithmetic",
      to: "seq.geometric",
      note: "An arithmetic sequence adds the same number each step and grows along a straight line; a geometric one multiplies by the same number and grows, or shrinks, exponentially.",
    },
    {
      type: "applies",
      from: "seq.geometric",
      to: "num.compound",
      note: "Money growing by p per cent a year is a geometric sequence with ratio 1 + p ÷ 100, and compound growth is its nth term.",
    },
    {
      type: "applies",
      from: "num.binary",
      to: "seq.geometric-sum",
      note: "The sum 1 + 2 + 4 + ⋯ + 2ⁿ⁻¹ is 2ⁿ − 1: a binary number of n ones is one less than the next power of two.",
    },
    {
      type: "applies",
      from: "ex.exponential-equations",
      to: "seq.geometric",
      note: "Finding the first term of a geometric sequence past a value means solving rⁿ⁻¹ > c for n, which takes a logarithm.",
    },
  ],
});
