/**
 * Logic questions in plain text, for the tutor, the worked examples and the
 * answer a solved question shows: a sentence as printed, an argument with
 * its premises numbered, a truth table, and a Fitch proof line by line.
 */
import type { ProofLine } from "./fitch";
import { parseFormula, printFormula } from "./formula";
import { column, entails, letters, rows } from "./truth-table";

/** A sentence as Bedrock prints it, or as typed if it cannot be read. */
export function pretty(sentence: string): string {
  try {
    return printFormula(parseFormula(sentence));
  } catch {
    return sentence;
  }
}

/** An argument: its premises numbered, then its conclusion after "So". */
export function argumentText(premises: string[], conclusion: string): string {
  return [...premises.map((p, i) => `${i + 1}. ${pretty(p)}`), `So: ${pretty(conclusion)}`].join("\n");
}

/** A sentence's truth table, its letters' columns then its own, one row a line, all true first. */
export function truthTableText(formula: string): string {
  const f = parseFormula(formula);
  const names = letters(f);
  const values = column(f, names);
  const head = `${names.join("  ")}  | ${printFormula(f)}`;
  const body = rows(names).map(
    (row, i) => `${names.map((n) => (row[n] ? "T" : "F").padEnd(n.length)).join("  ")}  | ${values[i] ? "T" : "F"}`,
  );
  return [head, ...body].join("\n");
}

/** Whether an argument is valid, in a sentence, with a row that shows it when it is not. */
export function verdictText(premises: string[], conclusion: string): string {
  const truth = entails(premises.map(parseFormula), parseFormula(conclusion));
  if (truth.valid) return "It is valid: no row makes every premise true and the conclusion false.";
  const row = Object.entries(truth.counterexample)
    .map(([name, value]) => `${name} ${value ? "true" : "false"}`)
    .join(", ");
  return `It is invalid. The row with ${row} makes every premise true and the conclusion false.`;
}

/** A Fitch proof as text: each line numbered, a bar for each subproof it sits in, then its rule and citations. */
export function proofText(lines: ProofLine[]): string {
  const width = String(lines.length).length;
  return lines
    .map(
      (l, i) =>
        `${String(i + 1).padStart(width)}  ${"| ".repeat(l.depth)}${pretty(l.formula)}    ${l.rule}${l.cites.trim() ? ` ${l.cites.trim()}` : ""}`,
    )
    .join("\n");
}
