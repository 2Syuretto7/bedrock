import { defineLesson } from "@/content/types";

export const lesson = defineLesson({
  id: "dm-functions",
  title: "Functions and relations",
  dek: "A function as mathematics defines it, one output in its codomain for each input in its domain: which functions miss nothing, which never send two inputs to one place, and which can be undone. Then the pigeonhole principle, and relations, with the equivalence relations that split a set into classes and the partial orders that rank it.",
  minutes: 55,
  teaches: [
    {
      id: "dm.functions",
      title:
        "Functions between sets: domain, codomain and image; injective, surjective and bijective; composition and inverses; and the pigeonhole principle",
    },
    {
      id: "dm.relations",
      title:
        "Relations on a set: reflexive, symmetric and transitive; equivalence relations, whose classes split the set into parts; and partial orders",
    },
  ],
  requires: ["dm.sets", "dm.set-operations", "fn.function", "fn.composition", "fn.inverse"],
  revisits: [
    "py.first-class",
    "py.dicts",
    "count.permutations",
    "num.modular",
    "logic.quantifiers",
    "logic.quantifier-negation",
  ],
  links: [
    {
      type: "formalises",
      from: "fn.function",
      to: "dm.functions",
      note: "A function as a rule for working out an output becomes exact as a set of pairs, one for each element of a stated domain, with a stated codomain to land in.",
    },
    {
      type: "formalises",
      from: "num.modular",
      to: "dm.relations",
      note: "Clock arithmetic is the equivalence relation of having the same remainder: each number on the clock is a class of integers.",
    },
    {
      type: "contrasts",
      from: "dm.functions",
      to: "dm.relations",
      note: "Both are sets of pairs; a function pairs each element of its domain with exactly one output, while a relation may pair an element with many others or with none.",
    },
  ],
});
