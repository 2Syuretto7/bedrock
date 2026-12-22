import { defineLesson } from "@/content/types";

export const lesson = defineLesson({
  id: "opt-duality",
  title: "Constraints and duality",
  dek: "Limits come as inequalities, and a limit either holds you back or does not matter. The KKT conditions say so exactly, with a price on every constraint. Then turn the problem round and look for the best prices: every price gives a lower bound on the answer, and for convex problems the best one meets it.",
  minutes: 50,
  teaches: [
    {
      id: "opt.kkt",
      title:
        "The Lagrangian of a problem with inequalities, and the KKT conditions: stationarity, feasibility, multipliers that are not negative and complementary slackness, which are enough for a convex problem",
    },
    {
      id: "opt.duality",
      title:
        "The dual problem: a concave lower bound for every choice of prices, weak and strong duality, certificates, and multipliers as the worth of a little more room",
    },
  ],
  requires: ["mv.lagrange", "mv.multiplier-meaning", "opt.convex-functions", "opt.convexity-tests", "opt.problems"],
  revisits: [
    "opt.convex-sets",
    "opt.newton",
    "mv.constrained-examples",
    "la.projection",
    "la.dot-product",
    "la2.quadratic-forms",
  ],
  links: [
    {
      type: "formalises",
      from: "mv.lagrange",
      to: "opt.kkt",
      note: "Lagrange's condition for an equality, extended to inequalities: the multiplier gains a sign, and is 0 when its constraint is idle.",
    },
    {
      type: "applies",
      from: "opt.convex-functions",
      to: "opt.duality",
      note: "The dual function is a least of affine functions of the prices, so it is concave whatever the original problem is.",
    },
  ],
});
