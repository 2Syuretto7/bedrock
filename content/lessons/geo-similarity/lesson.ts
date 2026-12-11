import { defineLesson } from "@/content/types";

export const lesson = defineLesson({
  id: "geo-similarity",
  title: "Congruence and similarity",
  dek: "Say when two triangles are exact copies of each other, by SSS, SAS, ASA or RHS, and prove facts with them; then prove, from areas, that two equal angles make one triangle a scaled copy of another, find lengths from the ratio, and see areas grow by its square and volumes by its cube.",
  minutes: 55,
  teaches: [
    {
      id: "geo.congruence",
      title: "Congruent triangles: the conditions SSS, SAS, ASA and RHS, and proofs that use them",
    },
    {
      id: "geo.similarity",
      title: "Similar shapes: equal angles, matching sides in one ratio, areas in its square and volumes in its cube",
    },
  ],
  requires: ["geo.angles", "geo.polygons", "geo.area", "num.ratios"],
  revisits: ["geo.volume", "geo.circles", "num.proportion", "alg.linear-equations", "alg.forming-equations"],
  links: [
    {
      type: "applies",
      from: "geo.angles",
      to: "geo.congruence",
      note: "The equal angles that ASA needs often come from parallel lines: a diagonal of a parallelogram makes equal alternate angles with both pairs of sides.",
    },
    {
      type: "applies",
      from: "geo.area",
      to: "geo.similarity",
      note: "The intercept theorem, on which similar triangles rest, is proved by comparing the areas of triangles that share a height.",
    },
    {
      type: "contrasts",
      from: "geo.congruence",
      to: "geo.similarity",
      note: "Similar shapes keep their angles and may change size; congruent shapes keep their size too, as similar shapes with a scale factor of 1.",
    },
    {
      type: "applies",
      from: "num.ratios",
      to: "geo.similarity",
      note: "Matching sides of similar shapes are in one ratio, so a missing side is found by scaling, as in any proportion.",
    },
  ],
});
