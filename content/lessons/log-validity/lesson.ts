import { defineLesson } from "@/content/types";

export const lesson = defineLesson({
  id: "log-validity",
  title: "Valid arguments",
  dek: "Say when premises force a conclusion: when no row of the truth table makes every premise true and the conclusion false. Learn the forms that always work, modus ponens, modus tollens and their kin, the two fallacies that look like them, and how to set out an argument with its hidden premises and object to it.",
  minutes: 55,
  teaches: [
    {
      id: "logic.validity",
      title:
        "Validity: an argument is valid when every row of the truth table that makes all its premises true makes its conclusion true; a row with true premises and a false conclusion is a counterexample; validity is a matter of form, and a sound argument is a valid one with true premises",
    },
    {
      id: "logic.argument-forms",
      title:
        "Argument forms: modus ponens, modus tollens, disjunctive syllogism, the chain of ifs and proof by cases, the fallacies of affirming the consequent and denying the antecedent; setting out an argument with numbered premises and its hidden premises, and objecting to a premise or an inference with a reply",
    },
  ],
  requires: ["logic.conditionals", "logic.truth-tables"],
  revisits: ["logic.connectives", "logic.equivalence", "prob.independence"],
  links: [
    {
      type: "applies",
      from: "logic.truth-tables",
      to: "logic.validity",
      note: "Validity is settled by a truth table: find the rows where every premise is true, and check that the conclusion is true in each.",
    },
    {
      type: "contrasts",
      from: "logic.conditionals",
      to: "logic.argument-forms",
      note: "Affirming the consequent treats P → Q as if it were its converse: from Q it concludes P, which only Q → P would allow.",
    },
    {
      type: "applies",
      from: "prob.independence",
      to: "logic.argument-forms",
      note: "The gambler's argument that tails is due after a run of heads rests on a hidden premise, that tosses make up for each other, and independence is what denies it.",
    },
  ],
});
