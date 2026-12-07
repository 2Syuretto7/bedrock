/**
 * Turning what the writer returned into a question Bedrock can serve, and
 * deciding whether the independent solution agrees with it, as in Axiom.
 * A variant is held to the bank's own rules (tests/unit/bank.test.ts), and
 * one too close to its template or a sibling is turned away. Pure.
 */
import { checkAnswer, normaliseOutput, type Answer } from "@/engine/assess/answers";
import { isCode, isWritten, type BankItem, type QuickItem, type WrittenItem } from "@/engine/learn/items";
import { aiWritable } from "./prompts";

/** The words and numbers of a text, without its typesetting. */
function words(text: string): string[] {
  return (
    text
      .toLowerCase()
      .replace(/\\[a-z]+/g, " ")
      .match(/[a-z0-9]+/g) ?? []
  );
}

function shingles(text: string, n = 3): Set<string> {
  const w = words(text);
  const out = new Set<string>();
  if (w.length < n) out.add(w.join(" "));
  for (let i = 0; i + n <= w.length; i++) out.add(w.slice(i, i + n).join(" "));
  return out;
}

/** How alike two questions read, from 0 to 1: the overlap of their three-word runs. */
export function similarity(a: string, b: string): number {
  const x = shingles(a);
  const y = shingles(b);
  let shared = 0;
  for (const s of x) if (y.has(s)) shared++;
  const union = x.size + y.size - shared;
  return union === 0 ? 1 : shared / union;
}

/**
 * At or above this, a variant is a near copy, not a new question: a long
 * question with one name or one number changed still scores about 0.8.
 */
export const TOO_CLOSE = 0.7;

/** What a question says, code and options included, for comparing two. */
export function questionText(item: BankItem): string {
  const q = item.question;
  const code = "code" in q && typeof q.code === "string" ? q.code : "";
  const options = q.kind === "choice" ? q.options.join(" ") : "";
  return [item.prompt, code, options].join("\n");
}

export const tooClose = (a: BankItem, b: BankItem) => similarity(questionText(a), questionText(b)) >= TOO_CLOSE;

const str = (x: unknown) => (typeof x === "string" ? x.trim() : "");
const strings = (x: unknown) => (Array.isArray(x) ? x.map(str).filter(Boolean) : []);
/** Hints and explanations are plain text with code between backticks: no maths markup. */
const hasMaths = (text: string) => /\\(frac|times|overline|cdot|sqrt)|\$/.test(text);
const balanced = (text: string) => (text.match(/\$/g) ?? []).length % 2 === 0;

