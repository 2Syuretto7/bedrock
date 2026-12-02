/**
 * Answers to the questions inside a lesson, and how each is marked.
 *
 * Marking happens on the server, against keys the browser never sees, and
 * the message never gives the answer away. Code questions are marked by
 * their tests in the browser instead, and proofs by the rubric grader
 * (lib/assess/grade.ts). There are no explain-back questions.
 */
import { checkExpression, type Form } from "./expression";

export type Answer =
  /** A number, as typed. */
  | { kind: "number"; text: string }
  /** A formula, as LaTeX from the maths field. */
  | { kind: "expression"; latex: string }
  /** One option of several, counted from 0: what a piece of code prints, for example. */
  | { kind: "choice"; selected: number }
  /** What a piece of code prints, typed out. */
  | { kind: "output"; text: string }
  /** A proof in words and maths, graded against its rubric by the AI grader. */
  | { kind: "written"; text: string };

export type AnswerKey =
  | { kind: "number"; value: number; tolerance?: number }
  | { kind: "expression"; expected: string; form?: Form }
  | { kind: "choice"; correct: number; options: number }
  /** Exactly what the code prints, line by line. */
  | { kind: "output"; expected: string };

export type CheckResult = { correct: boolean; message: string };

const MAX_TEXT = 500;
const MAX_OUTPUT = 4000;
/** A proof's longest answer, as in Axiom. */
export const MAX_WRITTEN = 20_000;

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
    case "written":
      return typeof answer.text === "string" && answer.text.length <= MAX_WRITTEN
        ? { kind: "written", text: answer.text }
        : null;
    default:
      return null;
  }
}

/** Reads a typed number: digits, one point, an optional minus sign, and spaces or commas between digit groups. */
export function readNumber(text: string): number | null {
  const cleaned = text.trim().replace(/(\d)[\s,](?=\d{3}\b)/g, "$1").replace(/^−/, "-");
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
        : { correct: false, message: "Not yet. Read the code again, line by line." };
    }
    case "output": {
      if (answer.kind !== "output") break;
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
  }
  return { correct: false, message: "Answer this question in its own box." };
}
