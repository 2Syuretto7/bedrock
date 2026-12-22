import { defineLesson } from "@/content/types";

export const lesson = defineLesson({
  id: "info-mutual",
  title: "Mutual information and channels",
  dek: "Mutual information is what one variable says about another, however tangled the link between them. No amount of processing can add to it. And on a noisy line it sets a speed below which you can talk with as few mistakes as you like, and above which you cannot.",
  minutes: 50,
  teaches: [
    {
      id: "info.mutual-information",
      title: "Mutual information: what one variable says about another",
    },
    {
      id: "info.data-processing",
      title: "The data processing inequality",
    },
    {
      id: "info.channels",
      title: "Noisy channels, and capacity as the most mutual information",
    },
    {
      id: "info.channel-coding",
      title: "The channel coding theorem, in outline",
    },
  ],
  requires: ["info.entropy", "info.joint-entropy", "info.chain-rule", "info.kl", "prob.covariance", "prob.lln"],
  revisits: [
    "info.differential-entropy",
    "info.normal-entropy",
    "info.normal-kl",
    "prob.markov-chains",
    "prob.gaussian-conditioning",
    "prob.binomial-trials",
    "dm.injective-surjective",
  ],
  links: [
    {
      type: "contrasts",
      from: "prob.covariance",
      to: "info.mutual-information",
      note: "Covariance sees only a straight-line link and can be 0 for variables that depend on each other. Mutual information is 0 exactly when they are independent.",
    },
    {
      type: "applies",
      from: "prob.lln",
      to: "info.channel-coding",
      note: "In a long block the number of flipped bits is close to its average, so only so many patterns of noise are likely. Counting them gives the capacity.",
    },
  ],
});
