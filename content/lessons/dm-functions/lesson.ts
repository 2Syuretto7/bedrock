import { defineLesson } from "@/content/types";

export const lesson = defineLesson({
  id: "dm-functions",
  title: "Functions between sets",
  dek: "A function as mathematics defines it, one output in its codomain for each input in its domain, with its image, its preimages and composition. Which functions miss nothing, which never send two inputs to one place, and which can be undone. Then the pigeonhole principle, which proves that some two things must collide, however they are arranged.",
  minutes: 55,
  teaches: [
    { id: "dm.functions", title: "Functions: domain, codomain and image, and composition" },
    { id: "dm.injective-surjective", title: "Injective, surjective and bijective functions, and inverses" },
    { id: "dm.pigeonhole", title: "The pigeonhole principle, and proofs with it" },
  ],
  requires: ["dm.sets", "dm.set-operations", "dm.products-power-sets", "fn.function", "fn.composition", "fn.inverse"],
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
      from: "fn.inverse",
      to: "dm.injective-surjective",
      note: "Undoing a function, as solving y = f(x) for x did, is possible exactly when the function is a bijection: injective, so the answer is unique, and surjective, so there is always one.",
    },
    {
      type: "applies",
      from: "dm.injective-surjective",
      to: "dm.pigeonhole",
      note: "The pigeonhole principle is the statement that no function from a larger finite set to a smaller one is injective.",
    },
  ],
});
