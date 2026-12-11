import { defineLesson } from "@/content/types";

export const lesson = defineLesson({
  id: "geo-triangles",
  title: "Any triangle: the sine and cosine rules",
  dek: "Work out the area of any triangle from two sides and the angle between them, find sides and angles with the sine rule and see when it allows two triangles, and use the cosine rule, Pythagoras' theorem corrected for any angle, when the sine rule cannot start.",
  minutes: 55,
  teaches: [
    {
      id: "geo.triangle-area",
      title: "The area of any triangle as ½ab sin C, from two sides and the angle between them",
    },
    {
      id: "geo.sine-rule",
      title: "The sine rule, a/sin A = b/sin B = c/sin C, to find a side or an angle, and the ambiguous case",
    },
    {
      id: "geo.cosine-rule",
      title: "The cosine rule, c² = a² + b² − 2ab cos C, to find the third side or any angle from three sides",
    },
  ],
  requires: ["geo.trig-ratios", "geo.inverse-trig", "geo.unit-circle", "geo.distance", "geo.area"],
  revisits: ["geo.pythagoras", "geo.polygons", "geo.congruence", "alg.rearrange", "ex.roots"],
  links: [
    {
      type: "applies",
      from: "geo.area",
      to: "geo.triangle-area",
      note: "Half the base times the height is still the area; the height is one side times the sine of the angle between them.",
    },
    {
      type: "applies",
      from: "geo.unit-circle",
      to: "geo.triangle-area",
      note: "Because sin(180° − θ) = sin θ, the same formula holds when the angle between the two sides is obtuse.",
    },
    {
      type: "applies",
      from: "geo.triangle-area",
      to: "geo.sine-rule",
      note: "Working out one triangle's area three ways, from each pair of sides, and dividing by half the product of all three sides gives the sine rule.",
    },
    {
      type: "formalises",
      from: "geo.pythagoras",
      to: "geo.cosine-rule",
      note: "The cosine rule is Pythagoras' theorem with a correction, −2ab cos C, that vanishes when C is a right angle.",
    },
    {
      type: "applies",
      from: "geo.distance",
      to: "geo.cosine-rule",
      note: "Placing the triangle on a grid and working out one side as the distance between two points proves the cosine rule.",
    },
    {
      type: "contrasts",
      from: "geo.congruence",
      to: "geo.sine-rule",
      note: "Two sides and an angle not between them, SSA, do not fix a triangle; the sine rule shows exactly when two triangles fit.",
    },
  ],
});
