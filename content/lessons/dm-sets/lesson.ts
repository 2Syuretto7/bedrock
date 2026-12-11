import { defineLesson } from "@/content/types";

export const lesson = defineLesson({
  id: "dm-sets",
  title: "Sets",
  dek: "The language the rest of mathematics is written in: sets written by listing and by a rule, subsets, and equality proved by double inclusion; union, intersection, difference and complement, with De Morgan's laws and inclusion–exclusion; and the products and power sets built from sets, with how many elements each has.",
  minutes: 55,
  teaches: [
    { id: "dm.sets", title: "Sets: elements, set-builder notation, subsets, and equality by double inclusion" },
    { id: "dm.set-operations", title: "Union, intersection, difference and complement, and De Morgan's laws" },
    { id: "dm.products-power-sets", title: "Cartesian products and power sets, and counting them" },
  ],
  requires: ["py.sets", "logic.quantifiers", "logic.proof-methods", "logic.equivalence"],
  revisits: ["count.product-rule", "count.sum-rule", "count.combinations", "prob.union", "logic.connectives"],
  links: [
    {
      type: "formalises",
      from: "py.sets",
      to: "dm.sets",
      note: "Python's sets are finite and hold only hashable values, so a set inside a set must be a frozenset; mathematics' sets may be infinite, may hold other sets without needing frozenset, and come with definitions that proofs can use.",
    },
    {
      type: "applies",
      from: "logic.equivalence",
      to: "dm.set-operations",
      note: "Each law of sets is a logical equivalence read element by element: De Morgan's laws for sets are De Morgan's laws for not, and and or.",
    },
    {
      type: "applies",
      from: "dm.set-operations",
      to: "prob.union",
      note: "P(A or B) = P(A) + P(B) − P(A and B) is inclusion–exclusion on the sets of outcomes, each count divided by the number of outcomes.",
    },
    {
      type: "formalises",
      from: "count.product-rule",
      to: "dm.products-power-sets",
      note: "The product rule counts the elements of a Cartesian product, and deciding in or out for each element is the product rule that counts the 2ⁿ subsets of a set.",
    },
  ],
});
