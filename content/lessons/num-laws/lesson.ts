import { defineLesson } from "@/content/types";

export const lesson = defineLesson({
  id: "num-laws",
  title: "The laws of arithmetic",
  dek: "The handful of rules every calculation obeys, the mental arithmetic they allow, and your first proof: why a minus times a minus must be a plus.",
  minutes: 55,
  teaches: [
    {
      id: "num.laws",
      title: "The commutative, associative and distributive laws",
    },
    { id: "num.identities", title: "Zero, one and opposites" },
    {
      id: "num.order-of-operations",
      title: "Order of operations as a convention",
    },
    {
      id: "num.sign-proof",
      title: "A proof that a negative times a negative is positive",
    },
  ],
  requires: ["num.integers", "num.negative-multiplication", "py.precedence"],
  revisits: ["num.number-line", "py.int-float"],
  tries: [
    {
      id: "laws-try-float",
      fileName: "order.py",
      code: "print((0.1 + 0.2) + 0.3)\nprint(0.1 + (0.2 + 0.3))\n",
    },
  ],
  questions: [
    { id: "laws-recall", kind: "number" },
    { id: "laws-99", kind: "number" },
    { id: "laws-25", kind: "number" },
    { id: "laws-expand", kind: "expression" },
    {
      id: "laws-which-law",
      kind: "choice",
      options: [
        "The commutative law",
        "The associative law",
        "The distributive law",
        "Zero times anything is zero",
      ],
    },
    { id: "laws-order", kind: "number" },
    { id: "laws-squares", kind: "number" },
    {
      id: "laws-associative",
      kind: "choice",
      options: [
        "Subtraction",
        "Division",
        "Multiplication",
        "Raising to a power",
      ],
    },
    {
      id: "laws-python",
      kind: "output",
      code: "print(8 - 4 - 2)\nprint(2 ** 3 ** 2)\nprint((2 ** 3) ** 2)\nprint(100 / 10 / 5)\n",
    },
  ],
});
