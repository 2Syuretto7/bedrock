import { defineLesson } from "@/content/types";

export const lesson = defineLesson({
  id: "ex-roots",
  title: "Roots and fractional powers",
  dek: "Undo a power with a root, keep a root that is not whole exactly as a surd in its simplest form, and let the laws of indices decide what an index such as 1/2 or 2/3 must mean.",
  minutes: 50,
  teaches: [
    { id: "ex.roots", title: "Square roots, cube roots and surds: √(ab) = √a × √b, and surds in their simplest form" },
    { id: "ex.fractional", title: "Fractional indices: a^(1/n) is the nth root of a, and a^(m/n) its mth power" },
  ],
  requires: ["ex.laws", "ex.zero-negative", "num.prime-factorisation", "alg.expand"],
  revisits: ["num.primes", "num.fraction-multiply", "alg.like-terms", "num.negative-multiplication"],
  links: [
    {
      type: "applies",
      from: "ex.laws",
      to: "ex.fractional",
      note: "The law (aᵐ)ⁿ = aᵐⁿ is what decides a^(1/n): raised to the power n it must give a¹ = a, so it is the nth root of a.",
    },
    {
      type: "applies",
      from: "fn.inverse",
      to: "ex.roots",
      note: "On the numbers from 0 up, the square root is the inverse of squaring: each undoes the other.",
    },
  ],
});
