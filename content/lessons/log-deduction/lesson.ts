import { defineLesson } from "@/content/types";

export const lesson = defineLesson({
  id: "log-deduction",
  title: "Proofs line by line",
  dek: "Prove that a conclusion follows by a chain of small steps, each a rule that a computer can check on its own: rules that take sentences apart and build them, then subproofs that assume something for a while, to prove an if, a not or a case at a time.",
  minutes: 60,
  teaches: [
    {
      id: "logic.fitch-basics",
      title:
        "Fitch proofs: numbered lines, each a sentence with the rule that allows it and the lines it cites; premises first; the rules that take a sentence apart or build one, ∧I, ∧E, ∨I, →E, ↔E, ¬E and explosion, and the shortcuts MT, DS, DNE and DeM",
    },
    {
      id: "logic.fitch-subproofs",
      title:
        "Subproofs: an assumption opens one, and a rule closes it: →I for an if, ¬I for a not, IP for proof by contradiction, ∨E for proof by cases, ↔I for both ways, and the shortcut LEM; a closed subproof is cited only as a whole; and finding a proof by working back from the goal",
    },
  ],
  requires: ["logic.validity", "logic.argument-forms"],
  revisits: ["logic.connectives", "logic.equivalence", "logic.conditionals"],
  links: [
    {
      type: "formalises",
      from: "logic.argument-forms",
      to: "logic.fitch-basics",
      note: "Each valid form becomes a rule a proof can cite: modus ponens is →E, and modus tollens and disjunctive syllogism are shortcuts built from the basic rules.",
    },
    {
      type: "contrasts",
      from: "logic.truth-tables",
      to: "logic.fitch-basics",
      note: "A truth table checks every row and doubles with each letter; a proof checks only its own lines, so a short proof stays short however many letters it mentions.",
    },
    {
      type: "contrasts",
      from: "py.scope",
      to: "logic.fitch-subproofs",
      note: "Both keep names in a box: a function's local variables vanish when it returns, and a subproof's lines cannot be cited one by one once it closes; but a closed subproof leaves a result behind, cited as a whole.",
    },
  ],
});
