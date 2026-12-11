import { defineLesson } from "@/content/types";

export const lesson = defineLesson({
  id: "prob-trials",
  title: "Repeated trials and expected value",
  dek: "Work out the chance of exactly k successes in n independent trials, C(n, k) pᵏ(1 − p)ⁿ⁻ᵏ, and of at least or at most k; then the expected value of a game or a count, the long-run average Σ x P(x), and why n trials expect np successes.",
  minutes: 55,
  teaches: [
    {
      id: "prob.binomial-trials",
      title:
        "Exactly k successes in n independent trials with chance p each: C(n, k) pᵏ(1 − p)ⁿ⁻ᵏ, and the chance of at least or at most k",
    },
    {
      id: "prob.expected-value",
      title:
        "Expected value: the long-run average Σ x P(x) of a game or a count, expected values adding, and np successes expected from n trials",
    },
  ],
  requires: ["prob.independence", "count.combinations", "prob.equally-likely"],
  revisits: [
    "count.pascal",
    "prob.union",
    "prob.conditional",
    "num.percentages",
    "ex.exponential-equations",
    "seq.sigma",
    "seq.sum-rules",
  ],
  links: [
    {
      type: "applies",
      from: "count.combinations",
      to: "prob.binomial-trials",
      note: "The runs of n trials with exactly k successes are the ways of choosing which k trials succeed, C(n, k) of them, each with the same chance.",
    },
    {
      type: "applies",
      from: "count.pascal",
      to: "prob.binomial-trials",
      note: "The binomial theorem expands (p + (1 − p))ⁿ = 1 into exactly these chances, which is why they add up to 1.",
    },
    {
      type: "applies",
      from: "prob.independence",
      to: "prob.binomial-trials",
      note: "Each run of successes and failures has the product of its trials' chances only because the trials are independent.",
    },
    {
      type: "applies",
      from: "seq.sigma",
      to: "prob.expected-value",
      note: "An expected value is a sum over every value: Σ x P(x), written with the sigma notation.",
    },
  ],
});
