import { defineLesson } from "@/content/types";

export const lesson = defineLesson({
  id: "geo-unit-circle",
  title: "Radians and the unit circle",
  dek: "Measure angles in radians, by the arc they cut from a circle, and change between radians and degrees; define sine and cosine for every angle from a point turning round a circle of radius 1, and prove that sin²θ + cos²θ = 1; then draw the waves they make, and read off their period, amplitude and phase.",
  minutes: 60,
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
    {
      id: "geo.trig-graphs",
      title: "The graphs of sine, cosine and tangent, and the period, amplitude and phase of y = a sin(b(x − c)) + d",
    },
  ],
  requires: ["geo.trig-ratios", "geo.circles"],
  revisits: [
    "geo.distance",
    "geo.inverse-trig",
    "num.fraction-multiply",
    "ex.roots",
    "fn.translation",
    "fn.reflection",
  ],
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
    {
      type: "applies",
      from: "fn.translation",
      to: "geo.trig-graphs",
      note: "The graph of y = sin(x − c) + d is the sine wave moved c across and d up, as any graph is moved by changing its rule.",
    },
    {
      type: "applies",
      from: "geo.unit-circle",
      to: "geo.trig-graphs",
      note: "The sine wave is the height of the point going round the unit circle, plotted against the angle it has turned through.",
    },
  ],
});
