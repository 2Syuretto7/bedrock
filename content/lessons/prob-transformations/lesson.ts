import { defineLesson } from "@/content/types";

export const lesson = defineLesson({
  id: "prob-transformations",
  title: "Transforming random variables",
  dek: "Find the law of a function of a random variable: by adding up the chances that map to each value, by the CDF, or by the change of variables, which carries a factor for the stretch, as a change of variables in an integral does. Then add independent variables by convolution, and meet moment generating functions, which hold every moment and turn a sum of independent variables into a product.",
  minutes: 55,
  teaches: [
    {
      id: "prob.transformations",
      title:
        "The law of Y = g(X): adding chances over each value's preimage, the CDF method, the density f_X(h(y)) |h′(y)| for a one-to-one g with inverse h, the Jacobian for two variables at once, and sampling by the inverse CDF",
    },
    {
      id: "prob.sums",
      title:
        "The law of a sum of independent variables by convolution, Σ p_X(k) p_Y(s − k) or ∫ f_X(x) f_Y(s − x) dx, and the families that add: binomials with one p, Poissons, normals and exponentials into a gamma",
    },
    {
      id: "prob.mgf",
      title:
        "The moment generating function M(t) = E[e^(tX)]: its derivatives at 0 are the moments, the MGF of a sum of independent variables is the product, M of aX + b is e^(bt) M(at), and an MGF settles the law",
    },
  ],
  requires: [
    "prob.densities",
    "prob.continuous-families",
    "prob.conditional-distributions",
    "prob.expectation",
    "mv.change-of-variables",
  ],
  revisits: [
    "prob.random-variables",
    "prob.discrete-families",
    "prob.variance",
    "prob.joint",
    "prob.total-expectation",
    "mv.gaussian-integral",
    "calc.chain-rule",
    "calc.power-series",
  ],
  links: [
    {
      type: "applies",
      from: "mv.change-of-variables",
      to: "prob.transformations",
      note: "A density is a chance per unit of area, so when a map stretches area by |det J| the density of the new pair is the old one divided by that stretch: the same Jacobian factor that a change of variables puts into an integral.",
    },
    {
      type: "applies",
      from: "calc.power-series",
      to: "prob.mgf",
      note: "Expanding e^(tX) as a power series and taking expectations term by term makes M(t) = Σ E[X^n] t^n/n!, a power series whose coefficients are the moments, so they are read off from its derivatives at 0.",
    },
    {
      type: "contrasts",
      from: "prob.total-expectation",
      to: "prob.sums",
      note: "A mixture picks one of two variables at random and its density is a weighted average of theirs; a sum adds both, and its density is a convolution. The mixture's variance is split by the law of total variance; the sum's, for independent variables, is the two variances added.",
    },
  ],
});
