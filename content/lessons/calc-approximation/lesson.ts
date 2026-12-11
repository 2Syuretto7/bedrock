import { defineLesson } from "@/content/types";

export const lesson = defineLesson({
  id: "calc-approximation",
  title: "Linear approximation and Newton's method",
  dek: "Put the tangent line to work. Near a point it is the best straight-line estimate of a function, with an error that shrinks like the square of the step, a fact proved here from the mean value theorem; it limits how well a program can work out a derivative in floating point. Then follow tangents to the roots of an equation with Newton's method, which doubles its correct digits at every step near a root, and see where it fails.",
  minutes: 50,
  teaches: [
    {
      id: "calc.linear-approximation",
      title: "The tangent line as the best linear estimate, and how its error shrinks",
    },
    {
      id: "calc.newton",
      title: "Newton's method for roots, and when it converges fast or fails",
    },
  ],
  requires: [
    "calc.derivative",
    "calc.derivative-rules",
    "calc.elementary-derivatives",
    "calc.higher-derivatives",
    "calc.mvt",
  ],
  revisits: [
    "calc.chain-rule",
    "calc.convexity",
    "calc.ivt",
    "calc.extrema",
    "ds.bisect",
    "seq.recurrence",
    "py.float-representation",
    "py.first-class",
  ],
  links: [
    {
      type: "applies",
      from: "calc.mvt",
      to: "calc.linear-approximation",
      note: "The mean value theorem, used twice, bounds the tangent's error: if the second derivative is at most M in size, the error at a step h is at most M h².",
    },
    {
      type: "applies",
      from: "seq.recurrence",
      to: "calc.newton",
      note: "Newton's method is a recurrence: each guess is worked out from the one before by the same rule, x − f(x)/f′(x).",
    },
    {
      type: "contrasts",
      from: "ds.bisect",
      to: "calc.newton",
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
