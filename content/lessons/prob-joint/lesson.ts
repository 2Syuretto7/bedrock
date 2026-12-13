import { defineLesson } from "@/content/types";

export const lesson = defineLesson({
  id: "prob-joint",
  title: "Joint distributions",
  dek: "Describe two random variables at once by their joint mass function or density, find chances of regions as sums or double integrals, and recover each variable alone as a marginal. Then condition one on the other, run Bayes' theorem for densities, and say exactly when two random variables are independent.",
  minutes: 55,
  teaches: [
    {
      id: "prob.joint",
      title:
        "Joint mass functions and densities, P((X, Y) ∈ A) as a sum or a double integral, marginals by summing or integrating the other variable out, and E[g(X, Y)]",
    },
    {
      id: "prob.conditional-distributions",
      title:
        "Conditional mass functions and densities, p(x | y) = p(x, y)/p_Y(y), Bayes' theorem for densities, and independent random variables, whose joint law is the product of the marginals",
    },
  ],
  requires: ["prob.random-variables", "prob.densities", "prob.expectation", "prob.conditional", "mv.double-integrals"],
  revisits: [
    "prob.covariance",
    "prob.independence",
    "prob.bayes",
    "prob.total-probability",
    "prob.continuous-families",
    "prob.variance",
    "prob.linearity",
  ],
  links: [
    {
      type: "applies",
      from: "mv.double-integrals",
      to: "prob.joint",
      note: "A probability for a pair with a joint density is a double integral of the density over the region, worked as an iterated integral.",
    },
    {
      type: "formalises",
      from: "prob.conditional",
      to: "prob.conditional-distributions",
      note: "Conditioning on an event becomes conditioning on the value of a random variable: a whole conditional law of X given Y = y, a density when Y is continuous and the event Y = y has probability 0.",
    },
    {
      type: "formalises",
      from: "prob.independence",
      to: "prob.conditional-distributions",
      note: "Independent events become independent random variables: every event about X is independent of every event about Y, so the joint law is the product of the marginals.",
    },
    {
      type: "applies",
      from: "prob.bayes",
      to: "prob.conditional-distributions",
      note: "Bayes' theorem holds for densities, f(y | x) ∝ f(x | y) f(y), which turns a prior density for an unknown chance into a posterior after seeing data.",
    },
  ],
});
