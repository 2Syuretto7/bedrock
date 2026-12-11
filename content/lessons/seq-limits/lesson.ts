import { defineLesson } from "@/content/types";

export const lesson = defineLesson({
  id: "seq-limits",
  title: "Where a sequence goes",
  dek: "Say exactly what it means for a sequence to tend to a limit, find limits of formulas and of rules that settle, and add up an infinite geometric series with a ratio between −1 and 1, which turns any recurring decimal into its fraction.",
  minutes: 50,
  teaches: [
    {
      id: "seq.limits",
      title:
        "The limit of a sequence: the value its terms come within any tolerance of and stay, and sequences with no limit",
    },
    {
      id: "seq.infinite-sum",
      title: "Sums to infinity: a geometric series with −1 < r < 1 adds up to a ÷ (1 − r), and recurring decimals",
    },
  ],
  requires: ["seq.geometric-sum", "seq.nth-term", "seq.recurrence"],
  revisits: [
    "seq.geometric",
    "num.recurring-to-fraction",
    "num.absolute-value",
    "ex.exponential-functions",
    "alg.inequalities",
    "alg.absolute-inequalities",
    "seq.sum-rules",
    "ex.roots",
    "fn.roots",
  ],
  links: [
    {
      type: "applies",
      from: "seq.infinite-sum",
      to: "num.recurring-to-fraction",
      note: "The decimal 0.777… is 7/10 + 7/100 + ⋯, a geometric series with ratio 1/10, and its sum to infinity, 7/9, is the fraction the decimal stands for.",
    },
    {
      type: "applies",
      from: "num.absolute-value",
      to: "seq.limits",
      note: "The terms tend to L when |uₙ − L|, the distance of each term from L, falls below any tolerance and stays below it.",
    },
    {
      type: "applies",
      from: "seq.recurrence",
      to: "seq.limits",
      note: "If the terms of uₙ₊₁ = f(uₙ) settle on a limit L, then L = f(L), which finds the limit without working out the terms.",
    },
  ],
});
