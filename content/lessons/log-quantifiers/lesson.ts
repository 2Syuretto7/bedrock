import { defineLesson } from "@/content/types";

export const lesson = defineLesson({
  id: "log-quantifiers",
  title: "For all and there exists",
  dek: "Say “every” and “some” exactly with ∀ and ∃ over a domain, and check them with Python's all and any. Negate them by swapping each quantifier the not passes, and put two of them in a row, where ∀x ∃y and ∃y ∀x say different things.",
  minutes: 55,
  teaches: [
    {
      id: "logic.quantifiers",
      title:
        "∀ and ∃ over a domain: one counterexample refutes ∀, one example proves ∃, and Python's all and any check them over a finite range",
    },
    {
      id: "logic.quantifier-negation",
      title: "Negating quantified sentences: ¬∀x P(x) is ∃x ¬P(x), and ¬∃x P(x) is ∀x ¬P(x)",
    },
    { id: "logic.nested-quantifiers", title: "Nested quantifiers: why ∀x ∃y differs from ∃y ∀x" },
  ],
  requires: ["logic.connectives", "logic.conditionals", "logic.equivalence", "py.comprehensions"],
  revisits: ["logic.fitch-basics", "logic.truth-tables", "num.divisibility", "num.primes"],
  links: [
    {
      type: "formalises",
      from: "py.comprehensions",
      to: "logic.quantifiers",
      note: "The functions all() and any(), given a comprehension, check every value or some value of a finite range; ∀ and ∃ say the same over any domain, the infinitely many whole numbers included, which no loop can run through.",
    },
    {
      type: "applies",
      from: "logic.equivalence",
      to: "logic.quantifier-negation",
      note: "Once a not has passed the quantifiers, De Morgan's laws and ¬(P → Q) ≡ P ∧ ¬Q carry it the rest of the way in: ¬∀x (P(x) → Q(x)) is ∃x (P(x) ∧ ¬Q(x)).",
    },
  ],
});
