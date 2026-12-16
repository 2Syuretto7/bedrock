/**
 * The code half of the leak guard, as in Axiom: catches a draft that states
 * the answer or copies the worked solution, whatever the model thinks it is
 * doing. Claude Sonnet 5.5 judges the rest (lib/tutor/tutor.ts).
 *
 * Bedrock adds what its questions need: what a piece of code prints, and a
 * line of a code question's reference solution.
 */
import type { AnswerKey } from "@/engine/assess/answers";

const NUMBER_WORDS = [
  "zero",
  "one",
  "two",
  "three",
  "four",
  "five",
  "six",
  "seven",
  "eight",
  "nine",
  "ten",
  "eleven",
  "twelve",
  "thirteen",
  "fourteen",
  "fifteen",
  "sixteen",
  "seventeen",
  "eighteen",
  "nineteen",
  "twenty",
];

/** Lower case, LaTeX flattened to plain symbols, punctuation and spacing evened out. */
export function flatten(text: string): string {
  return text
    .toLowerCase()
    .replace(/\\d?frac\{([^{}]*)\}\{([^{}]*)\}/g, "($1)/($2)")
    .replace(/\\(?:left|right|,|;|!|quad|qquad)/g, " ")
    .replace(/\\(cdot|times)/g, "*")
    .replace(/\\(le|leq)\b/g, "<=")
    .replace(/\\(ge|geq)\b/g, ">=")
    .replace(/\\(ne|neq)\b/g, "!=")
    .replace(/[−–]/g, "-")
    .replace(/[{}$`]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

const compact = (s: string) => flatten(s).replace(/\s+/g, "");
const words = (s: string) => flatten(s).match(/[a-z0-9]+/g) ?? [];

/** Every run of n words from the text, as strings. */
function runs(text: string, n: number): Set<string> {
  const w = words(text);
  const out = new Set<string>();
  for (let i = 0; i + n <= w.length; i++) out.add(w.slice(i, i + n).join(" "));
  return out;
}

/** Copying this many words in a row from the worked solution counts as giving it away. */
export const COPIED_RUN = 8;

/** A solution line this long (spaces aside) is specific enough that quoting it gives the code away. */
export const SOLUTION_LINE = 10;

const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\-]/g, "\\$&");

/** The number standing alone: not part of a longer number or a decimal, though a full stop may end the sentence. */
const standalone = (value: string) => new RegExp(`(^|[^0-9.])${escape(value)}($|[^0-9.]|\\.(?![0-9]))`);

/** Why the draft states this number, or null. A number the question itself mentions is left to the model's judgement. */
function statesNumber(draft: string, value: string, question: string, label: string): string | null {
  const digits = standalone(value);
  const n = Number(value);
  // "One" is a pronoun as often as a number ("that one", "one step at a time"), so a hint
  // may say it: the digit is still caught here, and "the answer is one" by the judge.
  const word =
    Number.isInteger(n) && n >= 0 && n !== 1 && n < NUMBER_WORDS.length ? new RegExp(`\\b${NUMBER_WORDS[n]}\\b`) : null;
  const inQuestion = digits.test(question) || (word?.test(question) ?? false);
  if (inQuestion) return null;
  if (digits.test(draft)) return `states the ${label} ${value}`;
  if (word?.test(draft)) return `states the ${label} ${value} in words`;
  return null;
}

const NUMBER = /^-?\d+(\.\d+)?$/;

export type GuardKey = {
  /** A quick question's key; null for a code question. */
  answer: AnswerKey | null;
  /** The options of a choice question, as the page shows them. */
  options?: string[];
  /** A quick question served as a choice: its answer as written, typed, held back as well (engine/learn/choices.ts). */
  typed?: AnswerKey;
  /** The explanation of a quick question, or the reference solution of a code question. */
  solution: string;
  /** A code question's starter code: lines the learner already has. */
  starterCode?: string;
  /** A proof, whose reference proof's lines are guarded as a code question's are. */
  proof?: boolean;
};

/**
 * Returns why the draft gives the answer away, or null. Errs on the side of
 * caution: a hint has no need to state the answer's value, quote a line of
 * the solution or copy the explanation.
 *
 * What the learner wrote themselves (their message, attempts and working)
 * may be quoted back to them, as a check of their working does: a line of
 * the reference proof or code, or a run of the explanation, that is in their
 * own words gives nothing away. A short answer's value is held back even so,
 * since saying it back to them would confirm a guess.
 */
export function codeLeak(draft: string, key: GuardKey, prompt = "", learner = ""): string | null {
  // A choice of four made from a typed question: "it is 7000" gives it away as surely as quoting the option.
  if (key.typed) {
    const leak = codeLeak(draft, { ...key, answer: key.typed, typed: undefined, options: undefined }, prompt, learner);
    if (leak) return leak;
  }
  const flat = flatten(draft);
  const tight = compact(draft);
  const question = flatten(prompt);
  const theirs = compact(learner);
  const spec = key.answer;

  if (spec?.kind === "number") {
    const leak = statesNumber(flat, String(spec.value), question, "answer");
    if (leak) return leak;
  }

  if (spec?.kind === "expression") {
    const expected = compact(spec.expected);
    if (NUMBER.test(expected)) {
      const leak = statesNumber(flat, expected, question, "answer");
      if (leak) return leak;
    } else if (expected.length >= 2 && tight.includes(expected)) {
      return `states the answer ${spec.expected}`;
    }
  }

  if (spec?.kind === "word") {
    // A word or a name, such as the error a program stops with, unless the question itself says it.
    for (const said of [spec.expected, ...(spec.accept ?? [])]) {
      const word = flatten(said).trim();
      if (word.length >= 3 && new RegExp(`\\b${escape(word)}\\b`).test(flat) && !question.includes(word))
        return `states the answer ${spec.expected}`;
    }
  }

  if (spec?.kind === "choice") {
    const option = flatten(key.options?.[spec.correct] ?? "");
    if (option.length >= 4 && flat.includes(option)) return "quotes the correct option";
  }

  if (spec?.kind === "output") {
    const printed = flatten(spec.expected);
    if (NUMBER.test(printed)) {
      const leak = statesNumber(flat, printed, question, "output");
      if (leak) return leak;
    } else if (printed.length >= 3 && flat.includes(printed) && !question.includes(printed)) {
      return "states what the code prints";
    }
    // Each line of a longer printout, unless the code itself shows it.
    const lines = spec.expected.split("\n").map(flatten);
    if (lines.length > 1) {
      for (const line of lines) {
        if (NUMBER.test(line)) {
          if (statesNumber(flat, line, question, "output")) return "states a line the code prints";
        } else if (line.length >= 3 && flat.includes(line) && !question.includes(line)) {
          return "states a line the code prints";
        }
      }
    }
  }

  if (!spec && key.proof) {
    // A proof: no line of the reference proof, unless the question itself says it.
    const asked = compact(prompt);
    for (const line of key.solution.split("\n")) {
      // A proof's lines end in a full stop or a comma that a quote need not keep.
      const text = compact(line).replace(/[.,;:]+$/, "");
      if (text.length < SOLUTION_LINE || asked.includes(text) || theirs.includes(text)) continue;
      if (tight.includes(text)) return "copies a line of the reference proof";
    }
  } else if (!spec) {
    // A code question: no line of the reference solution the learner was not given.
    const given = new Set((key.starterCode ?? "").split("\n").map(compact));
    for (const line of key.solution.split("\n")) {
      const code = compact(line);
      if (code.startsWith("#") || code.length < SOLUTION_LINE || given.has(code) || theirs.includes(code)) continue;
      if (tight.includes(code)) return "copies a line of the reference solution";
    }
  }

  const copied = runs(key.solution, COPIED_RUN);
  const theirRuns = runs(learner, COPIED_RUN);
  for (const run of runs(draft, COPIED_RUN)) {
    if (copied.has(run) && !theirRuns.has(run)) return "copies the worked solution";
  }
  return null;
}
