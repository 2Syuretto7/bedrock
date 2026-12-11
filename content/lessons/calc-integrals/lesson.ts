import { defineLesson } from "@/content/types";

export const lesson = defineLesson({
  id: "calc-integrals",
  title: "The definite integral",
  dek: "Add up infinitely many thin rectangles and you get the area under a curve: the definite integral. Work out Riemann sums by hand and see them close in, with area below the axis counted as negative. Then the rules every integral obeys, and the bounds and averages they give, and finally how a computer works an integral out: the midpoint, trapezium and Simpson's rules, and how fast each closes in.",
  minutes: 55,
  teaches: [
    {
      id: "calc.integral",
      title: "The definite integral as the limit of Riemann sums, and signed area",
    },
    {
      id: "calc.integral-properties",
      title: "Linearity, joining intervals, and bounds from least and greatest values",
    },
    {
      id: "calc.numerical-integration",
      title: "Midpoint, trapezium and Simpson's rules, and how fast each closes in",
    },
  ],
  requires: ["calc.limits", "calc.continuity", "calc.evt", "seq.sigma", "geo.area"],
  revisits: [
    "calc.ivt",
    "calc.extrema",
    "calc.convexity",
    "calc.taylor-polynomials",
    "calc.epsilon-delta",
    "seq.sum-rules",
    "geo.circles",
    "py.float-representation",
  ],
  links: [
    {
      type: "formalises",
      from: "seq.sigma",
      to: "calc.integral",
      note: "A definite integral is the limit of a sum of f(x) times the width of each strip as the strips narrow, so it is a sigma sum made exact.",
    },
    {
      type: "formalises",
      from: "geo.area",
      to: "calc.integral",
      note: "The integral takes area from shapes with straight sides to regions under curves, and agrees with the formulas for rectangles and triangles where both apply.",
    },
    {
      type: "applies",
      from: "calc.taylor-polynomials",
      to: "calc.numerical-integration",
      note: "Each rule integrates a Taylor polynomial exactly, a constant, a line or a parabola, so its error comes from the first term it misses: that is why the midpoint rule's error falls like h² and Simpson's like h⁴.",
    },
  ],
  tries: [
    {
      id: "in-try-pi",
      fileName: "pi.py",
      code: 'import math\n\n\ndef f(x):\n    return 4 / (1 + x * x)\n\n\nfor n in [10, 100, 1000]:\n    width = 1 / n\n    left = sum(f(k * width) for k in range(n)) * width\n    middle = sum(f((k + 0.5) * width) for k in range(n)) * width\n    print(n, "left error", abs(left - math.pi), "midpoint error", abs(middle - math.pi))\n',
    },
  ],
});
