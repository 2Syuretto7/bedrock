import { defineLesson } from "@/content/types";

export const lesson = defineLesson({
  id: "geo-identities",
  title: "Trigonometric identities",
  dek: "Prove the formulas for the sine and cosine of a sum of two angles, turn them into the double-angle formulas and write a sin x + b cos x as one wave, and solve trigonometric equations for every solution in a range, not just the one a calculator gives.",
  minutes: 60,
  teaches: [
    {
      id: "geo.addition-formulas",
      title:
        "The addition formulas for sin(a ± b), cos(a ± b) and tan(a ± b), proved with the cosine rule on the unit circle",
    },
    {
      id: "geo.double-angle",
      title:
        "The double-angle formulas for sin 2x, cos 2x and tan 2x, and a sin x + b cos x written as one wave R sin(x + α)",
    },
    {
      id: "geo.trig-equations",
      title: "Solving sin x = k, cos x = k and tan x = k, and equations built from them, for every solution in a range",
    },
  ],
  requires: ["geo.unit-circle", "geo.cosine-rule", "geo.distance", "geo.inverse-trig", "geo.trig-graphs"],
  revisits: [
    "geo.triangle-area",
    "geo.sine-rule",
    "geo.trig-ratios",
    "geo.radians",
    "alg.factorise",
    "fn.roots",
    "ex.roots",
  ],
  links: [
    {
      type: "applies",
      from: "geo.cosine-rule",
      to: "geo.addition-formulas",
      note: "The cosine rule in the triangle made by the centre of the unit circle and two points on it gives cos(a − b) at once.",
    },
    {
      type: "applies",
      from: "geo.addition-formulas",
      to: "geo.double-angle",
      note: "Setting both angles equal in the formulas for sin(a + b) and cos(a + b) gives sin 2x and cos 2x.",
    },
    {
      type: "applies",
      from: "geo.trig-graphs",
      to: "geo.double-angle",
      note: "Two waves of the same period added together make one wave of that period, with its own amplitude and phase.",
    },
    {
      type: "applies",
      from: "geo.trig-graphs",
      to: "geo.trig-equations",
      note: "A horizontal line meets a sine or cosine wave twice in each period, and a tangent curve once, which says how many solutions to look for.",
    },
    {
      type: "contrasts",
      from: "fn.inverse",
      to: "geo.trig-equations",
      note: "The inverse sine gives one angle, but sine is not one to one, so an equation in sine has many solutions, found from that one by symmetry.",
    },
  ],
});
