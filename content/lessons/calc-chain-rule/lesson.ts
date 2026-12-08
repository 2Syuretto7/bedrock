import { defineLesson } from "@/content/types";

export const lesson = defineLesson({
  id: "calc-chain-rule",
  title: "The chain rule and approximation",
  dek: "Differentiate a function of a function, the rule behind every derivative a neural network computes. Then put the tangent line to work: estimate values near a point, see what limits a derivative worked out in floating point, and find roots with Newton's method, which doubles its correct digits at every step.",
  minutes: 55,
  teaches: [
    {
      id: "calc.chain-rule",
      title:
        "The chain rule: the derivative of a function of a function, f′(g(x)) g′(x), with powers, exponentials, logarithms and sines inside one another, and the derivatives of ln x, aˣ and xʳ that it gives",
    },
    {
      id: "calc.linear-approximation",
      title:
        "Linear approximation and Newton's method: the tangent line as the best straight-line estimate near a point, how its error shrinks, finite differences in floating point, and Newton's method for roots",
    },
  ],
  requires: ["calc.derivative", "calc.derivative-rules", "fn.composition", "fn.inverse", "ex.natural-log"],
  revisits: [
    "calc.continuity",
    "ds.bisect",
    "seq.recurrence",
    "py.float-representation",
    "py.first-class",
    "ex.exponential-functions",
    "geo.radians",
  ],
  links: [
    {
      type: "applies",
      from: "fn.composition",
      to: "calc.chain-rule",
      note: "The chain rule differentiates a composition: the outer function's derivative, taken at the inner function's value, times the inner function's derivative.",
    },
    {
      type: "applies",
      from: "seq.recurrence",
      to: "calc.linear-approximation",
      note: "Newton's method is a recurrence: each guess is worked out from the one before by the same rule, x − f(x)/f′(x).",
    },
    {
      type: "contrasts",
      from: "ds.bisect",
      to: "calc.linear-approximation",
      note: "Halving gains one binary digit of a root at every step and never fails on a sign change; Newton's method doubles the correct digits at every step near a root, but can wander off from a poor start.",
    },
  ],
  tries: [
    {
      id: "cr-try-newton",
      fileName: "newton.py",
      code: 'from decimal import Decimal, getcontext\n\ngetcontext().prec = 60\nx = Decimal(1)\nfor step in range(1, 7):\n    x = x - (x * x - 2) / (2 * x)\n    print(step, x)\nprint("root", Decimal(2).sqrt())\n',
    },
  ],
});
