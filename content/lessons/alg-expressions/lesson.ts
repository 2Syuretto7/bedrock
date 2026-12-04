import { defineLesson } from "@/content/types";

export const lesson = defineLesson({
  id: "alg-expressions",
  title: "Expressions and like terms",
  dek: "Letters stand for numbers, so an expression is a calculation waiting for its values. Write one from words, put numbers in, and tidy it by collecting like terms, which gives your first proofs in algebra.",
  minutes: 50,
  teaches: [
    { id: "alg.expressions", title: "Expressions: letters for numbers, and substituting values" },
    { id: "alg.like-terms", title: "Collecting like terms to simplify an expression" },
  ],
  requires: ["num.laws", "num.order-of-operations", "num.negative-multiplication"],
  revisits: [
    "num.integers",
    "num.identities",
    "num.divisibility",
    "py.variables",
    "py.operators",
    "py.precedence",
    "py.comparisons",
  ],
  links: [
    {
      type: "contrasts",
      from: "py.assignment",
      to: "alg.expressions",
      note: "In Python, x = x + 1 makes x name a new value; in algebra a letter stands for one number throughout, so x = x + 1 is an equation with no solution.",
    },
  ],
  tries: [
    {
      id: "ex-try-minus",
      fileName: "square.py",
      code: "x = -3\nprint(x ** 2, -x ** 2, (-x) ** 2)\n",
    },
  ],
});
