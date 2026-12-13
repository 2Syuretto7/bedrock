import { defineLesson } from "@/content/types";

export const lesson = defineLesson({
  id: "prob-lln",
  title: "Inequalities and the law of large numbers",
  dek: "Bound a chance by a mean alone with Markov's inequality, and by a variance with Chebyshev's, which hold for every law and so can be loose for any one. Then use them to prove the weak law of large numbers: the mean of many independent draws settles at the law's mean, its spread shrinking like 1 over the square root of their number.",
  minutes: 50,
  teaches: [
    {
      id: "prob.markov-chebyshev",
      title:
        "Markov's inequality P(X ≥ a) ≤ E[X]/a for X ≥ 0, Chebyshev's P(|X − μ| ≥ k) ≤ σ²/k², the Chernoff bound e^(−ta) M(t), when each is sharp and how loose it can be",
    },
    {
      id: "prob.lln",
      title:
        "The sample mean of n independent draws has mean μ and variance σ²/n, and the weak law of large numbers: P(|X̄_n − μ| ≥ ε) → 0 for every ε > 0, with how many draws Chebyshev asks for",
    },
  ],
  requires: ["prob.expectation", "prob.variance", "prob.covariance"],
  revisits: [
    "prob.linearity",
    "prob.discrete-families",
    "prob.continuous-families",
    "prob.mgf",
    "prob.sums",
    "prob.conditional-distributions",
    "calc.limits-at-infinity",
  ],
  links: [
    {
      type: "applies",
      from: "prob.markov-chebyshev",
      to: "prob.lln",
      note: "Chebyshev's inequality on the sample mean, whose variance is σ²/n, bounds the chance of a miss by ε with σ²/(nε²), which tends to 0: the weak law in one line.",
    },
    {
      type: "applies",
      from: "prob.mgf",
      to: "prob.markov-chebyshev",
      note: "Markov's inequality applied to e^(tX) gives P(X ≥ a) ≤ e^(−ta) M(t) for every t > 0, and the best t makes a bound that falls exponentially, where Chebyshev's falls only like 1/k².",
    },
    {
      type: "contrasts",
      from: "prob.sums",
      to: "prob.lln",
      note: "The sum of n independent draws spreads out, its standard deviation growing like √n; their mean, the sum over n, closes in, its standard deviation falling like 1/√n. The law of large numbers is about the mean, never the sum.",
    },
  ],
});
