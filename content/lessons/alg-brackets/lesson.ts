import { defineLesson } from "@/content/types";

export const lesson = defineLesson({
  id: "alg-brackets",
  title: "Brackets",
  dek: "Expanding a bracket and putting one back are the distributive law at work on expressions. Multiply out one bracket and two, meet the difference of two squares, and factorise by taking out the highest common factor.",
  minutes: 55,
  teaches: [
    { id: "alg.expand", title: "Expanding brackets: one bracket, then two" },
    { id: "alg.factorise", title: "Factorising: taking out the highest common factor" },
  ],
  requires: ["alg.expressions", "alg.like-terms", "num.laws"],
  revisits: [
    "num.gcd",
    "num.prime-factorisation",
    "num.negative-multiplication",
    "num.sign-proof",
    "num.divisibility",
    "py.while",
    "py.tracing",
  ],
});
