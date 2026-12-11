import { defineLesson } from "@/content/types";

export const lesson = defineLesson({
  id: "calc-derivatives",
  title: "The derivative",
  dek: "The slope of a curve at a single point, made exact as the limit of the slopes of secants. Work derivatives out from the definition, find where a function has none, then build the rules that make them quick: powers, sums, products and quotients, and the derivatives of eˣ, ln x, sin x and cos x.",
  minutes: 55,
  teaches: [
    {
      id: "calc.derivative",
      title:
        "The derivative: the slope of a curve at a point as the limit of the slopes of secants, f′(a) = lim (f(a + h) − f(a)) / h, the tangent line, where a function has no derivative, and the derivative as a function",
    },
    {
      id: "calc.derivative-rules",
      title:
        "Rules for derivatives: the power rule, sums and constant multiples, the product and quotient rules, and the derivatives of eˣ, ln x, sin x and cos x",
    },
  ],
  requires: ["calc.limits", "calc.continuity", "fn.gradient", "fn.line-equation", "alg.expand", "ex.natural-log"],
  revisits: [
    "ex.exponential-functions",
    "geo.unit-circle",
    "dm.induction",
    "py.float-representation",
    "py.first-class",
    "fn.graph",
    "fn.polynomials",
  ],
  links: [
    {
      type: "formalises",
      from: "fn.gradient",
      to: "calc.derivative",
      note: "A straight line has one gradient everywhere; the derivative gives a curve a gradient at each point, as the limit of the gradients of lines through two of its points.",
    },
    {
      type: "contrasts",
      from: "calc.continuity",
      to: "calc.derivative",
      note: "A function with a derivative at a point is continuous there, but not the other way round: |x| is continuous at 0 and has a corner there, with no derivative.",
    },
    {
      type: "applies",
      from: "ex.natural-log",
      to: "calc.derivative-rules",
      note: "The number e is the base for which the slope of eˣ at 0 is exactly 1, which is why eˣ is its own derivative and ln x has the derivative 1/x.",
    },
  ],
  tries: [
    {
      id: "dv-try-slopes",
      fileName: "slopes.py",
      code: 'import math\n\na = 1\nexact = math.cos(a)\nfor k in range(1, 13):\n    h = 10 ** -k\n    slope = (math.sin(a + h) - math.sin(a)) / h\n    print(f"h = 1e-{k:<2}  slope = {slope:.12f}  off by {abs(slope - exact):.1e}")\n',
    },
  ],
});
