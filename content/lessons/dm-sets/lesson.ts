import { defineLesson } from "@/content/types";

export const lesson = defineLesson({
  id: "dm-sets",
  title: "Sets",
  dek: "The language the rest of mathematics is written in: sets written by listing and by a rule, subsets and equality proved by double inclusion, the 2ⁿ subsets of an n-element set, and union, intersection, difference and complement with De Morgan's laws, the product of two sets and inclusion–exclusion.",
  minutes: 55,
  teaches: [
    {
      id: "dm.sets",
      title:
        "Sets: elements, listing and set-builder notation, the empty set, subsets and equality by double inclusion, cardinality, and the 2ⁿ subsets in a power set",
    },
    {
      id: "dm.set-operations",
      title:
        "Operations on sets: union, intersection, difference and complement, De Morgan's laws for sets, the Cartesian product, and inclusion–exclusion",
    },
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
  ],
});
