import { defineLesson } from "@/content/types";

export const lesson = defineLesson({
  id: "log-proofs",
  title: "For all, there exists, and proof",
  dek: "Say “every” and “some” exactly with ∀ and ∃, negate them and put them in order, then prove things about every whole number at once: directly, through the contrapositive, by contradiction and by cases, and disprove them with one counterexample.",
  minutes: 65,
  teaches: [
    {
      id: "logic.quantifiers",
      title:
        "Quantifiers: ∀ for every and ∃ for some, over a domain; one counterexample refutes ∀ and one example proves ∃; negating swaps them, so ¬∀x P(x) is ∃x ¬P(x); their order matters; and Python's all and any check them over a finite range",
    },
    {
      id: "logic.proof-methods",
      title:
        "Methods of proof in words: a direct proof from an arbitrary element, proving the contrapositive, proof by contradiction, proof by cases, and disproof by a counterexample",
    },
  ],
  requires: ["logic.fitch-subproofs", "py.comprehensions"],
  revisits: [
    "logic.fitch-basics",
    "prob.independence",
    "prob.total-probability",
    "num.divisibility",
    "num.equivalent-fractions",
    "num.modular",
    "num.primes",
  ],
  links: [
    {
      type: "formalises",
      from: "py.comprehensions",
      to: "logic.quantifiers",
      note: "The functions all() and any(), given a comprehension, check every value or some value of a finite range; ∀ and ∃ say the same over any domain, the infinitely many whole numbers included, which no loop can run through.",
    },
    {
      type: "applies",
      from: "logic.fitch-subproofs",
      to: "logic.proof-methods",
      note: "Each method in words is a subproof rule: a direct proof of an if is →I, proof by contradiction is ¬I or IP, and proof by cases is ∨E.",
    },
    {
      type: "applies",
      from: "logic.conditionals",
      to: "logic.proof-methods",
      note: "Proving the contrapositive works because a conditional and its contrapositive are equivalent, while its converse is not.",
    },
  ],
});
