import { defineLesson } from "@/content/types";

export const lesson = defineLesson({
  id: "cnt-arrange",
  title: "Arrangements",
  dek: "Count the ways to put things in order: n! for all of them, n!/(n − k)! for the first k places, with 0! = 1, and fewer when some of the things are alike, by dividing out the orders that look the same.",
  minutes: 45,
  teaches: [
    {
      id: "count.factorial",
      title:
        "Factorials: n different things can be put in order in n! = n × (n − 1) × ⋯ × 1 ways, with n! = n × (n − 1)! and 0! = 1",
    },
    {
      id: "count.permutations",
      title:
        "Permutations: the first k places filled in order from n different things in n!/(n − k)! ways, and arrangements of things some of which are alike",
    },
  ],
  requires: ["count.product-rule", "count.sum-rule"],
  revisits: ["seq.recurrence", "num.prime-factorisation", "num.scientific-notation", "ex.laws", "num.divisibility"],
  links: [
    {
      type: "applies",
      from: "seq.recurrence",
      to: "count.factorial",
      note: "Factorials are a recurrence: n! = n × (n − 1)! with 0! = 1, so each is made from the one before it.",
    },
    {
      type: "applies",
      from: "count.product-rule",
      to: "count.permutations",
      note: "Filling k places one at a time, with one thing fewer to choose from at each, is the product rule: n × (n − 1) × ⋯ × (n − k + 1).",
    },
    {
      type: "applies",
      from: "num.prime-factorisation",
      to: "count.factorial",
      note: "The zeros at the end of n! count the 10s in it, and each 10 needs a 5, so they count the 5s in the prime factorisation of n!.",
    },
  ],
});
