/**
 * The bank of questions, as in Axiom: every idea has a bank of at least
 * twelve templates, quick ones (fluency, timed) and slow ones (reasoning,
 * untimed), and practice sets are drawn from it. A template is written once
 * and served as it is, or generated afresh from a seed, with its answer
 * worked out in code, so "Practise again" and the spaced reviews always
 * have a question not seen before.
 */
import type { AnswerKey } from "@/engine/assess/answers";
import type { Rng } from "@/engine/review/random";
import type { ReviewQuestion, ReviewRun } from "@/engine/review/types";

export type Mode = "fluency" | "reasoning";

/** Write code in the editor until every test passes. */
export type CodeTask = { kind: "code"; fileName: string; starterCode: string; tests: string };

export type BankQuestion = ReviewQuestion | CodeTask;

/** A question with an answer typed or chosen, marked on the server. */
export type QuickItem = {
  /** Markdown: `code` between backticks, $maths$ between dollar signs, fenced code blocks. */
  prompt: string;
  question: ReviewQuestion;
  key: AnswerKey;
  /** Why the answer is right: plain text with `code`. Shown once it is solved or shown. */
  explanation: string;
  /** Shown one at a time on request; never the answer. Plain text with `code`. */
  hints: string[];
  /** How the content tests check the key against a real run of the code. */
  run?: ReviewRun;
  /** For maths: a Python expression that works the answer out another way. */
  check?: string;
};

/** A question answered by writing code until every test passes. */
export type CodeItem = {
  prompt: string;
  question: CodeTask;
  /** A model answer, which passes every test; shown as the worked solution. */
  solution: string;
  hints: string[];
};

export type BankItem = QuickItem | CodeItem;

export const isCode = (item: BankItem): item is CodeItem => item.question.kind === "code";

export type BankTemplate = {
  /** Stable: served questions and reports keep it. */
  id: string;
  /** The idea it practises. */
  concept: string;
  mode: Mode;
  /** On ability's scale: about −3 (easy) to 3 (hard). */
  difficulty: number;
  /** A quick question's target time, in seconds. Slower answers earn part credit. */
  seconds?: number;
  /** Where it sits in the lesson: just after this `<Slot id>` in the body. */
  slot: string;
  /** Bump when what a seed makes changes, so served questions stay traceable. */
  version: string;
  /** Written once and served as written; otherwise each seed makes a fresh question. */
  fixed: boolean;
  make(rng: Rng): BankItem;
};

/** A generated template, as a lesson's generators.ts writes it. */
export type Generator = Omit<BankTemplate, "fixed">;

export function generated(templates: Generator[]): BankTemplate[] {
  return templates.map((t) => ({ ...t, fixed: false }));
}

type WrittenCommon = {
  id: string;
  concept: string;
  mode: Mode;
  difficulty: number;
  seconds?: number;
  slot: string;
  version?: string;
};

/** A question written once, as a lesson's questions.ts writes it. */
export type Written = WrittenCommon & BankItem;

export function written(w: Written): BankTemplate {
  const { id, concept, mode, difficulty, seconds, slot, version = "1", ...item } = w;
  const fixed = item as BankItem;
  return { id, concept, mode, difficulty, seconds, slot, version, fixed: true, make: () => fixed };
}
