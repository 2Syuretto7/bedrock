/**
 * Answers to the questions inside a lesson, and how each is marked.
 *
 * Marking happens on the server, against keys the browser never sees, and
 * the message never gives the answer away. Code questions are marked by
 * their tests in the browser instead, and written proofs and arguments by
 * the rubric grader (lib/assess/grade.ts). Truth tables, the validity
 * check and Fitch-style proofs are Axiom's logic tools (./logic), marked
 * exactly by code. There are no explain-back questions.
 */
import { checkExpression, type Form } from "./expression";
import { checkProof, RULES, type LineIssue, type ProofLine, type Rule } from "./logic/fitch";
import { parseFormula } from "./logic/formula";
import { entails, evaluate, letters, MAX_LETTERS, wrongRows } from "./logic/truth-table";

export type Answer =
  /** A number, as typed. */
  | { kind: "number"; text: string }
  /** A formula, as LaTeX from the maths field. */
  | { kind: "expression"; latex: string }
  /** One option of several, counted from 0: what a piece of code prints, for example. */
  | { kind: "choice"; selected: number }
  /** What a piece of code prints, typed out. */
  | { kind: "output"; text: string }
  /** A word or a name, typed: the error a program stops with, or the law a step uses. */
  | { kind: "word"; text: string }
  /** A proof in words and maths, graded against its rubric by the AI grader. */
  | { kind: "written"; text: string }
  /** A truth table's last column, filled in from the top row down: true for T. */
  | { kind: "truth-table"; column: boolean[] }
  /** Whether an argument is valid and, if not, a row of truth values that shows it. */
  | { kind: "validity"; valid: boolean; counterexample?: Record<string, boolean> }
  /** A Fitch-style proof, line by line: each with its depth, sentence, rule and what it cites. */
  | { kind: "fitch"; lines: ProofLine[] };

export type AnswerKey =
  | { kind: "number"; value: number; tolerance?: number }
  | { kind: "expression"; expected: string; form?: Form }
  | { kind: "choice"; correct: number; options: number }
  /** Exactly what the code prints, line by line; with `rows`, the rows a query gives, a line each, with | between their values. */
  | { kind: "output"; expected: string; rows?: true }
  /** A word or a name, with any other ways of writing it that are just as right. */
  | { kind: "word"; expected: string; accept?: string[] }
  /** The column of this sentence, worked out by code from the sentence itself. */
  | { kind: "truth-table"; formula: string }
  /** Whether these premises entail this conclusion, worked out by code row by row. */
  | { kind: "validity"; premises: string[]; conclusion: string };

export type CheckResult = {
  correct: boolean;
  message: string;
  /** A truth table's rows, from 0, that are wrong. */
  wrongRows?: number[];
  /** A Fitch proof's problems, by line number from 1; line 0 means the proof as a whole. */
  lineIssues?: LineIssue[];
};

/** A Fitch-style proof to write: its premises and goal, and the rules it may use (all of them when left out). */
export type FitchTask = { kind: "fitch"; premises: string[]; goal: string; rules?: Rule[] };

const MAX_TEXT = 500;
const MAX_OUTPUT = 4000;
/** A proof's longest answer, as in Axiom. */
export const MAX_WRITTEN = 20_000;
/** A Fitch proof's most lines, as in Axiom. */
export const MAX_PROOF_LINES = 200;

const isBooleanRecord = (value: unknown): value is Record<string, boolean> =>
  typeof value === "object" &&
  value !== null &&
  !Array.isArray(value) &&
  Object.keys(value).length <= MAX_LETTERS &&
  Object.entries(value).every(([k, v]) => /^[A-Za-z]\d{0,3}$/.test(k) && typeof v === "boolean");

const isProofLine = (value: unknown): value is ProofLine => {
  if (typeof value !== "object" || value === null) return false;
  const l = value as Record<string, unknown>;
  return (
    Number.isInteger(l.depth) &&
    (l.depth as number) >= 0 &&
    (l.depth as number) <= 12 &&
    typeof l.formula === "string" &&
    l.formula.length <= 500 &&
    typeof l.rule === "string" &&
    l.rule.length <= 20 &&
    typeof l.cites === "string" &&
    l.cites.length <= 50
  );
};

