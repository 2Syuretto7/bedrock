import { defineLesson } from "@/content/types";

export const lesson = defineLesson({
  id: "geo-trig",
  title: "Sine, cosine and tangent",
  dek: "Name the sides of a right-angled triangle from one of its angles, use the ratios between them, sine, cosine and tangent, to find a missing side, work out their exact values at 30°, 45° and 60°, and turn two sides back into an angle.",
  minutes: 55,
  teaches: [
    {
      id: "geo.trig-ratios",
      title:
        "Sine, cosine and tangent as ratios of the sides of a right-angled triangle, to find a side, and their exact values at 30°, 45° and 60°",
    },
    {
      id: "geo.inverse-trig",
      title: "Finding an angle of a right-angled triangle from two of its sides, with the inverse functions",
    },
  ],
  requires: ["geo.pythagoras", "geo.similarity", "num.ratios"],
  revisits: ["geo.angles", "alg.rearrange", "fn.inverse", "fn.gradient", "ex.roots"],
  links: [
    {
      type: "applies",
      from: "geo.similarity",
      to: "geo.trig-ratios",
      note: "Every right-angled triangle with the same angle is similar to every other, so the ratio of two of its sides depends on the angle alone.",
    },
    {
      type: "applies",
      from: "geo.pythagoras",
      to: "geo.trig-ratios",
      note: "The exact values at 30°, 45° and 60° come from Pythagoras' theorem in half a square and half an equilateral triangle.",
    },
    {
      type: "applies",
      from: "fn.inverse",
      to: "geo.inverse-trig",
      note: "The inverse of sine undoes sine, as any inverse function undoes its function, giving back the angle from the ratio.",
    },
    {
      type: "applies",
      from: "fn.gradient",
      to: "geo.inverse-trig",
      note: "A line's gradient is the tangent of the angle it makes with the x-axis, so that angle is the inverse tangent of the gradient.",
    },
  ],
});
