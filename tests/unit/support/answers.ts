/**
 * The answers a learner who knows it, or one who does not, would give to a
 * quick question, for the tests that answer questions.
 */
import type { Answer, AnswerKey } from "@/engine/assess/answers";
import { parseFormula } from "@/engine/assess/logic/formula";
import { column, entails, letters } from "@/engine/assess/logic/truth-table";

export function rightAnswer(key: AnswerKey): Answer {
  switch (key.kind) {
    case "number":
      return { kind: "number", text: String(key.value) };
    case "expression":
      return { kind: "expression", latex: key.expected };
    case "choice":
      return { kind: "choice", selected: key.correct };
    case "output":
      return { kind: "output", text: key.expected };
    case "word":
      return { kind: "word", text: key.expected };
    case "truth-table":
      return { kind: "truth-table", column: column(parseFormula(key.formula)) };
    case "validity": {
      const truth = entails(key.premises.map(parseFormula), parseFormula(key.conclusion));
      return truth.valid
        ? { kind: "validity", valid: true }
        : { kind: "validity", valid: false, counterexample: truth.counterexample };
    }
  }
}

export function wrongAnswer(key: AnswerKey): Answer {
  switch (key.kind) {
    case "number":
      return { kind: "number", text: String(key.value + 1000) };
    case "expression":
      return { kind: "expression", latex: "123456" };
    case "choice":
      return { kind: "choice", selected: (key.correct + 1) % key.options };
    case "output":
      return { kind: "output", text: "not what it prints" };
    case "word":
      return { kind: "word", text: "not the word" };
    case "truth-table":
      return { kind: "truth-table", column: column(parseFormula(key.formula)).map((v) => !v) };
    case "validity": {
      const premises = key.premises.map(parseFormula);
      const conclusion = parseFormula(key.conclusion);
      const valid = entails(premises, conclusion).valid;
      // The wrong verdict; an invalid one with every letter true as its row.
      return valid
        ? {
            kind: "validity",
            valid: false,
            counterexample: Object.fromEntries(letters(...premises, conclusion).map((n) => [n, true])),
          }
        : { kind: "validity", valid: true };
    }
  }
}
