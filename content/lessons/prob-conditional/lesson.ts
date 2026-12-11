import { defineLesson } from "@/content/types";

export const lesson = defineLesson({
  id: "prob-conditional",
  title: "Conditional chance",
  dek: "See how knowing that B happened changes the chance of A, P(A given B) = P(A and B)/P(B); multiply along the branches of a tree; and recognise independent events, whose chances multiply, through to waiting for a first six.",
  minutes: 50,
  teaches: [
    {
      id: "prob.conditional",
      title:
        "Conditional probability: P(A given B) = P(A and B)/P(B), the multiplication rule P(A and B) = P(B) × P(A given B), and multiplying along the branches of a tree",
    },
    {
      id: "prob.independence",
      title:
        "Independent events: P(A and B) = P(A) × P(B), so knowing B leaves the chance of A as it was; repeated trials, and waiting for a first success",
    },
  ],
  requires: ["prob.equally-likely", "prob.union"],
  revisits: [
    "seq.infinite-sum",
    "seq.limits",
    "seq.geometric",
    "count.pascal",
    "num.fraction-multiply",
    "num.percentages",
  ],
  links: [
    {
      type: "applies",
      from: "num.fraction-multiply",
      to: "prob.conditional",
      note: "The multiplication rule multiplies fractions along a branch of a tree: B happens P(B) of the time, and A then happens P(A given B) of that.",
    },
    {
      type: "applies",
      from: "seq.infinite-sum",
      to: "prob.independence",
      note: "The chances that the first six comes on throw 1, 2, 3 and so on form a geometric series, 1/6 + (5/6)(1/6) + ⋯, whose sum is 1.",
    },
    {
      type: "contrasts",
      from: "prob.union",
      to: "prob.independence",
      note: "Events that cannot both happen are never independent when each can happen: once one does, the chance of the other falls to 0.",
    },
  ],
});
