import { defineLesson } from "@/content/types";

export const lesson = defineLesson({
  id: "prob-clt",
  title: "The central limit theorem",
  dek: "Standardise a sum of many independent draws and its law tends to the standard normal, whatever the law of each draw: the central limit theorem, seen through moment generating functions. Then use it to approximate binomial and Poisson chances and sums of dice, with a continuity correction for whole numbers, and learn when the approximation fails: few draws, skewed laws, rare events and the far tails.",
  minutes: 50,
  teaches: [
    {
      id: "prob.clt",
      title:
        "The central limit theorem: (S_n − nμ)/(σ√n) tends in law to N(0, 1) for independent draws with finite variance, so a sample mean is about N(μ, σ²/n); why, through the MGF (1 + t²/2n + …)^n → e^(t²/2)",
    },
    {
      id: "prob.normal-approximation",
      title:
        "Normal approximations to binomial, Poisson and other sums, with the continuity correction for whole-number variables, and when they fail: small n, skewed or rare-event laws, and the far tails",
    },
  ],
  requires: ["prob.lln", "prob.mgf", "prob.continuous-families"],
  revisits: [
    "prob.sums",
    "prob.discrete-families",
    "prob.markov-chebyshev",
    "prob.transformations",
    "prob.variance",
    "calc.taylor-polynomials",
    "calc.limits",
  ],
  links: [
    {
      type: "formalises",
      from: "prob.lln",
      to: "prob.clt",
      note: "The law of large numbers says the sample mean settles at μ; the central limit theorem says how it is spread on the way, as a normal with standard deviation σ/√n, so it turns 'close to μ' into a chance.",
    },
    {
      type: "applies",
      from: "prob.mgf",
      to: "prob.clt",
      note: "The MGF of a standardised sum is a power of one draw's MGF at t/√n, and a second-order Taylor expansion makes it tend to e^(t²/2), the standard normal's.",
    },
    {
      type: "contrasts",
      from: "prob.markov-chebyshev",
      to: "prob.normal-approximation",
      note: "Chebyshev's bound holds for every law and every n but is loose; the normal approximation is sharp for a large n but is only an approximation, and can be badly out in the far tails or for small n.",
    },
  ],
});
