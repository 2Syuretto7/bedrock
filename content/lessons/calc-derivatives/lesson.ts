import { defineLesson } from "@/content/types";

export const lesson = defineLesson({
  id: "calc-derivatives",
  title: "The derivative",
  dek: "The slope of a curve at a single point, made exact as the limit of the slopes of secants, and the tangent line it gives. Then where a derivative fails, at corners and vertical tangents, and why a function with a derivative must be continuous; and the derivative as a function in its own right, whose own derivative, the second, measures how fast a rate is changing.",
  minutes: 50,
  teaches: [
    {
      id: "calc.derivative",
      title: "The derivative as the limit of secant slopes, and the tangent line",
    },
    {
      id: "calc.differentiability",
      title: "Where a derivative fails, at corners and vertical tangents, and why differentiable means continuous",
    },
    {
      id: "calc.higher-derivatives",
      title: "The derivative as a function, and second derivatives as rates of rates",
    },
  ],
  requires: ["calc.limits", "calc.continuity", "fn.gradient", "fn.line-equation", "alg.expand"],
  revisits: [
    "calc.squeeze",
    "calc.epsilon-delta",
    "fn.graph",
    "fn.polynomials",
    "fn.vertex",
    "py.float-representation",
    "py.first-class",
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
      to: "calc.differentiability",
      note: "A function with a derivative at a point is continuous there, but not the other way round: |x| is continuous at 0 and has a corner there, with no derivative.",
    },
  ],
});
