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
});
