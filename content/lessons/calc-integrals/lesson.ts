import { defineLesson } from "@/content/types";

export const lesson = defineLesson({
  id: "calc-integrals",
  title: "Integrals",
  dek: "Add up infinitely many thin rectangles and you get the area under a curve: the definite integral. Work out such sums by hand and by program, see how fast each kind closes in, and then meet the fundamental theorem of calculus, which turns every integral of a function you can antidifferentiate into a subtraction, and says that the total of a rate of change is the change.",
  minutes: 55,
  teaches: [
    {
      id: "calc.integral",
      title:
        "The definite integral: area as the limit of sums of rectangles, left, right and midpoint sums, signed area, linearity and joining intervals, bounds from a function's least and greatest values, and how fast each sum closes in",
    },
    {
      id: "calc.ftc",
      title:
        "The fundamental theorem of calculus: the area so far has the curve's height for its derivative, an integral is F(b) − F(a) for any antiderivative F, antiderivatives of powers, 1/x, eˣ, sin and cos, and the integral of a rate as a total change",
    },
  ],
  requires: ["calc.derivative", "calc.derivative-rules", "calc.chain-rule", "calc.limits", "seq.sigma", "geo.area"],
  revisits: [
    "calc.extrema",
    "calc.gradient-descent",
    "calc.linear-approximation",
    "calc.continuity",
    "ex.natural-log",
    "seq.sum-rules",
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
      from: "calc.derivative",
      to: "calc.ftc",
      note: "The fundamental theorem says that differentiating the area under a curve up to x gives back the curve's height at x, so integrals are worked out by undoing derivatives.",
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
