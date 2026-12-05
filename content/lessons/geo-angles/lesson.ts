import { defineLesson } from "@/content/types";

export const lesson = defineLesson({
  id: "geo-angles",
  title: "Angles and polygons",
  dek: "Measure how far one line turns from another, find unknown angles where lines meet and where a line crosses two parallel ones, and prove that the angles of every triangle add up to 180°, and those of every polygon to a sum you can work out.",
  minutes: 50,
  teaches: [
    {
      id: "geo.angles",
      title:
        "Angles at a point, on a straight line and vertically opposite, and the angles a line makes with two parallel lines",
    },
    {
      id: "geo.polygons",
      title: "The angles of a triangle add up to 180°, the exterior angle, and the angles of a polygon",
    },
  ],
  requires: ["alg.linear-equations", "alg.forming-equations"],
  revisits: ["alg.like-terms", "alg.expressions", "alg.rearrange"],
  links: [
    {
      type: "applies",
      from: "alg.forming-equations",
      to: "geo.angles",
      note: "An unknown angle is found by writing what the angles must add up to as an equation and solving it, such as 3x + 2x = 180.",
    },
    {
      type: "applies",
      from: "geo.angles",
      to: "geo.polygons",
      note: "The proof that a triangle's angles add up to 180° draws a line parallel to one side, and uses the alternate angles it makes.",
    },
  ],
});
