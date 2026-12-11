import { defineLesson } from "@/content/types";

export const lesson = defineLesson({
  id: "fn-functions",
  title: "Functions and their graphs",
  dek: "A function is a rule that gives exactly one output for each input. Write it as f(x), work out its values forwards and backwards, and draw it as a graph, with the inputs it allows and the outputs it gives.",
  minutes: 55,
  teaches: [
    { id: "fn.function", title: "A function: one output for each input, written f(x)" },
    { id: "fn.graph", title: "The graph of a function: the points (x, f(x)), its domain and range" },
  ],
  requires: ["alg.expressions", "alg.linear-equations"],
  revisits: [
    "num.order-of-operations",
    "num.absolute-value",
    "num.negative-multiplication",
    "alg.substitution",
    "alg.inequalities",
    "alg.interval-notation",
    "alg.algebraic-fractions",
    "py.def",
    "py.parameters",
  ],
  links: [
    {
      type: "contrasts",
      from: "py.def",
      to: "fn.function",
      note: "A Python function may print, or give a different answer each time it is called; a function in mathematics is only its rule, one output for each input, the same every time.",
    },
  ],
});
