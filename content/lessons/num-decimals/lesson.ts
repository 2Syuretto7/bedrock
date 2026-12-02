import { defineLesson } from "@/content/types";

export const lesson = defineLesson({
  id: "num-decimals",
  title: "Fractions as decimals",
  dek: "Every fraction is a decimal that either stops or repeats for ever. Learn to tell which from the denominator alone, find the repeating block, and turn a repeating decimal back into a fraction.",
  minutes: 55,
  teaches: [
    { id: "num.fraction-decimal", title: "Fractions and decimals, converted both ways" },
    { id: "num.recurring-decimals", title: "Which fractions stop and which recur, and why" },
    { id: "num.recurring-to-fraction", title: "Turning a recurring decimal into a fraction" },
  ],
  requires: ["num.fractions", "num.prime-factorisation", "num.place-value", "num.division-algorithm"],
  revisits: [
    "num.equivalent-fractions",
    "num.fraction-divide",
    "num.rounding",
    "num.modular",
    "num.binary",
    "py.float-representation",
  ],
  questions: [
    { id: "de-recall", kind: "expression" },
    { id: "de-to-decimal", kind: "number" },
    { id: "de-to-fraction", kind: "expression" },
    { id: "de-round", kind: "number" },
    { id: "de-period", kind: "number" },
    { id: "de-digit", kind: "number" },
    { id: "de-which-stops", kind: "choice", options: ["7/40", "5/12", "2/15", "4/21"] },
    {
      id: "de-simplest",
      kind: "choice",
      options: [
        "It stops, because it simplifies to 3/8",
        "It recurs, because 56 has the prime factor 7",
        "It recurs, because 21 has the prime factor 7",
        "It stops, because 56 is even",
      ],
    },
    { id: "de-back", kind: "expression" },
    { id: "de-back-late", kind: "expression" },
    {
      id: "de-nines",
      kind: "choice",
      options: ["Exactly 1", "The largest number less than 1", "Less than 1 by an amount too small to write", "It is not a number"],
    },
    { id: "de-binary", kind: "choice", options: ["3/16", "1/10", "1/3", "2/5"] },
  ],
});
