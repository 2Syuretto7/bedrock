import { defineLesson } from "@/content/types";

export const lesson = defineLesson({
  id: "calc-limits",
  title: "Limits and continuity",
  dek: "What a function's values close in on as its input closes in on a point, even where the function has no value: limits from tables, from algebra and from the ε–δ definition, one-sided limits and limits at infinity. Then continuity, the intermediate value theorem, and bisection, which pins down a root by halving.",
  minutes: 55,
  teaches: [
    {
      id: "calc.limits",
      title:
        "Limits of functions: f(x) → L as x → a without x reaching a, the limit laws, cancelling a common factor, one-sided limits, limits at infinity, sin x / x → 1, and the ε–δ definition",
    },
    {
      id: "calc.continuity",
      title:
        "Continuity: a limit equal to the value, holes, jumps and blow-ups, functions built from continuous ones, the intermediate value theorem, and finding a root by bisection",
    },
  ],
  requires: ["seq.limits", "fn.function", "fn.graph", "alg.inequalities", "logic.quantifiers", "dm.functions"],
  revisits: [
    "fn.roots",
    "fn.polynomials",
    "fn.factor-theorem",
    "geo.unit-circle",
    "ex.exponential-functions",
    "py.float-comparison",
    "py.bisect-debugging",
    "logic.nested-quantifiers",
  ],
  links: [
    {
      type: "formalises",
      from: "seq.limits",
      to: "calc.limits",
      note: "A sequence's limit asks what its terms close in on as n grows; a function's limit asks the same as x closes in on a point, with a δ in place of a starting term.",
    },
    {
      type: "applies",
      from: "py.bisect-debugging",
      to: "calc.continuity",
      note: "Bisection finds the first bad commit by halving a range of commits; on a continuous function the same halving pins a root between two points where the function has opposite signs.",
    },
    {
      type: "contrasts",
      from: "py.float-comparison",
      to: "calc.limits",
      note: "A limit is exact, but working one out by putting ever smaller x into a computer meets rounding: 1 − cos x is 0 in floating point once x is below about 10⁻⁸, though the limit of (1 − cos x)/x² is a half.",
    },
  ],
});
