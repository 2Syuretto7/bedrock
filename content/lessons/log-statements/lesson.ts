import { defineLesson } from "@/content/types";

export const lesson = defineLesson({
  id: "log-statements",
  title: "Statements and truth tables",
  dek: "Say exactly what not, and, or, if and if and only if mean; write sentences with letters and the connectives ¬ ∧ ∨ → ↔; and work out a sentence's truth in every case at once with a truth table, one row for each way its letters can be true or false.",
  minutes: 50,
  teaches: [
    {
      id: "logic.connectives",
      title:
        "Statements and the five connectives: ¬ not, ∧ and, ∨ or (true when either or both are), → if … then (false only when the first is true and the second false), ↔ if and only if, and writing English sentences with them",
    },
    {
      id: "logic.truth-tables",
      title:
        "Truth tables: a row for each way the letters can be true or false, 2ⁿ rows for n letters, built a column at a time from the smallest parts; tautologies, true in every row, and contradictions, true in none",
    },
  ],
  requires: ["count.product-rule"],
  revisits: ["prob.union", "count.combinations", "count.sum-rule"],
  links: [
    {
      type: "formalises",
      from: "py.boolean-logic",
      to: "logic.connectives",
      note: "Python's not, and and or are the connectives ¬, ∧ and ∨, and a condition in an if is a sentence whose truth Python works out from its parts.",
    },
    {
      type: "applies",
      from: "count.product-rule",
      to: "logic.truth-tables",
      note: "Each letter is true or false, two choices apiece, so by the product rule n letters can be set in 2ⁿ ways, and the table has a row for each.",
    },
    {
      type: "applies",
      from: "count.combinations",
      to: "logic.truth-tables",
      note: "The rows of a table on n letters in which exactly k of them are true number n choose k, one for each way of choosing which k.",
    },
  ],
});
