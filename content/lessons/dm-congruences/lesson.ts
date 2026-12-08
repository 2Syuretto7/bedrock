import { defineLesson } from "@/content/types";

export const lesson = defineLesson({
  id: "dm-congruences",
  title: "Bézout and congruences",
  dek: "Euclid's algorithm run backwards writes the greatest common divisor of two numbers as a combination of them, and that one fact settles which numbers can be divided by in arithmetic with remainders. Congruences make that arithmetic exact: when it may be reduced at every step, when a number has an inverse, and how to solve ax ≡ b.",
  minutes: 55,
  teaches: [
    {
      id: "dm.bezout",
      title:
        "Bézout's identity: the extended Euclidean algorithm, the greatest common divisor as the smallest positive combination ax + by, coprime exactly when 1 is a combination, and Euclid's lemma",
    },
    {
      id: "dm.congruences",
      title:
        "Congruences: a ≡ b (mod n) as an equivalence relation, adding and multiplying congruences, inverses modulo n exactly when gcd(a, n) = 1, and solving ax ≡ b (mod n)",
    },
  ],
  requires: ["num.gcd", "num.modular", "dm.relations", "dm.strong-induction"],
  revisits: ["dm.functions", "dm.induction", "num.prime-factorisation", "num.division-algorithm", "py.builtins"],
  links: [
    {
      type: "formalises",
      from: "num.modular",
      to: "dm.congruences",
      note: "Clock arithmetic becomes exact as congruence: a ≡ b (mod n) when n divides a − b, an equivalence relation whose classes are the numbers on the clock.",
    },
    {
      type: "applies",
      from: "dm.strong-induction",
      to: "dm.bezout",
      note: "Euclid's algorithm calls itself on a smaller pair, so a strong induction on the smaller number proves that every greatest common divisor it finds is a combination of the two numbers.",
    },
    {
      type: "applies",
      from: "dm.bezout",
      to: "dm.congruences",
      note: "An inverse of a modulo n is the x of a combination ax + ny = 1, so the extended algorithm that finds Bézout's coefficients also finds inverses.",
    },
  ],
});
