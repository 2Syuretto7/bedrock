import { defineLesson } from "@/content/types";

export const lesson = defineLesson({
  id: "dm-cardinality",
  title: "Sizes of infinite sets",
  dek: "Two sets are the same size when a bijection pairs them off. By that test the even numbers, the integers, the pairs of natural numbers and the fractions are all exactly as many as the natural numbers, while Cantor's diagonal argument shows that the real numbers, and the subsets of ℕ, are more: no list can hold them all.",
  minutes: 50,
  teaches: [
    { id: "dm.countable", title: "Countable sets: ℕ, ℤ and ℚ have the same size, by bijections" },
    { id: "dm.diagonal", title: "Cantor's diagonal argument: ℝ and the power set of ℕ are uncountable" },
  ],
  requires: ["dm.injective-surjective", "dm.products-power-sets", "dm.functions"],
  revisits: [
    "dm.sets",
    "dm.pigeonhole",
    "logic.proof-methods",
    "num.fractions",
    "num.binary",
    "num.recurring-decimals",
  ],
  links: [
    {
      type: "applies",
      from: "dm.injective-surjective",
      to: "dm.countable",
      note: "Counting an infinite set means pairing it with ℕ by a bijection, as counting a finite one pairs it with 1 to n.",
    },
    {
      type: "contrasts",
      from: "dm.pigeonhole",
      to: "dm.countable",
      note: "A finite set is never the same size as a part of itself, by the pigeonhole principle; ℕ is the same size as the even numbers, a part of itself.",
    },
    {
      type: "contrasts",
      from: "dm.countable",
      to: "dm.diagonal",
      note: "A countable set can be listed, one element at each place; the diagonal argument builds, from any list of sequences, a sequence the list misses.",
    },
  ],
});
