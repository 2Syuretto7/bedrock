import { defineLesson } from "@/content/types";

export const lesson = defineLesson({
  id: "dm-relations",
  title: "Relations",
  dek: "A relation on a set says which elements go with which: less than, divides, has the same remainder as, must come before. The properties a relation can have, the equivalence relations that split a set into classes of things that count as the same, and the partial orders that rank a set, with their Hasse diagrams and the orders that respect them.",
  minutes: 55,
  teaches: [
    { id: "dm.relations", title: "Relations on a set: reflexive, symmetric and transitive" },
    { id: "dm.equivalence-classes", title: "Equivalence relations and the classes that partition a set" },
    { id: "dm.partial-orders", title: "Partial orders: divisibility, subsets, and Hasse diagrams" },
  ],
  requires: ["dm.sets", "dm.products-power-sets", "dm.functions"],
  revisits: [
    "dm.injective-surjective",
    "dm.set-operations",
    "num.modular",
    "num.divisibility",
    "py.dicts",
    "logic.quantifiers",
  ],
  links: [
    {
      type: "formalises",
      from: "num.modular",
      to: "dm.equivalence-classes",
      note: "Clock arithmetic is the equivalence relation of having the same remainder: each number on the clock is a class of integers.",
    },
    {
      type: "contrasts",
      from: "dm.functions",
      to: "dm.relations",
      note: "Both are sets of pairs; a function pairs each element of its domain with exactly one output, while a relation may pair an element with many others or with none.",
    },
    {
      type: "contrasts",
      from: "dm.equivalence-classes",
      to: "dm.partial-orders",
      note: "Both are reflexive and transitive; an equivalence relation is symmetric, so it groups elements as the same, while a partial order is antisymmetric, so it ranks them.",
    },
  ],
});
