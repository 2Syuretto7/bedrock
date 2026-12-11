import { defineLesson } from "@/content/types";

export const lesson = defineLesson({
  id: "dm-congruences",
  title: "Congruences",
  dek: "Arithmetic with remainders made exact. Congruence modulo n is an equivalence relation that respects adding and multiplying, so a calculation may be reduced at every step; a number can be divided by exactly when it is coprime to n; and Fermat's little theorem, with repeated squaring, makes huge powers modulo a prime quick to find.",
  minutes: 55,
  teaches: [
    { id: "dm.congruences", title: "a ≡ b (mod n): an equivalence relation that respects + and ×" },
    {
      id: "dm.modular-inverses",
      title: "Inverses mod n exactly when gcd(a, n) = 1, and solving ax ≡ b (mod n)",
    },
    { id: "dm.fermat", title: "Fermat's little theorem, and fast powers mod n by repeated squaring" },
  ],
  requires: ["num.modular", "dm.equivalence-classes", "dm.bezout", "dm.euclid-lemma"],
  revisits: [
    "dm.relations",
    "dm.injective-surjective",
    "dm.induction",
    "num.division-algorithm",
    "num.binary",
    "py.builtins",
  ],
  links: [
    {
      type: "formalises",
      from: "num.modular",
      to: "dm.congruences",
      note: "Clock arithmetic becomes exact as congruence: a ≡ b (mod n) when n divides a − b, an equivalence relation whose classes are the numbers on the clock.",
    },
    {
      type: "applies",
      from: "dm.bezout",
      to: "dm.modular-inverses",
      note: "An inverse of a modulo n is the x of a combination ax + ny = 1, so the extended algorithm that finds Bézout's coefficients also finds inverses.",
    },
    {
      type: "applies",
      from: "dm.modular-inverses",
      to: "dm.fermat",
      note: "Multiplying by a coprime a permutes the non-zero remainders modulo p, and multiplying them all together proves Fermat's little theorem.",
    },
    {
      type: "applies",
      from: "num.binary",
      to: "dm.fermat",
      note: "Repeated squaring reads the exponent in binary: one squaring for each digit, and one more multiplication for each 1.",
    },
  ],
});
