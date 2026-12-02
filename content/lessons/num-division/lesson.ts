import { defineLesson } from "@/content/types";

export const lesson = defineLesson({
  id: "num-division",
  title: "Division with remainders",
  dek: "Every whole-number division leaves a quotient and a remainder, exactly one pair of them. From that one fact come divisibility tests, clock arithmetic and the reason Python's // rounds down.",
  minutes: 55,
  teaches: [
    {
      id: "num.division-algorithm",
      title: "Quotient and remainder: a = qb + r with 0 ≤ r < b",
    },
    {
      id: "num.divisibility",
      title: "Divisibility, and the digit tests for 3 and 9",
    },
    { id: "num.modular", title: "Clock arithmetic: working modulo n" },
  ],
  requires: ["num.laws", "num.integers", "py.operators"],
  revisits: [
    "num.sign-proof",
    "num.negative-multiplication",
    "num.place-value",
    "py.variables",
  ],
  questions: [
    { id: "div-recall", kind: "number" },
    { id: "div-remainder", kind: "number" },
    { id: "div-negative", kind: "number" },
    {
      id: "div-python",
      kind: "output",
      code: "print(-7 // 2, -7 % 2)\nprint(divmod(100, 7))\n",
    },
    {
      id: "div-identity",
      kind: "choice",
      options: [
        "`a == (a // b) * b + a % b`",
        "`a == (a % b) * b + a // b`",
        "`a // b == a / b`",
        "`a % b == a - b`",
      ],
    },
    { id: "div-digit-sum", kind: "number" },
    { id: "div-missing-digit", kind: "number" },
    { id: "div-clock", kind: "number" },
    { id: "div-last-digit", kind: "number" },
  ],
});
