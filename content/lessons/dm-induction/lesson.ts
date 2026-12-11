import { defineLesson } from "@/content/types";

export const lesson = defineLesson({
  id: "dm-induction",
  title: "Induction",
  dek: "How to prove a statement for every natural number when checking cases never ends: prove the first case, and prove that each case carries the next. Induction for sums, divisibility and inequalities; strong induction, which leans on every earlier case; and the recursive definitions of sequences, sets and programs that induction proves things about.",
  minutes: 55,
  teaches: [
    { id: "dm.induction", title: "Proof by induction: a base case and a step from n to n + 1" },
    { id: "dm.strong-induction", title: "Strong induction: assuming every earlier case, with several base cases" },
    {
      id: "dm.recursive-definitions",
      title: "Recursive definitions, and recursive programs proved right by induction",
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
    "dm.countable",
  ],
  links: [
    {
      type: "formalises",
      from: "py.recursion",
      to: "dm.recursive-definitions",
      note: "A recursive function is right for every input by strong induction: its base cases are right, and each call is right if the smaller calls it makes are.",
    },
    {
      type: "formalises",
      from: "seq.arithmetic-sum",
      to: "dm.induction",
      note: "The pairing trick finds the sum 1 + 2 + ⋯ + n; induction proves a formula for it holds for every n, whether or not you can see why.",
    },
    {
      type: "formalises",
      from: "seq.recurrence",
      to: "dm.recursive-definitions",
      note: "A term-to-term rule with a first term is a recursive definition, and induction is how to prove anything about every term it gives.",
    },
    {
      type: "applies",
      from: "dm.strong-induction",
      to: "dm.recursive-definitions",
      note: "Each element of a recursively defined set is built from earlier ones, so a property of them all is proved by strong induction on the steps.",
    },
  ],
});
