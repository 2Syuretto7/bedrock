import { defineLesson } from "@/content/types";

export const lesson = defineLesson({
  id: "prob-continuous",
  title: "Continuous random variables",
  dek: "Spread probability over an interval as a density, find chances as areas under it and read them off the CDF, whose derivative is the density, and take expectations as integrals. Then meet the three continuous families used everywhere: the uniform, the memoryless exponential and the normal, worked with by standardising.",
  minutes: 55,
  teaches: [
    {
      id: "prob.densities",
      title:
        "A density f ≥ 0 with total area 1, P(a ≤ X ≤ b) = ∫ f from a to b, the CDF F with F′ = f, P(X = x) = 0, and E[g(X)] = ∫ g(x) f(x) dx",
    },
    {
      id: "prob.continuous-families",
      title:
        "The uniform, exponential and normal distributions: their densities, CDFs, means and variances, the exponential's memorylessness, and standardising a normal to Φ",
    },
  ],
  requires: ["prob.random-variables", "prob.expectation", "calc.ftc", "calc.improper-integrals"],
  revisits: [
    "prob.variance",
    "prob.discrete-families",
    "prob.axioms",
    "calc.by-parts",
    "calc.substitution",
    "calc.antiderivatives",
    "calc.numerical-integration",
    "mv.gaussian-integral",
  ],
  links: [
    {
      type: "contrasts",
      from: "prob.random-variables",
      to: "prob.densities",
      note: "A discrete variable puts its probability on single values; a continuous one gives every single value probability 0 and spreads its probability as a density, so sums over values become integrals.",
    },
    {
      type: "applies",
      from: "calc.ftc",
      to: "prob.densities",
      note: "The CDF is the area so far under the density, so the fundamental theorem makes the density its derivative, F′ = f, and every probability F(b) − F(a).",
    },
    {
      type: "applies",
      from: "mv.gaussian-integral",
      to: "prob.continuous-families",
      note: "The Gaussian integral, the area √(2π) under e^(−x²/2), is the constant that makes the normal density's total area 1.",
    },
    {
      type: "contrasts",
      from: "prob.discrete-families",
      to: "prob.continuous-families",
      note: "The exponential is the geometric's continuous twin: both forget the time already waited, and geometric waits over ever shorter trials tend to an exponential one.",
    },
  ],
});
