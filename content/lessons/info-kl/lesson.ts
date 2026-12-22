import { defineLesson } from "@/content/types";

export const lesson = defineLesson({
  id: "info-kl",
  title: "KL divergence and cross-entropy",
  dek: "What does it cost to believe q when the truth is p? The extra surprise is the KL divergence. It is never negative, and it turns the loss that classifiers and language models are trained on into two parts: one that no model can remove, and one that training does. Which way round you take it decides what a model learns.",
  minutes: 50,
  teaches: [
    {
      id: "info.kl",
      title: "KL divergence, and why it is never negative",
    },
    {
      id: "info.cross-entropy",
      title: "Cross-entropy as a loss: entropy plus KL divergence",
    },
    {
      id: "info.kl-direction",
      title: "Forward against reverse KL: covering every peak, or settling on one",
    },
  ],
  requires: [
    "info.surprise",
    "info.entropy",
    "info.chain-rule",
    "stats.likelihood",
    "stats.mle",
    "opt.saddle-points",
    "opt.loss-landscapes",
  ],
  revisits: ["info.joint-entropy", "prob.lln", "prob.total-expectation", "stats.hypothesis-tests", "prob.expectation"],
  links: [
    {
      type: "formalises",
      from: "stats.mle",
      to: "info.cross-entropy",
      note: "The average negative log-likelihood of the data is the cross-entropy from the data to the model, so the most likely model is the one with the least KL divergence from the data.",
    },
    {
      type: "applies",
      from: "opt.saddle-points",
      to: "info.kl-direction",
      note: "Between two peaks the reverse divergence is a hilltop one way and a valley the other, a saddle, and the side a fit starts on decides which peak it keeps.",
    },
  ],
});
