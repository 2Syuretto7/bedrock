import { defineLesson } from "@/content/types";

export const lesson = defineLesson({
  id: "stats-comparing",
  title: "Comparing groups",
  dek: "Most questions compare: two versions of a page, two models, before and after. The two-sample and paired t-tests measure a difference against its standard error, and a permutation test does it with no normal law at all, by counting relabellings. Run many tests and some will reject by chance, so the lesson ends with Bonferroni's correction and the false discovery rate.",
  minutes: 50,
  teaches: [
    {
      id: "stats.t-tests",
      title:
        "Comparing two groups: the standard error √(s₁²/n₁ + s₂²/n₂) of a difference of means, two-sample and paired t-tests, why pairing helps, and the exact permutation test that relabels the pooled data",
    },
    {
      id: "stats.multiple-comparisons",
      title:
        "Multiple comparisons: the family-wise error rate 1 − (1 − α)ᵐ of independent tests, Bonferroni's α/m, the false discovery rate and the Benjamini–Hochberg procedure, and the forking paths of an analysis",
    },
  ],
  requires: ["stats.hypothesis-tests", "stats.errors-power", "stats.standard-error", "prob.union"],
  revisits: [
    "stats.confidence-intervals",
    "stats.bootstrap",
    "stats.spread",
    "prob.covariance",
    "prob.independence",
    "prob.equally-likely",
  ],
  links: [
    {
      type: "applies",
      from: "prob.covariance",
      to: "stats.t-tests",
      note: "Pairing works through covariance: Var(X − Y) = Var X + Var Y − 2 Cov(X, Y), which is smaller than for independent groups when the pairs move together.",
    },
    {
      type: "applies",
      from: "prob.union",
      to: "stats.multiple-comparisons",
      note: "The Bonferroni correction is the union bound: the chance of any false alarm among m tests is at most the sum of their chances, m × α/m = α.",
    },
    {
      type: "contrasts",
      from: "stats.errors-power",
      to: "stats.multiple-comparisons",
      note: "Correcting for many tests lowers each test's level, and so its power: fewer false alarms are paid for with more misses.",
    },
  ],
});
