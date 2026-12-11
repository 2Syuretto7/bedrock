import { defineLesson } from "@/content/types";

export const lesson = defineLesson({
  id: "calc-chain-rule",
  title: "The chain rule",
  dek: "Differentiate a function of a function, the rule behind every derivative a neural network computes, with exponentials, logarithms and sines inside one another, and the derivatives of aˣ and xʳ it gives. Then implicit differentiation, for slopes on curves that are not graphs, and the derivatives of inverse functions, such as arcsin and arctan.",
  minutes: 50,
  teaches: [
    {
      id: "calc.chain-rule",
      title: "The chain rule: the derivative of a function of a function",
    },
    {
      id: "calc.implicit",
      title: "Implicit differentiation, and the derivatives of inverse functions",
    },
  ],
  requires: [
    "calc.derivative-rules",
    "calc.product-quotient",
    "calc.elementary-derivatives",
    "fn.composition",
    "fn.inverse",
  ],
  revisits: [
    "calc.continuity",
    "calc.differentiability",
    "calc.higher-derivatives",
    "ex.log-laws",
    "geo.radians",
    "geo.inverse-trig",
    "geo.double-angle",
    "geo.circles",
    "py.first-class",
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
      from: "fn.inverse",
      to: "calc.implicit",
      note: "An inverse function undoes f, so its graph is f's reflected in y = x, and every slope on it is the reciprocal of the matching slope of f.",
    },
    {
      type: "applies",
      from: "calc.chain-rule",
      to: "calc.implicit",
      note: "Implicit differentiation is the chain rule applied to y as an unknown function of x: the derivative of y² is 2y times dy/dx.",
    },
  ],
});
