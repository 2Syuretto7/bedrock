import { defineLesson } from "@/content/types";

export const lesson = defineLesson({
  id: "info-joint",
  title: "Joint and conditional entropy",
  dek: "Two variables together hold less than the sum of their entropies whenever one gives something away about the other. Split the entropy of a pair into what the first tells you and what the second adds, and prove that knowing more never leaves you less sure, on average.",
  minutes: 50,
  teaches: [
    {
      id: "info.joint-entropy",
      title: "Joint and conditional entropy",
    },
    {
      id: "info.chain-rule",
      title: "The chain rule for entropy, and why conditioning never raises it",
    },
  ],
  requires: ["info.surprise", "info.entropy", "prob.joint", "prob.conditional-distributions", "prob.independence"],
  revisits: ["ex.log-laws", "prob.expectation", "prob.total-expectation", "dm.injective-surjective"],
  links: [
    {
      type: "applies",
      from: "prob.conditional",
      to: "info.chain-rule",
      note: "P(A ∩ B) = P(A) P(B | A) says how chances combine. Take logarithms and average, and it says how entropies do.",
    },
    {
      type: "contrasts",
      from: "prob.total-expectation",
      to: "info.chain-rule",
      note: "The law of total variance splits a spread into a part within the groups and a part between them. The chain rule splits an uncertainty the same way, with no need for the values to be numbers.",
    },
  ],
});
