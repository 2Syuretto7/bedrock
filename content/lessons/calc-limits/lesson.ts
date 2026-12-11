import { defineLesson } from "@/content/types";

export const lesson = defineLesson({
  id: "calc-limits",
  title: "Limits",
  dek: "What a function's values close in on as its input closes in on a point, even where the function has no value: limits from tables and from algebra, the limit laws and cancelling, and limits from one side. Then limits at infinity and infinite limits, which say how a graph behaves far out and near its asymptotes, and the squeeze theorem, which gives the limit behind the derivatives of sine and cosine.",
  minutes: 50,
  teaches: [
    {
      id: "calc.limits",
      title: "Limits of functions: the limit laws, cancelling, and one-sided limits",
    },
    {
      id: "calc.limits-at-infinity",
      title: "Limits at infinity and infinite limits: asymptotes and rates of growth",
    },
    {
      id: "calc.squeeze",
      title: "The squeeze theorem, and sin x / x → 1",
    },
  ],
  requires: ["seq.limits", "fn.function", "fn.graph", "alg.factorise", "alg.inequalities"],
  revisits: [
    "fn.roots",
    "fn.polynomials",
    "fn.factor-theorem",
    "geo.unit-circle",
    "geo.radians",
    "ex.exponential-functions",
    "ex.natural-log",
    "py.float-comparison",
    "logic.nested-quantifiers",
  ],
  links: [
    {
      type: "formalises",
      from: "seq.limits",
      to: "calc.limits",
      note: "A sequence's limit asks what its terms close in on as n grows; a function's limit asks the same as x closes in on a point.",
    },
    {
      type: "contrasts",
      from: "py.float-comparison",
      to: "calc.limits",
      note: "A limit is exact, but working one out by putting ever smaller x into a computer meets rounding: 1 − cos x is 0 in floating point once x is below about 10⁻⁸, though the limit of (1 − cos x)/x² is a half.",
    },
    {
      type: "applies",
      from: "ex.exponential-functions",
      to: "calc.limits-at-infinity",
      note: "An exponential with a base above 1 outgrows every power of x, so xⁿ / eˣ tends to 0 as x grows, however large n is.",
    },
    {
      type: "applies",
      from: "geo.unit-circle",
      to: "calc.squeeze",
      note: "Three areas on the unit circle, a triangle inside a sector inside a larger triangle, catch sin x / x between cos x and 1, and the squeeze does the rest.",
    },
  ],
  tries: [
    {
      id: "lm-try-race",
      fileName: "race.py",
      code: 'import math\n\nfor x in [5, 10, 20, 50, 100]:\n    print(f"x = {x:>3}   ln x / x = {math.log(x) / x:.4f}   x³ / eˣ = {x ** 3 / math.exp(x):.2e}")\n',
    },
  ],
});
