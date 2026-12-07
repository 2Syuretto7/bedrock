import { defineLesson } from "@/content/types";

export const lesson = defineLesson({
  id: "prob-chance",
  title: "Chance",
  dek: "Measure chance by counting: with equally likely outcomes, the probability of an event is the share of outcomes in it, the chance of not A is 1 − P(A), and the chance of A or B adds the two and takes away the overlap counted twice.",
  minutes: 45,
  teaches: [
    {
      id: "prob.equally-likely",
      title: "Probability with equally likely outcomes: P(A) = |A|/|S|, between 0 and 1, and P(not A) = 1 − P(A)",
    },
    {
      id: "prob.union",
      title:
        "Either or both: P(A or B) = P(A) + P(B) − P(A and B), which is P(A) + P(B) when A and B cannot both happen",
    },
  ],
  requires: ["count.combinations", "num.fractions"],
  revisits: ["count.sum-rule", "count.product-rule", "num.percentages", "num.equivalent-fractions", "num.fraction-add"],
  links: [
    {
      type: "applies",
      from: "num.fractions",
      to: "prob.equally-likely",
      note: "A probability is a fraction of the outcomes, the number in the event over the number in all, simplified like any other fraction.",
    },
    {
      type: "applies",
      from: "count.combinations",
      to: "prob.equally-likely",
      note: "When the outcomes are hands, draws or teams, both counts in a probability are combinations.",
    },
    {
      type: "formalises",
      from: "count.sum-rule",
      to: "prob.union",
      note: "The rule for A or B makes the sum rule exact when the cases overlap: add the counts, then take away what was counted twice.",
    },
  ],
});
