import { defineLesson } from "@/content/types";

export const lesson = defineLesson({
  id: "stats-intervals",
  title: "Confidence intervals",
  dek: "An estimate is worth little without its uncertainty. A confidence interval is a recipe that, applied to sample after sample, catches the truth a stated fraction of the time: exactly for a normal mean, approximately as estimate ± z × standard error for large samples. When no formula for the standard error is at hand, the bootstrap finds one by resampling the data.",
  minutes: 45,
  teaches: [
    {
      id: "stats.confidence-intervals",
      title:
        "Confidence intervals as random intervals with coverage 1 − α for every θ: the z-interval x̄ ± zσ/√n, the t-interval with s, the Wald interval θ̂ ± z SE, their width against n and the level, and what 95 per cent does and does not mean",
    },
    {
      id: "stats.bootstrap",
      title:
        "The bootstrap: resampling the data with replacement to approximate an estimator's sampling distribution, the bootstrap standard error and percentile interval, and where it fails",
    },
  ],
  requires: ["stats.standard-error", "stats.fisher-information", "prob.clt"],
  revisits: [
    "stats.quantiles",
    "stats.sampling-distribution",
    "stats.mle",
    "stats.spread",
    "prob.monte-carlo",
    "prob.normal-approximation",
    "prob.continuous-families",
  ],
  links: [
    {
      type: "applies",
      from: "prob.clt",
      to: "stats.confidence-intervals",
      note: "The central limit theorem is what makes an estimate ± 1.96 standard errors a 95 per cent interval for large samples, whatever the law of one draw.",
    },
    {
      type: "applies",
      from: "prob.monte-carlo",
      to: "stats.bootstrap",
      note: "The bootstrap is Monte Carlo on the data: it estimates a sampling distribution by drawing samples from the data's own empirical law.",
    },
    {
      type: "contrasts",
      from: "stats.standard-error",
      to: "stats.bootstrap",
      note: "A formula for a standard error has to be derived afresh for each estimator; the bootstrap finds one for any estimator by recomputing it on resampled data.",
    },
  ],
});