/** The answer as the browser sent it, if it has the right shape; null otherwise. */
export function parseAnswer(value: unknown): Answer | null {
  if (typeof value !== "object" || value === null) return null;
  const answer = value as Record<string, unknown>;
  switch (answer.kind) {
    case "number":
      return typeof answer.text === "string" && answer.text.length <= MAX_TEXT
        ? { kind: "number", text: answer.text }
        : null;
    case "expression":
      return typeof answer.latex === "string" && answer.latex.length <= MAX_TEXT
        ? { kind: "expression", latex: answer.latex }
        : null;
    case "choice":
      return Number.isInteger(answer.selected) ? { kind: "choice", selected: answer.selected as number } : null;
    case "output":
      return typeof answer.text === "string" && answer.text.length <= MAX_OUTPUT
        ? { kind: "output", text: answer.text }
        : null;
    case "word":
      return typeof answer.text === "string" && answer.text.length <= MAX_TEXT
        ? { kind: "word", text: answer.text }
        : null;
    case "written":
      return typeof answer.text === "string" && answer.text.length <= MAX_WRITTEN
        ? { kind: "written", text: answer.text }
        : null;
    case "truth-table":
      return Array.isArray(answer.column) &&
        answer.column.length <= 2 ** MAX_LETTERS &&
        answer.column.every((v) => typeof v === "boolean")
        ? { kind: "truth-table", column: answer.column as boolean[] }
        : null;
    case "validity":
      if (typeof answer.valid !== "boolean") return null;
      if (answer.counterexample === undefined) return { kind: "validity", valid: answer.valid };
      return isBooleanRecord(answer.counterexample)
        ? { kind: "validity", valid: answer.valid, counterexample: answer.counterexample }
        : null;
    case "fitch":
      return Array.isArray(answer.lines) && answer.lines.length <= MAX_PROOF_LINES && answer.lines.every(isProofLine)
        ? {
            kind: "fitch",
            lines: answer.lines.map((l: ProofLine) => ({
              depth: l.depth,
              formula: l.formula,
              rule: l.rule,
              cites: l.cites,
            })),
          }
        : null;
    default:
      return null;
  }
}

/** Reads a typed number: digits, one point, an optional minus sign, and spaces or commas between digit groups. */
export function readNumber(text: string): number | null {
  const cleaned = text
    .trim()
    .replace(/(\d)[\s,](?=\d{3}\b)/g, "$1")
    .replace(/^−/, "-");
  if (!/^-?(\d+(\.\d*)?|\.\d+)$/.test(cleaned)) return null;
  const value = Number(cleaned);
  return Number.isFinite(value) ? value : null;
}

/**
 * Printed text as it reads: line endings unified, spaces at the ends of
 * lines and blank lines at the start and end dropped. Spaces inside a line
 * still count, as they do on the screen.
 */
export function normaliseOutput(text: string): string {
  return text
    .replace(/\r\n?/g, "\n")
    .split("\n")
    .map((line) => line.replace(/[ \t]+$/, ""))
    .join("\n")
    .replace(/^\n+|\n+$/g, "");
}

/**
 * A query's rows as they read, typed one to a line: spaces round the | between
 * two values, and at either end of a line, make no difference, nor does NULL
 * in small letters. Spaces inside a value still count.
 */
export function normaliseRows(text: string): string {
  return normaliseOutput(text)
    .split("\n")
    .map((line) =>
      line
        .split("|")
        .map((value) => value.trim())
        .map((value) => (value.toLowerCase() === "null" ? "NULL" : value))
        .join(" | "),
    )
    .filter((line) => line !== "")
    .join("\n");
}

/**
 * A typed word as it is compared, as Axiom compares it (its lib/assess/word.ts):
 * case, quotes, backticks, closing punctuation, hyphens and dashes, and a
 * leading "the", "a" or "an" make no difference, so "the Distributive law."
 * reads as "distributive law" and "The slippery-slope?" as "slippery slope".
 */
