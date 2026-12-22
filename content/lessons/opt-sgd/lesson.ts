import { defineLesson } from "@/content/types";

export const lesson = defineLesson({
  id: "opt-sgd",
  title: "Stochastic gradient descent",
  dek: "Nobody computes the exact gradient of a large training loss. A few examples drawn at random give an estimate that is right on average, at a tiny share of the cost. The price is noise, which holds a fixed learning rate above a floor. Measure the noise, find the floor, and design schedules that sink below it.",
  minutes: 50,
  teaches: [
    {
      id: "opt.sgd",
      title:
        "Stochastic gradients: a mini-batch's gradient is unbiased, with a mean squared error that falls like one over the batch, and epochs, sampling without replacement and scaling the rate with the batch",
    },
    {
      id: "opt.sgd-noise",
      title:
        "The noise floor: at a fixed rate the error shrinks to a level in proportion to the rate, and a rate that decays at the right pace goes below it",
    },
    {
      id: "opt.lr-schedules",
      title: "Learning-rate schedules: linear warm-up, step decay and cosine decay, and what each part is for",
    },
  ],
  requires: ["opt.linear-convergence", "opt.smoothness", "prob.expectation", "prob.variance"],
  revisits: [
    "opt.convergence-rates",
    "prob.linearity",
    "prob.independence",
    "prob.lln",
    "stats.standard-error",
    "stats.sampling-distribution",
    "calc.series-tests",
    "seq.infinite-sum",
    "geo.trig-graphs",
  ],
  links: [
    {
      type: "applies",
      from: "stats.standard-error",
      to: "opt.sgd",
      note: "A mini-batch gradient is a sample mean, so its typical error falls with the square root of the batch, as a standard error does.",
    },
    {
      type: "applies",
      from: "calc.series-tests",
      to: "opt.sgd-noise",
      note: "Which decaying rates converge is a question about two series: the rates must add up to infinity, and their squares to something finite.",
    },
  ],
});
