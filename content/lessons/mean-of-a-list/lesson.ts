import { defineLesson } from "@/content/types";

export const lesson = defineLesson({
  id: "mean-of-a-list",
  title: "The mean of a list",
  dek: "One number that stands for many, why it works, where it fails, and your first functions with tests.",
  minutes: 15,
  teaches: [
    { id: "stats.mean", title: "The mean as a fair share" },
    { id: "stats.running-mean", title: "The running mean" },
  ],
  requires: [],
});
