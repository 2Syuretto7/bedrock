import { defineLesson } from "@/content/types";

export const lesson = defineLesson({
  id: "calc-extrema",
  title: "Maxima and minima",
  dek: "Where a smooth function is largest or smallest, away from the ends of its domain, its derivative is 0. Find those places, tell a maximum from a minimum with the first and second derivative tests, and find the best value on a closed interval. Then read how a graph bends from its second derivative, meet the convex functions that have one valley and no false bottoms, and turn worded problems, from fencing a field to fitting a line, into functions to optimise.",
  minutes: 55,
  teaches: [
    {
      id: "calc.extrema",
      title: "Critical points, the first and second derivative tests, and closed intervals",
    },
    {
      id: "calc.convexity",
      title: "Concavity, convex functions and points of inflection",
    },
    {
      id: "calc.optimisation",
      title: "Optimisation problems: modelling, then finding the best value",
    },
  ],
  requires: [
    "calc.derivative-rules",
    "calc.product-quotient",
    "calc.higher-derivatives",
    "calc.evt",
    "calc.monotonic",
    "fn.vertex",
  ],
  revisits: [
    "calc.chain-rule",
    "calc.elementary-derivatives",
    "calc.differentiability",
    "calc.lhopital",
    "calc.mvt",
    "fn.roots",
    "alg.factorise",
    "alg.inequalities",
    "geo.distance",
    "geo.area",
    "fn.quadratic-formula",
    "fn.discriminant",
    "geo.trig-equations",
  ],
  links: [
    {
      type: "formalises",
      from: "fn.vertex",
      to: "calc.extrema",
      note: "Completing the square finds the turning point of a parabola; a zero derivative finds the turning points of any smooth function, and for ax² + bx + c gives the same x = −b/(2a).",
    },
    {
      type: "applies",
      from: "calc.monotonic",
      to: "calc.extrema",
      note: "The first derivative test is the theorem on rising and falling put to work: a function that rises up to a point and falls after it has a maximum there.",
    },
    {
      type: "applies",
      from: "calc.higher-derivatives",
      to: "calc.convexity",
      note: "The second derivative is the rate at which the slope changes, so its sign says which way the graph bends: up where the slope is rising, down where it is falling.",
    },
  ],
});
