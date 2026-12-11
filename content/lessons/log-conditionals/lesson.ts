import { defineLesson } from "@/content/types";

export const lesson = defineLesson({
  id: "log-conditionals",
  title: "If, only if and equivalence",
  dek: "Tell a conditional from its converse and its contrapositive; read only if, necessary, sufficient and unless as the conditionals they are; and show when two sentences say the same thing, with truth tables and the laws they prove, De Morgan's among them.",
  minutes: 50,
  teaches: [
    {
      id: "logic.conditionals",
      title:
        "Conditionals: P → Q beside its converse Q → P, its inverse ¬P → ¬Q and its contrapositive ¬Q → ¬P, which alone says the same; P only if Q, Q if P, Q is necessary for P and P is sufficient for Q all mean P → Q; and a conditional is false only where its if part holds and its then part fails",
    },
    {
      id: "logic.equivalence",
      title:
        "Equivalence: two sentences are equivalent when they have the same value in every row; double negation, De Morgan's laws, P → Q ≡ ¬P ∨ Q, ¬(P → Q) ≡ P ∧ ¬Q and distribution, and negating a sentence with them",
    },
  ],
  requires: ["logic.connectives", "logic.truth-tables"],
  revisits: ["prob.conditional", "prob.bayes", "num.divisibility", "num.prime-factorisation"],
  links: [
    {
      type: "contrasts",
      from: "prob.conditional",
      to: "logic.conditionals",
      note: "Swapping the two sides changes the meaning in both: P(A given B) can be near 1 while P(B given A) is small, just as P → Q can hold while its converse fails.",
    },
    {
      type: "contrasts",
      from: "py.if",
      to: "logic.conditionals",
      note: "Python's if is an instruction, to run a block when a condition is true; the logical if is a sentence, true or false, saying that one statement holds whenever another does.",
    },
    {
      type: "applies",
      from: "logic.truth-tables",
      to: "logic.equivalence",
      note: "Two sentences are equivalent exactly when their columns agree in every row, so a truth table settles any question of equivalence.",
    },
  ],
});
