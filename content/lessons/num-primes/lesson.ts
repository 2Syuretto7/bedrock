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
  questions: [
    { id: "pr-recall", kind: "number" },
    { id: "pr-which-prime", kind: "choice", options: ["51", "57", "61", "91"] },
    { id: "pr-test-limit", kind: "number" },
    { id: "pr-largest-factor", kind: "number" },
    { id: "pr-divisors", kind: "number" },
    { id: "pr-euclid-number", kind: "number" },
    { id: "pr-gcd", kind: "number" },
    {
      id: "pr-why-euclid",
      kind: "choice",
      options: [
        "Because r is smaller than b",
        "Because r = a − qb, so a number that divides two of a, b and r also divides the third",
        "Because a and b are both even",
        "Because r is always a prime",
      ],
    },
    { id: "pr-ratio", kind: "number" },
    {
      id: "pr-python",
      kind: "output",
      code: "print(1071 % 462)\nprint(462 % 147)\nprint(147 % 21)\n",
    },
  ],
});
