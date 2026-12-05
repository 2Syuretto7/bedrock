import { defineLesson } from "@/content/types";

export const lesson = defineLesson({
  id: "fn-transformations",
  title: "Transforming graphs",
  dek: "Change a function's rule in a simple way and its graph moves in a simple way. Adding outside moves it up, subtracting inside moves it right, a minus sign turns it over, and a factor stretches it, so one known shape gives you many.",
  minutes: 55,
  teaches: [
    { id: "fn.translation", title: "Translations: y = f(x) + k moves a graph up, and y = f(x − h) moves it right" },
    { id: "fn.reflection", title: "Reflections and stretches: y = −f(x), y = f(−x) and y = af(x)" },
  ],
  requires: ["fn.graph", "fn.vertex", "fn.composition"],
  revisits: [
    "fn.function",
    "fn.roots",
    "fn.gradient",
    "fn.line-equation",
    "fn.inverse",
    "num.absolute-value",
    "alg.expand",
  ],
  links: [
    {
      type: "formalises",
      from: "fn.vertex",
      to: "fn.translation",
      note: "The completed square (x − h)² + k is the graph of y = x² moved h across and k up, which is why its vertex is at (h, k).",
    },
    {
      type: "contrasts",
      from: "fn.inverse",
      to: "fn.reflection",
      note: "Reflecting a graph in the y-axis or the x-axis changes the sign of an input or an output; reflecting it in the line y = x swaps them, and gives the inverse.",
    },
  ],
});
