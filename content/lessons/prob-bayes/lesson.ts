import { defineLesson } from "@/content/types";

export const lesson = defineLesson({
  id: "prob-bayes",
  title: "Reversing a condition: Bayes' theorem",
  dek: "Find the chance of an event by adding over the cases that split the outcomes, the law of total probability, then turn a condition round with Bayes' theorem: from the chance of the evidence given a cause to the chance of the cause given the evidence, and why a rare cause stays unlikely after one positive test.",
  minutes: 50,
  teaches: [
    {
      id: "prob.total-probability",
      title:
        "The law of total probability: the chance of an event as the sum of P(A given B) P(B) over the cases B that split the outcomes",
    },
    {
      id: "prob.bayes",
      title: "Bayes' theorem: P(B given A) = P(A given B) P(B) ÷ P(A), prior and posterior, and why base rates matter",
    },
  ],
  requires: ["prob.conditional", "prob.independence"],
  revisits: ["prob.binomial-trials", "prob.expected-value", "prob.union", "num.percentages", "num.fraction-divide"],
  links: [
    {
      type: "applies",
      from: "prob.conditional",
      to: "prob.total-probability",
      note: "Each case contributes P(A and B) = P(A given B) P(B) by the multiplication rule; the cases do not overlap, so these add up to P(A).",
    },
    {
      type: "applies",
      from: "prob.total-probability",
      to: "prob.bayes",
      note: "The bottom of Bayes' theorem, the chance of the evidence, is found by adding over the causes.",
    },
    {
      type: "applies",
      from: "prob.binomial-trials",
      to: "prob.bayes",
      note: "Evidence from several independent trials has a binomial chance under each cause, and Bayes' theorem weighs them.",
    },
    {
      type: "contrasts",
      from: "prob.conditional",
      to: "prob.bayes",
      note: "P(A given B) and P(B given A) are different numbers, often far apart; Bayes' theorem says exactly how they are related.",
    },
  ],
});
