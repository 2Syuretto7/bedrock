/**
 * Answers to the questions inside a lesson, and how each is marked.
 *
 * Marking happens on the server, against keys the browser never sees, and
 * the message never gives the answer away. Code questions are marked by
 * their tests in the browser instead. There are no explain-back questions.
 */
import { checkExpression, type Form } from "./expression";

export type Answer =
  /** A number, as typed. */
  | { kind: "number"; text: string }
  /** A formula, as LaTeX from the maths field. */
  | { kind: "expression"; latex: string }
  /** One option of several, counted from 0: what a piece of code prints, for example. */
  | { kind: "choice"; selected: number };

export type AnswerKey =
  | { kind: "number"; value: number; tolerance?: number }
  | { kind: "expression"; expected: string; form?: Form }
  | { kind: "choice"; correct: number; options: number };

export type CheckResult = { correct: boolean; message: string };

const MAX_TEXT = 500;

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
  }
  return { correct: false, message: "Answer this question in its own box." };
}
