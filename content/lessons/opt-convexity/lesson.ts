import { defineLesson } from "@/content/types";

export const lesson = defineLesson({
  id: "opt-convexity",
  title: "Convexity",
  dek: "Fitting a model is choosing the point that makes a function smallest. State such a problem exactly: its objective, variables and constraints, and whether it has a best point at all. Then meet the property that makes a search trustworthy: on a convex set, a convex function has no false bottoms, so any local minimum is the global one, and derivatives test for it in a line.",
  minutes: 50,
  teaches: [
    {
      id: "opt.problems",
      title:
        "Optimisation problems: an objective, variables and constraints, the optimal value against the minimiser, problems with no minimiser, and changes of form that keep the minimisers",
    },
    {
      id: "opt.convex-sets",
      title:
        "Convex sets, which hold the segment between any two of their points: convex combinations and hulls, half-spaces, balls, intersections and affine preimages",
    },
    {
      id: "opt.convex-functions",
      title:
        "Convex functions, whose chords lie on or above their graphs: local minima are global, sublevel sets are convex, and Jensen's inequality",
    },
    {
      id: "opt.convexity-tests",
      title:
        "Tests for convexity: above every tangent plane, or a positive semidefinite Hessian everywhere, and the operations that keep it: positive sums, maximums and affine changes of variable",
    },
  ],
  requires: ["calc.convexity", "calc.extrema", "mv.hessian", "mv.second-order-taylor", "la2.positive-definite"],
  revisits: [
    "calc.evt",
    "calc.optimisation",
    "mv.critical-points",
    "mv.directional-derivative",
    "mv.lagrange",
    "mv.constrained-examples",
    "la2.quadratic-forms",
    "la.matrix-vector",
    "prob.expectation",
    "prob.variance",
    "stats.likelihood",
    "stats.linear-regression",
  ],
  links: [
    {
      type: "formalises",
      from: "calc.convexity",
      to: "opt.convex-functions",
      note: "The chord test of one variable, stated for any number of variables and proved to make every local minimum global.",
    },
    {
      type: "applies",
      from: "la2.positive-definite",
      to: "opt.convexity-tests",
      note: "A smooth function is convex exactly when its Hessian is positive semidefinite at every point, so a test on a matrix settles a claim about a function.",
    },
    {
      type: "applies",
      from: "prob.expectation",
      to: "opt.convex-functions",
      note: "Jensen's inequality is the chord inequality for an average of many points: a convex function of a mean is at most the mean of the function.",
    },
  ],
});
