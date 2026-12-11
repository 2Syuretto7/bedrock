import { defineLesson } from "@/content/types";

export const lesson = defineLesson({
  id: "geo-pythagoras",
  title: "Pythagoras’ theorem",
  dek: "Prove that the squares on the two shorter sides of a right-angled triangle add up to the square on the longest, use it to find a missing side or test for a right angle, and find the distance between two points on a grid.",
  minutes: 50,
  teaches: [
    {
      id: "geo.pythagoras",
      title:
        "Pythagoras’ theorem, a² + b² = c², to find a side of a right-angled triangle, and its converse to test for a right angle",
    },
    {
      id: "geo.distance",
      title: "The distance between two points on a grid, from the differences in their coordinates",
    },
  ],
  requires: ["geo.area", "ex.roots"],
  revisits: ["alg.expand", "fn.graph", "fn.gradient", "geo.polygons", "geo.circles", "geo.congruence"],
  links: [
    {
      type: "applies",
      from: "geo.area",
      to: "geo.pythagoras",
      note: "The proof fits four copies of the triangle into a square two ways and compares the areas they leave uncovered.",
    },
    {
      type: "applies",
      from: "ex.roots",
      to: "geo.pythagoras",
      note: "A side found from a² + b² = c² is a square root, and often a surd, such as √50 = 5√2.",
    },
    {
      type: "applies",
      from: "geo.pythagoras",
      to: "geo.distance",
      note: "The distance between two points is the longest side of a right-angled triangle whose other sides run along the grid.",
    },
    {
      type: "contrasts",
      from: "fn.gradient",
      to: "geo.distance",
      note: "The run and rise between two points divide to give a line's gradient, but square and add to give the square of the distance.",
    },
  ],
});
