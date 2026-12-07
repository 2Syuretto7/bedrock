import { defineLesson } from "@/content/types";

export const lesson = defineLesson({
  id: "cnt-product",
  title: "Counting choices",
  dek: "Count without listing: multiply when choices are made one after another, add when the cases cannot overlap, and count what is left out when that is easier, for codes, plates, menus and bit patterns.",
  minutes: 45,
  teaches: [
    {
      id: "count.product-rule",
      title:
        "The product rule: a choice in a ways followed by one in b ways, however the first went, makes a × b ways; k choices from n each make nᵏ",
    },
    {
      id: "count.sum-rule",
      title:
        "The sum rule: when the cases cannot overlap, the count is the sum of their counts, and what has a property is the total less what has not",
    },
  ],
  requires: ["ex.laws", "num.place-value"],
  revisits: [
    "num.binary",
    "num.bit-patterns",
    "num.hex",
    "num.divisibility",
    "num.prime-factorisation",
    "ex.zero-negative",
    "seq.geometric-sum",
  ],
  links: [
    {
      type: "applies",
      from: "num.bit-patterns",
      to: "count.product-rule",
      note: "An n-bit pattern is n choices of 0 or 1 made one after another, so there are 2ⁿ of them: the product rule with every factor 2.",
    },
    {
      type: "applies",
      from: "seq.geometric-sum",
      to: "count.sum-rule",
      note: "Words of 1 to k letters from n are counted length by length and added, n + n² + ⋯ + nᵏ, which is a geometric series.",
    },
    {
      type: "applies",
      from: "count.product-rule",
      to: "ex.zero-negative",
      note: "There is exactly one way to make no choices at all, so k = 0 choices from n make n⁰ = 1, as the rule for a zero power says.",
    },
  ],
});
