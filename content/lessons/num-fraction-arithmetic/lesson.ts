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
});
