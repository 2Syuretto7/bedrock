import { defineLesson } from "@/content/types";

export const lesson = defineLesson({
  id: "num-fraction-arithmetic",
  title: "Adding, multiplying and dividing fractions",
  dek: "Add fractions over a common denominator, multiply them straight across, and divide by turning the second one upside down, knowing why each rule works.",
  minutes: 55,
  teaches: [
    { id: "num.fraction-add", title: "Adding and subtracting fractions over a common denominator" },
    { id: "num.fraction-multiply", title: "Multiplying fractions, and a fraction of an amount" },
    { id: "num.fraction-divide", title: "Dividing by a fraction: multiplying by its reciprocal" },
  ],
  requires: ["num.fractions", "num.equivalent-fractions", "num.lcm"],
  revisits: [
    "num.division-algorithm",
    "num.integers",
    "num.negative-multiplication",
    "num.identities",
    "num.laws",
    "py.exact-fractions",
    "py.float-representation",
  ],
  questions: [
    { id: "fa-recall", kind: "number" },
    { id: "fa-add", kind: "expression" },
    { id: "fa-subtract", kind: "expression" },
    {
      id: "fa-wrong",
      kind: "choice",
      options: [
        "2/5 is less than 1/2, but adding 1/3 to 1/2 must give more than 1/2",
        "2/5 is not in simplest form",
        "Fractions with different denominators cannot be added at all",
        "The answer should be 2/6",
      ],
    },
    { id: "fa-mixed", kind: "expression" },
    { id: "fa-negative", kind: "expression" },
    { id: "fa-multiply", kind: "expression" },
    { id: "fa-of", kind: "number" },
    { id: "fa-divide", kind: "expression" },
    { id: "fa-how-many", kind: "number" },
    {
      id: "fa-python",
      kind: "output",
      code: "from fractions import Fraction\n\nprint(Fraction(2, 3) + Fraction(3, 4))\nprint(Fraction(3, 4) / Fraction(5, 8))\nprint(2 / 3 + 3 / 4)\n",
    },
  ],
});
