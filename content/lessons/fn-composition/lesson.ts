import { defineLesson } from "@/content/types";

export const lesson = defineLesson({
  id: "fn-composition",
  title: "Composite and inverse functions",
  dek: "Put one function's output into another and you have a composite, f(g(x)), in which order matters. Undo a function and you have its inverse, found by solving y = f(x) for x; undo a composite by undoing its functions in reverse order.",
  minutes: 55,
  teaches: [
    { id: "fn.composition", title: "Composite functions: one function after another, f(g(x))" },
    { id: "fn.inverse", title: "Inverse functions: undoing a function, found by solving y = f(x) for x" },
  ],
  requires: ["fn.function", "fn.line-equation", "alg.rearrange", "alg.expand"],
  revisits: ["fn.gradient", "py.composition", "alg.substitution", "alg.linear-equations", "num.fraction-divide"],
  links: [
    {
      type: "formalises",
      from: "py.composition",
      to: "fn.composition",
      note: "Calling one Python function on another's result is a composite function, and as there, the inside call is worked out first.",
    },
    {
      type: "applies",
      from: "alg.rearrange",
      to: "fn.inverse",
      note: "Finding an inverse is changing the subject of y = f(x) from y to x.",
    },
  ],
});