/** The variant's question, or why it cannot be used. */
export function toVariant(template: BankItem, out: Record<string, unknown>): BankItem | string {
  if (isCode(template)) return "Variants of code questions come from their own tests.";
  if (!aiWritable(template)) return "Variants of this kind of question are not written overnight.";
  const prompt = str(out.prompt);
  const hints = strings(out.hints);
  if (prompt.length < 10) return "The question is missing.";
  if (!balanced(prompt)) return "The maths in the question is not closed.";
  if (hints.length > Math.max(3, template.hints.length)) return "It has more hints than the template.";
  if (template.hints.length > 0 && hints.length === 0) return "It has no hints.";
  if (hints.some(hasMaths)) return "A hint uses maths markup.";

  if (isWritten(template)) {
    const solution = str(out.solution);
    if (solution.length < 40) return "The model proof is missing.";
    if (!balanced(solution)) return "The maths in the model proof is not closed.";
    const guides = (out.guides ?? {}) as Record<string, unknown>;
    const rubric = template.rubric.map((r) => ({ ...r, guide: str(guides[r.criterion]) }));
    if (rubric.some((r) => r.guide.length < 10)) return "A marking guide is missing.";
    const variant: WrittenItem = {
      prompt,
      question: template.question,
      rubric,
      solution,
      alternatives: strings(out.alternatives),
      // The anchors are the template's test set, and are never sent to the grader.
      anchors: [],
      hints,
    };
    return variant;
  }

  const explanation = str(out.explanation);
  if (explanation.length < 20) return "The explanation is missing.";
  if (hasMaths(explanation)) return "The explanation uses maths markup.";
  const q = template.question;
  const code = "code" in q && q.code !== undefined ? String(out.code ?? "").replace(/^\n+|\s+$/g, "") : undefined;
  if (code !== undefined && code.length === 0) return "The code is missing.";
  const common = { prompt, explanation, hints };
  let made: QuickItem;
  switch (q.kind) {
    case "number": {
      const value = out.value;
      if (typeof value !== "number" || !Number.isFinite(value) || template.key.kind !== "number")
        return "The answer is not a number.";
      made = {
        ...common,
        question: { kind: "number", ...(code !== undefined ? { code } : {}) },
        key: { ...template.key, value },
      };
      break;
    }
    case "expression": {
      const expected = str(out.expected);
      if (!expected || template.key.kind !== "expression") return "The answer is missing.";
      made = { ...common, question: { kind: "expression" }, key: { ...template.key, expected } };
      break;
    }
    case "choice": {
      const options = strings(out.options);
      const correct = out.correct;
      if (options.length !== q.options.length) return "It has a different number of options.";
      if (new Set(options).size !== options.length) return "Two options are the same.";
      if (typeof correct !== "number" || !Number.isInteger(correct) || correct < 0 || correct >= options.length) {
        return "Its correct option is out of range.";
      }
      made = {
        ...common,
        question: { kind: "choice", options, ...(code !== undefined ? { code } : {}) },
        key: { kind: "choice", correct, options: options.length },
      };
      break;
    }
    case "output": {
      const expected = normaliseOutput(String(out.expected ?? ""));
      if (!code) return "The code is missing.";
      if (!expected) return "What it prints is missing.";
      made = { ...common, question: { kind: "output", code }, key: { kind: "output", expected } };
      break;
    }
    case "word": {
      const expected = str(out.expected);
      if (!expected || template.key.kind !== "word") return "The answer is missing.";
      const accept = strings(out.accept);
      made = {
        ...common,
        question: { kind: "word", ...(code !== undefined ? { code } : {}) },
        key: { kind: "word", expected, ...(accept.length ? { accept } : {}) },
      };
      break;
    }
    default:
      return "Variants of this kind of question are not written overnight.";
  }
  return made;
}

/** Whether the independent solution agrees with the variant's answer, marked as the learner's would be. */
export function agrees(item: BankItem, solved: Record<string, unknown>): { ok: boolean; why: string } {
  if (isCode(item)) return { ok: false, why: "Code questions are checked by their tests." };
  if (!aiWritable(item)) return { ok: false, why: "This kind of question has no variants." };
  if (isWritten(item)) {
    const ok = solved.statement_true === true && solved.solution_valid === true;
    return { ok, why: str(solved.reason) || (ok ? "Checked." : "The check failed.") };
  }
  let answer: Answer;
  let said: string;
  switch (item.key.kind) {
    case "number":
      said = String(solved.value ?? "");
      answer = { kind: "number", text: said };
      break;
    case "expression":
      said = str(solved.answer_latex);
      answer = { kind: "expression", latex: said };
      break;
    case "choice":
      said = `option ${String(solved.chosen ?? "none")}`;
      answer = { kind: "choice", selected: Number(solved.chosen) };
      break;
    case "output":
      said = JSON.stringify(String(solved.printed ?? ""));
      answer = { kind: "output", text: String(solved.printed ?? "") };
      break;
    case "word":
      said = JSON.stringify(str(solved.answer));
      answer = { kind: "word", text: str(solved.answer) };
      break;
    default:
      return { ok: false, why: "This kind of question has no variants." };
  }
  return checkAnswer(item.key, answer).correct
    ? { ok: true, why: "The independent solution gave the same answer." }
    : { ok: false, why: `The independent solution gave ${said}.` };
}
