import { defineLesson } from "@/content/types";

export const lesson = defineLesson({
  id: "num-primes",
  title: "Primes and the greatest common divisor",
  dek: "The numbers every whole number is built from, the proof that they never run out, and Euclid's algorithm for the greatest common divisor: more than 2,000 years old and still one of the fastest ever found.",
  minutes: 55,
  teaches: [
    {
      id: "num.primes",
      title: "Prime numbers, and testing whether a number is prime",
    },
    {
      id: "num.prime-factorisation",
      title: "Every whole number is a product of primes in exactly one way",
    },
    {
      id: "num.gcd",
      title: "The greatest common divisor and Euclid's algorithm",
    },
  ],
  requires: ["num.divisibility", "num.division-algorithm", "num.laws"],
  revisits: [
    "num.identities",
    "num.modular",
    "num.order-of-operations",
    "py.operators",
  ],
});
