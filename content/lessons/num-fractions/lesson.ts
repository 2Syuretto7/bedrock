import { defineLesson } from "@/content/types";

export const lesson = defineLesson({
  id: "num-fractions",
  title: "Fractions: equal shares",
  dek: "A fraction is a division waiting to happen. Write the same amount in many ways, find its simplest form with the gcd, and compare fractions with the lowest common multiple.",
  minutes: 50,
  teaches: [
    { id: "num.fractions", title: "A fraction is a division: numerator over denominator" },
    { id: "num.equivalent-fractions", title: "Equivalent fractions, and simplest form with the gcd" },
    { id: "num.lcm", title: "The lowest common multiple, and comparing fractions" },
  ],
  requires: ["num.gcd", "num.division-algorithm", "num.prime-factorisation"],
  revisits: ["num.scientific-notation", "num.estimation", "num.number-line", "num.divisibility", "py.comparisons"],
  questions: [
    { id: "fr-recall", kind: "number" },
    { id: "fr-share", kind: "expression" },
    { id: "fr-improper", kind: "choice", options: ["3 and 2/5", "2 and 3/5", "3 and 1/5", "5 and 2/3"] },
    { id: "fr-missing", kind: "number" },
    { id: "fr-simplify", kind: "expression" },
    { id: "fr-coprime", kind: "number" },
    { id: "fr-lcm", kind: "number" },
    { id: "fr-lcm-primes", kind: "number" },
    { id: "fr-compare", kind: "choice", options: ["5/8", "7/12", "They are equal"] },
    {
      id: "fr-order",
      kind: "choice",
      options: ["5/8, 2/3, 7/10", "2/3, 5/8, 7/10", "7/10, 2/3, 5/8", "5/8, 7/10, 2/3"],
    },
    {
      id: "fr-python",
      kind: "choice",
      options: ["`True`", "`False`"],
      code: "print(11 * 11 > 8 * 15)\n",
    },
  ],
});
