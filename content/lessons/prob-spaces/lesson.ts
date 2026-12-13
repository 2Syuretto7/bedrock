import { defineLesson } from "@/content/types";

export const lesson = defineLesson({
  id: "prob-spaces",
  title: "Probability spaces",
  dek: "Put probability on three axioms: a sample space of outcomes, events as sets of them, and a probability that is never negative, gives the whole space 1 and adds over disjoint events, countably many at once. Then derive everything else from them: complements, differences, the rule for a union, inclusion–exclusion for many events, and the union bound.",
  minutes: 50,
  teaches: [
    {
      id: "prob.axioms",
      title:
        "Sample spaces, events and the axioms of probability: P(A) ≥ 0, P(Ω) = 1, and P adds over countably many disjoint events, which makes P(∅) = 0",
    },
    {
      id: "prob.consequences",
      title:
        "What follows from the axioms: P(Aᶜ) = 1 − P(A), monotonicity, the rule for a union, inclusion–exclusion for n events, and the union bound",
    },
  ],
  requires: ["prob.equally-likely", "prob.union", "dm.set-operations", "seq.infinite-sum"],
  revisits: ["prob.conditional", "prob.independence", "count.combinations", "dm.induction", "seq.geometric-sum"],
  links: [
    {
      type: "formalises",
      from: "prob.equally-likely",
      to: "prob.axioms",
      note: "Counting equally likely outcomes, P(A) = |A|/|Ω|, is one probability that meets the axioms: the axioms say what every probability must do, counted or not.",
    },
    {
      type: "applies",
      from: "dm.set-operations",
      to: "prob.axioms",
      note: "Events are sets of outcomes, so “A or B”, “A and B” and “not A” are the union, the intersection and the complement.",
    },
    {
      type: "applies",
      from: "seq.infinite-sum",
      to: "prob.axioms",
      note: "Countable additivity makes the probability of an event with infinitely many outcomes an infinite sum, such as the chance that a first head comes on an even toss.",
    },
    {
      type: "formalises",
      from: "prob.union",
      to: "prob.consequences",
      note: "The rule P(A or B) = P(A) + P(B) − P(A and B), first found by counting, is proved from the axioms alone, and extends to any number of events as inclusion–exclusion.",
    },
    {
      type: "applies",
      from: "count.combinations",
      to: "prob.consequences",
      note: "Inclusion–exclusion over n events has C(n, k) terms of each size k, so when the terms of a size are equal the sum is C(n, k) times one of them.",
    },
  ],
});
