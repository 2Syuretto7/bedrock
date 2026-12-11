import { defineLesson } from "@/content/types";

export const lesson = defineLesson({
  id: "dm-induction",
  title: "Induction",
  dek: "How to prove a statement for every natural number when checking cases never ends: prove the first case, and prove that each case carries the next. Induction for sums, divisibility and inequalities, then strong induction, which leans on every earlier case, for recursive definitions and for why recursive programs are right.",
  minutes: 55,
  teaches: [
    {
      id: "dm.induction",
      title:
        "Proof by induction: a base case and a step from n to n + 1, for sums, divisibility and inequalities, and why both halves are needed",
    },
    {
      id: "dm.strong-induction",
      title:
        "Strong induction and recursive definitions: assuming every earlier case, several base cases, sequences such as Fibonacci's, and recursion proved right by induction",
    },
  ],
  requires: ["dm.sets", "logic.proof-methods", "seq.sigma", "seq.recurrence", "py.recursion"],
  revisits: [
    "seq.arithmetic-sum",
    "seq.geometric-sum",
    "num.divisibility",
    "num.prime-factorisation",
    "logic.quantifiers",
    "logic.contradiction",
    "logic.cases",
    "py.call-stack",
  ],
  links: [
    {
      type: "formalises",
      from: "py.recursion",
      to: "dm.strong-induction",
      note: "A recursive function is right for every input by strong induction: its base cases are right, and each call is right if the smaller calls it makes are.",
    },
    {
      type: "formalises",
      from: "seq.arithmetic-sum",
      to: "dm.induction",
      note: "The pairing trick finds the sum 1 + 2 + ⋯ + n; induction proves a formula for it holds for every n, whether or not you can see why.",
    },
  ],
});
