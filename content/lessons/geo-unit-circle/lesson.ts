import { defineLesson } from "@/content/types";

export const lesson = defineLesson({
  id: "geo-unit-circle",
  title: "Radians and the unit circle",
  dek: "Measure angles in radians, by the arc they cut from a circle, and change between radians and degrees; then define sine and cosine for every angle from a point turning round a circle of radius 1, and prove that sin²θ + cos²θ = 1.",
  minutes: 55,
  teaches: [
    {
      id: "geo.radians",
      title:
        "Radians: an angle measured by the arc it cuts, changing between radians and degrees, and arcs and sectors in radians",
    },
    {
      id: "geo.unit-circle",
      title: "Sine and cosine of any angle from the unit circle, their signs in each quarter, and sin²θ + cos²θ = 1",
    },
  ],
  requires: ["geo.trig-ratios", "geo.circles"],
  revisits: ["geo.distance", "geo.inverse-trig", "num.fraction-multiply", "ex.roots"],
  links: [
    {
      type: "applies",
      from: "geo.circles",
      to: "geo.radians",
      note: "An angle in radians is the length of the arc it cuts from a circle of radius 1, so a full turn is that circle's circumference, 2π.",
    },
    {
      type: "formalises",
      from: "geo.trig-ratios",
      to: "geo.unit-circle",
      note: "The unit circle defines sine and cosine for every angle, and agrees with the ratios of a right-angled triangle for the acute ones.",
    },
    {
      type: "applies",
      from: "geo.distance",
      to: "geo.unit-circle",
      note: "The point (cos θ, sin θ) is 1 from the origin, and the distance formula turns that into sin²θ + cos²θ = 1.",
    },
  ],
});
