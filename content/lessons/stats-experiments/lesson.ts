import { defineLesson } from "@/content/types";

export const lesson = defineLesson({
  id: "stats-experiments",
  title: "Experiments and A/B tests",
  dek: "Data that are only observed show what goes together, not what causes what. Assign the treatment at random and the difference in means estimates its effect without bias; plan an A/B test's sample size from the power it needs, and fix when it stops before it starts. Then see how a confounder makes correlation lie, how Simpson's paradox turns a comparison round, and what adjusting for a confounder can and cannot repair.",
  minutes: 50,
  teaches: [
    {
      id: "stats.experiments",
      title:
        "Potential outcomes and the average treatment effect, randomisation that makes the difference in means unbiased for it, A/B tests with their standard errors and the sample size a given power needs, and why stopping at the first significant look inflates the false positive rate unless the stopping rule is fixed in advance",
    },
    {
      id: "stats.confounding",
      title:
        "Confounders that drive both treatment and outcome, why correlation is not causation, Simpson's paradox, adjusting by comparing within groups and standardising, and what randomisation buys that adjustment cannot",
    },
  ],
  requires: ["stats.t-tests", "stats.errors-power", "prob.conditional", "prob.total-probability"],
  revisits: [
    "stats.hypothesis-tests",
    "stats.multiple-comparisons",
    "stats.linear-regression",
    "stats.regression-inference",
    "stats.priors-posteriors",
    "stats.conjugacy",
    "prob.linearity",
    "prob.independence",
  ],
  links: [
    {
      type: "applies",
      from: "stats.t-tests",
      to: "stats.experiments",
      note: "An A/B test is analysed by a two-sample test of the difference in means; randomisation is what lets its answer be read as an effect.",
    },
    {
      type: "applies",
      from: "stats.errors-power",
      to: "stats.experiments",
      note: "An A/B test's sample size comes from a power calculation: enough users that the smallest effect worth finding is found with the chance wanted.",
    },
    {
      type: "applies",
      from: "stats.multiple-comparisons",
      to: "stats.experiments",
      note: "Looking at a running A/B test again and again is testing many times: every look is another chance of a false positive.",
    },
    {
      type: "applies",
      from: "prob.total-probability",
      to: "stats.confounding",
      note: "An overall rate is the average of the rates within groups, weighted by each group's share, so two arms with different mixes of groups can compare one way within every group and the other way overall.",
    },
    {
      type: "contrasts",
      from: "stats.linear-regression",
      to: "stats.confounding",
      note: "A slope fitted to observed data measures association; it measures an effect only when nothing else drives both the input and the outcome.",
    },
  ],
});
