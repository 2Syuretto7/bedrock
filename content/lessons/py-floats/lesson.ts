import { defineLesson } from "@/content/types";

export const lesson = defineLesson({
  id: "py-floats",
  title: "Floats, and numbers that stay exact",
  dek: "Why 0.1 + 0.2 is not 0.3: how a float stores a number in binary, how to compare floats safely, and the exact types Python offers when a hair's error is not good enough.",
  minutes: 50,
  teaches: [
    { id: "py.float-representation", title: "A float is a binary fraction with about 16 significant figures" },
    { id: "py.float-comparison", title: "Comparing floats with a tolerance: math.isclose" },
    { id: "py.exact-fractions", title: "Exact numbers: whole ints, and fractions.Fraction" },
  ],
  requires: ["py.int-float", "py.comparisons", "num.scientific-notation", "num.fractions"],
  revisits: [
    "py.boolean-logic",
    "py.imports",
    "py.builtins",
    "num.binary",
    "num.rounding",
    "num.estimation",
    "num.equivalent-fractions",
  ],
  tries: [
    {
      id: "fl-try-tenth",
      fileName: "tenth.py",
      code: 'print(0.1 + 0.2)\nprint(f"{0.1:.20f}")\nprint(f"{0.75:.20f}")\n',
    },
  ],
});
