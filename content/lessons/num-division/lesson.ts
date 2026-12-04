import { defineLesson } from "@/content/types";

export const lesson = defineLesson({
  id: "num-division",
  title: "Division with remainders",
  dek: "Every whole-number division leaves a quotient and a remainder, exactly one pair of them. From that one fact come divisibility tests, clock arithmetic and the reason Python's // rounds down.",
  minutes: 55,
  teaches: [
    {
      id: "num.division-algorithm",
      title: "Quotient and remainder: a = qb + r with 0 ≤ r < b",
    },
    {
      id: "num.divisibility",
      title: "Divisibility, and the digit tests for 3 and 9",
    },
    { id: "num.modular", title: "Clock arithmetic: working modulo n" },
  ],
  requires: ["num.laws", "num.integers", "py.operators"],
  revisits: ["num.sign-proof", "num.negative-multiplication", "num.place-value", "py.variables"],
  links: [
    {
      type: "formalises",
      from: "py.operators",
      to: "num.division-algorithm",
      note: "Python's // and % give the quotient and the remainder; a = qb + r with 0 ≤ r < b says exactly what they are, and why -7 // 2 is -4 with remainder 1.",
    },
  ],
});
