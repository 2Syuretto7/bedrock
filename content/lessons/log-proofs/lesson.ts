import { defineLesson } from "@/content/types";

export const lesson = defineLesson({
  id: "log-proofs",
  title: "Proofs in words",
  dek: "Prove statements about every whole number at once: directly from an arbitrary element, through the contrapositive, by contradiction, as for √2 and Euclid's endless primes, and by cases that cover everything, and disprove them with one counterexample.",
  minutes: 60,
  teaches: [
    {
      id: "logic.proof-methods",
      title: "Direct proof from an arbitrary element, and proving the contrapositive",
    },
    { id: "logic.contradiction", title: "Proof by contradiction: √2 is irrational and the primes never end" },
    { id: "logic.cases", title: "Proof by cases, and disproof by a counterexample" },
  ],
  requires: ["logic.fitch-subproofs", "logic.conditionals", "logic.quantifiers", "logic.quantifier-negation"],
  revisits: [
    "logic.fitch-basics",
    "logic.nested-quantifiers",
    "prob.independence",
    "prob.total-probability",
    "num.divisibility",
    "num.equivalent-fractions",
    "num.fractions",
    "num.modular",
    "num.primes",
    "num.prime-factorisation",
  ],
  links: [
    {
      type: "applies",
      from: "logic.fitch-subproofs",
      to: "logic.proof-methods",
      note: "A direct proof of an if is →I written in words, with an arbitrary element in place of a letter.",
    },
    {
      type: "applies",
      from: "logic.fitch-subproofs",
      to: "logic.contradiction",
      note: "Proof by contradiction is ¬I or IP in words: assume the negation, reach a contradiction, and close the subproof.",
    },
    {
      type: "applies",
      from: "logic.fitch-subproofs",
      to: "logic.cases",
      note: "Proof by cases is ∨E in words: cases that cover every possibility, and the same conclusion reached in each.",
    },
    {
      type: "applies",
      from: "logic.quantifier-negation",
      to: "logic.cases",
      note: "A counterexample disproves a ∀ because ¬∀x P(x) is ∃x ¬P(x): one x without P is all the negation needs.",
    },
    {
      type: "applies",
      from: "logic.conditionals",
      to: "logic.proof-methods",
      note: "Proving the contrapositive works because a conditional and its contrapositive are equivalent, while its converse is not.",
    },
  ],
});
