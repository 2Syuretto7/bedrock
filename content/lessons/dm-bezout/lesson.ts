import { defineLesson } from "@/content/types";

export const lesson = defineLesson({
  id: "dm-bezout",
  title: "Bézout's identity",
  dek: "Euclid's algorithm run backwards writes the greatest common divisor of two numbers as a combination of them. That one fact gives Euclid's lemma, that a prime dividing a product divides one of its factors, and with it the proof that every number factorises into primes in only one way.",
  minutes: 50,
  teaches: [
    { id: "dm.bezout", title: "The extended Euclidean algorithm and Bézout's identity, gcd as ax + by" },
    { id: "dm.euclid-lemma", title: "Euclid's lemma, and the proof that prime factorisation is unique" },
  ],
  requires: ["num.gcd", "dm.strong-induction", "num.division-algorithm"],
  revisits: [
    "num.prime-factorisation",
    "num.lcm",
    "num.primes",
    "dm.induction",
    "dm.linear-recurrences",
    "logic.proof-methods",
  ],
  links: [
    {
      type: "applies",
      from: "dm.strong-induction",
      to: "dm.bezout",
      note: "Euclid's algorithm calls itself on a smaller pair, so a strong induction on the smaller number proves that every greatest common divisor it finds is a combination of the two numbers.",
    },
    {
      type: "formalises",
      from: "num.prime-factorisation",
      to: "dm.euclid-lemma",
      note: "Factor trees always end in the same primes; Euclid's lemma is the reason, and the proof that the factorisation is unique rests on it.",
    },
    {
      type: "applies",
      from: "dm.bezout",
      to: "dm.euclid-lemma",
      note: "Euclid's lemma multiplies a combination nx + ay = 1 by b, so Bézout's identity is the whole of its proof.",
    },
  ],
});