export function normaliseWord(text: string): string {
  return text
    .toLowerCase()
    .replace(/[`'"\u2018\u2019\u201c\u201d]/g, "")
    .replace(/[.!?,;:]+\s*$/, "")
    .replace(/[-\u2010-\u2014]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .replace(/^(the|a|an) /, "");
}

/** The longest typed word or name that reads as one: a few words, never a sentence. As in Axiom. */
export const MAX_WORDS = 6;

export function checkAnswer(key: AnswerKey, answer: Answer): CheckResult {
  if (answer.kind !== key.kind) return { correct: false, message: "Answer this question in its own box." };
  switch (key.kind) {
    case "number": {
      if (answer.kind !== "number") break;
      if (answer.text.trim() === "") return { correct: false, message: "Write an answer first." };
      const value = readNumber(answer.text);
      if (value === null) return { correct: false, message: "Write a single number, such as 6 or 2.5." };
      const tolerance = key.tolerance ?? 1e-9 * Math.max(1, Math.abs(key.value));
      return Math.abs(value - key.value) <= tolerance
        ? { correct: true, message: "Correct." }
        : { correct: false, message: "Not yet. Check your working and try again." };
    }
    case "expression": {
      if (answer.kind !== "expression") break;
      const result = checkExpression(answer.latex, { expected: key.expected, form: key.form });
      return { correct: result.verdict === "correct", message: result.message };
    }
    case "choice": {
      if (answer.kind !== "choice") break;
      if (answer.selected < 0 || answer.selected >= key.options) {
        return { correct: false, message: "Choose one of the answers first." };
      }
      return answer.selected === key.correct
        ? { correct: true, message: "Correct." }
        : // Every fluency question is a choice, maths and logic as well as code, so the message names neither.
          { correct: false, message: "Not yet. Try again." };
    }
    case "output": {
      if (answer.kind !== "output") break;
      if (key.rows) return checkRows(key.expected, answer.text);
      const given = normaliseOutput(answer.text);
      if (given === "") return { correct: false, message: "Write what the code prints first." };
      const expected = normaliseOutput(key.expected);
      if (given === expected) return { correct: true, message: "Correct." };
      const lines = (text: string) => text.split("\n").length;
      if (lines(given) !== lines(expected)) {
        return { correct: false, message: "Not yet. Count how many lines the code prints." };
      }
      return { correct: false, message: "Not yet. Check each line, character by character." };
    }
    case "word": {
      if (answer.kind !== "word") break;
      const given = normaliseWord(answer.text);
      if (given === "") return { correct: false, message: "Write an answer first." };
      if (given.split(" ").length > MAX_WORDS)
        return { correct: false, message: "Write just the word or the name, not a sentence." };
      const right = [key.expected, ...(key.accept ?? [])].map(normaliseWord);
      return right.includes(given)
        ? { correct: true, message: "Correct." }
        : { correct: false, message: "Not yet. That is not the word asked for." };
    }
    case "truth-table": {
      if (answer.kind !== "truth-table") break;
      const f = parseFormula(key.formula);
      const total = 2 ** letters(f).length;
      if (answer.column.length !== total) return { correct: false, message: `Fill in all ${total} rows first.` };
      const wrong = wrongRows(f, answer.column);
      if (wrong.length === 0) return { correct: true, message: "Correct.", wrongRows: [] };
      return {
        correct: false,
        message: wrong.length === 1 ? "Not yet. One row is wrong." : `Not yet. ${wrong.length} rows are wrong.`,
        wrongRows: wrong,
      };
    }
    case "validity": {
      if (answer.kind !== "validity") break;
      const premises = key.premises.map(parseFormula);
      const conclusion = parseFormula(key.conclusion);
      const truth = entails(premises, conclusion);
      if (answer.valid !== truth.valid)
        return { correct: false, message: "Not yet. Look again at whether a counterexample exists." };
      if (truth.valid)
        return { correct: true, message: "Correct. No row makes the premises true and the conclusion false." };
      const row = answer.counterexample;
      const names = letters(...premises, conclusion);
      if (!row || !names.every((n) => n in row))
        return { correct: false, message: "Right that it is invalid. Now give a row that shows it." };
      return premises.every((p) => evaluate(p, row)) && !evaluate(conclusion, row)
        ? { correct: true, message: "Correct, and your row shows it." }
        : {
            correct: false,
            message:
              "Right that it is invalid, but in that row the premises are not all true with the conclusion false.",
          };
    }
  }
  return { correct: false, message: "Answer this question in its own box." };
}

/** Two values of a row, the same: as text, or as numbers, so that an average of 5.0 may be written as 5. */
function sameValue(a: string, b: string): boolean {
  if (a === b) return true;
  const [x, y] = [readNumber(a), readNumber(b)];
  return x !== null && y !== null && Math.abs(x - y) <= 1e-9 * Math.max(1, Math.abs(y));
}

/** Marks a query's rows, saying whether there are too many or too few, or a value is missing, but never which is wrong. */
function checkRows(expected: string, typed: string): CheckResult {
  const [given, right] = [typed, expected].map((text) =>
    normaliseRows(text)
      .split("\n")
      .map((row) => row.split(" | ")),
  );
  if (given.length === 1 && given[0].join("") === "")
    return { correct: false, message: "Write the rows the query gives first." };
  if (given.length !== right.length)
    return { correct: false, message: "Not yet. Count how many rows the query gives." };
  if (given.some((row, at) => row.length !== right[at].length))
    return { correct: false, message: "Not yet. Give each row every column the query selects, with | between them." };
  return given.every((row, at) => row.every((value, i) => sameValue(value, right[at][i])))
    ? { correct: true, message: "Correct." }
    : { correct: false, message: "Not yet. Check each row, value by value." };
}

/** Marks a Fitch-style proof, line by line, as Axiom does: every problem by its line, never the fix. */
export function checkFitch(task: FitchTask, answer: Answer): CheckResult {
  if (answer.kind !== "fitch") return { correct: false, message: "Write your proof in the proof editor." };
  const result = checkProof(answer.lines, {
    premises: task.premises.map(parseFormula),
    goal: parseFormula(task.goal),
    rules: task.rules ?? RULES,
  });
  if (result.complete) return { correct: true, message: "Correct. Every line follows.", lineIssues: [] };
  const first = result.issues[0];
  const message = first.line === 0 ? first.message : `Line ${first.line}: ${first.message}`;
  return { correct: false, message: `Not yet. ${message}`, lineIssues: result.issues };
}
