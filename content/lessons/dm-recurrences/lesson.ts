import { defineLesson } from "@/content/types";

export const lesson = defineLesson({
  id: "dm-recurrences",
  title: "Recurrences",
  dek: "A recursive definition says how each term follows from the last ones; a closed form gives the thousandth term at once. Unrolling a recurrence to guess its closed form, and proving the guess by induction; then the characteristic equation, which solves every linear recurrence with constant coefficients, Fibonacci's included.",
  minutes: 50,
  teaches: [
    { id: "dm.unrolling", title: "Solving a recurrence by unrolling it, then proving the guess by induction" },
    {
      id: "dm.linear-recurrences",
      title: "Linear recurrences: the characteristic equation, and Fibonacci in closed form",
    },
  ],
  requires: ["dm.induction", "dm.strong-induction", "dm.recursive-definitions", "seq.geometric-sum"],
  revisits: [
    "seq.recurrence",
    "seq.geometric",
    "fn.roots",
    "fn.quadratic-formula",
    "fn.discriminant",
    "ex.logarithms",
    "alg.simultaneous",
  ],
  links: [
    {
      type: "applies",
      from: "seq.geometric-sum",
      to: "dm.unrolling",
      note: "Unrolling aₙ = c·aₙ₋₁ + d leaves a geometric series of d's, and its sum is the closed form.",
    },
    {
      type: "applies",
      from: "fn.quadratic-formula",
      to: "dm.linear-recurrences",
      note: "The roots of the characteristic equation, a quadratic, are the bases of the powers in the closed form; for Fibonacci the formula gives (1 ± √5)/2.",
    },
    {
      type: "contrasts",
      from: "dm.unrolling",
      to: "dm.linear-recurrences",
      note: "Unrolling works when each term leans on one before it; a term that leans on two makes a tree of cases, and the characteristic equation is the way through.",
    },
  ],
});
