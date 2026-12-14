import { defineLesson } from "@/content/types";

export const lesson = defineLesson({
  id: "stats-testing",
  title: "Hypothesis tests",
  dek: "Is an effect real, or could chance alone have made it? A test fixes a null hypothesis, measures how surprising the data would be if it held, and rejects it when the surprise is large enough. Two errors are possible, a false alarm and a miss, and the chance of avoiding the second, the power, decides how much data a study needs.",
  minutes: 45,
  teaches: [
    {
      id: "stats.hypothesis-tests",
      title:
        "Null and alternative hypotheses, test statistics with a known law under the null, one- and two-sided p-values as the null chance of data at least as extreme, rejecting at level α, the duality with confidence intervals, and what a p-value is not",
    },
    {
      id: "stats.errors-power",
      title:
        "Type I errors, with chance α, and type II errors, with chance β, the power 1 − β of a z-test as a function of the effect, n and α, and the sample size that gives a power wanted",
    },
  ],
  requires: ["stats.confidence-intervals", "stats.standard-error", "prob.clt", "prob.discrete-families"],
  revisits: [
    "stats.sampling-distribution",
    "stats.mle",
    "prob.continuous-families",
    "prob.normal-approximation",
    "prob.transformations",
    "prob.bayes",
  ],
  links: [
    {
      type: "contrasts",
      from: "stats.confidence-intervals",
      to: "stats.hypothesis-tests",
      note: "An interval gives every value of the parameter that fits the data; a test asks about one value, and at level α rejects it exactly when the matching 1 − α interval leaves it out.",
    },
    {
      type: "contrasts",
      from: "prob.bayes",
      to: "stats.hypothesis-tests",
      note: "A p-value is a chance of data this extreme given the null hypothesis; turning it round into the chance of the hypothesis given the data needs Bayes' theorem, and a prior.",
    },
    {
      type: "applies",
      from: "stats.sampling-distribution",
      to: "stats.errors-power",
      note: "Power is read off the test statistic's sampling distribution under the alternative: the chance that it lands where the test rejects.",
    },
  ],
});
