import { defineLesson } from "@/content/types";

export const lesson = defineLesson({
  id: "calc-mvt",
  title: "The mean value theorem",
  dek: "Somewhere between two points a smooth curve's tangent is parallel to its chord: Rolle's theorem and the mean value theorem, the bridge from a derivative at a point to what a function does over a whole interval. With it, prove that a positive derivative means a rising function and that two functions with the same derivative differ by a constant; then L'Hôpital's rule, which settles limits of the 0/0 and ∞/∞ kinds by comparing derivatives.",
  minutes: 55,
  teaches: [
    {
      id: "calc.mvt",
      title: "Rolle's theorem and the mean value theorem",
    },
    {
      id: "calc.monotonic",
      title: "Increasing where f′ > 0, and constant where f′ = 0, proved",
    },
    {
      id: "calc.lhopital",
      title: "L'Hôpital's rule for 0/0 and ∞/∞",
    },
  ],
  requires: ["calc.derivative", "calc.evt", "calc.ivt", "calc.elementary-derivatives", "calc.chain-rule"],
  revisits: [
    "calc.limits",
    "calc.limits-at-infinity",
    "calc.squeeze",
    "calc.differentiability",
    "calc.implicit",
    "calc.product-quotient",
    "dm.induction",
    "logic.proof-methods",
  ],
  links: [
    {
      type: "applies",
      from: "calc.evt",
      to: "calc.mvt",
      note: "Rolle's theorem stands on the extreme value theorem: a continuous function on a closed interval has a greatest and a least value, and at one inside the interval the tangent is flat.",
    },
    {
      type: "applies",
      from: "calc.mvt",
      to: "calc.monotonic",
      note: "Between any two points the change in f is f′(c) times the change in x, for some c between them, so a derivative that is positive everywhere forces every change in f to have the sign of the change in x.",
    },
    {
      type: "formalises",
      from: "calc.limits-at-infinity",
      to: "calc.lhopital",
      note: "Which of two functions grows faster at infinity is settled exactly by L'Hôpital's rule, which compares their derivatives instead.",
    },
  ],
});
