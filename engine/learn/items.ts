/**
 * The bank of questions, as in Axiom: every idea has a bank of at least
 * twelve templates, and practice sets are drawn from it. A template is
 * written once and served as it is, or generated afresh from a seed, with
 * its answer worked out in code, so "Practise again" and the spaced reviews
 * always have a question not seen before.
 *
 * Two Systems, as Arnav set them:
 *
 * - System 1 is quick and timed: a choice of four, or a short typed answer
 *   (a number, a formula, what code prints, or a word). Fluency questions
 *   are served as a choice (./choices); reasoning ones as a short answer.
 * - System 2 is slow and untimed: a long answer, a proof or an argument
 *   graded against its rubric, a Fitch-style proof checked line by line, or
 *   a program marked by its tests. Always reasoning.
 *
 * The mode says which ability a question measures (./mastery): fluency, or
 * reasoning, which System 1's short answers and System 2's long ones share.
 */
import type { AnswerKey, FitchTask } from "@/engine/assess/answers";
import type { ProofLine } from "@/engine/assess/logic/fitch";
import type { CriterionScore, FailureKind, Genre } from "@/engine/assess/rubric";
import type { Rng } from "@/engine/review/random";
import type { ReviewQuestion, ReviewRun } from "@/engine/review/types";

export type Mode = "fluency" | "reasoning";

/** Write code in the editor until every test passes. */
export type CodeTask = { kind: "code"; fileName: string; starterCode: string; tests: string };

/**
 * Write a proof, graded against a rubric by the AI grader, as in Axiom.
 * What the browser sees: the criteria it is marked on, by name, and never
 * what full marks look like.
 */
export type WrittenTask = { kind: "written"; genre: Genre; criteria: string[] };

export type { FitchTask } from "@/engine/assess/answers";

export type BankQuestion = ReviewQuestion | CodeTask | WrittenTask | FitchTask;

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
  /**
   * Mistakes a learner makes on this question, typed as they would type
   * them: the first wrong options when it is served as a choice (./choices).
   */
  wrong?: string[];
  /**
   * The question as written, typed, when it is served as a choice of four
   * (./choices): its answer as a number, a formula or what the code prints.
   */
  typed?: { question: ReviewQuestion; key: AnswerKey };
};

/** A question answered by writing code until every test passes. */
export type CodeItem = {
  prompt: string;
  question: CodeTask;
  /** A model answer, which passes every test; shown as the worked solution. */
  solution: string;
  hints: string[];
};

/** One line of a proof's rubric. */
export type RubricLine = {
  /** One of the shared criteria for the genre (engine/assess/rubric.ts). */
  criterion: string;
  /** What full marks look like on this question. Seen by the grader, never the learner. */
  guide: string;
  /** Mastered ideas this criterion exercises: a zero here sends them back into review. */
  concepts?: string[];
};

/**
 * A graded example answer, as in Axiom: what the grader should give it. The
 * grader never sees these; they are the test set it is held to, and the
 * content tests check each one is consistent with its rubric.
 */
export type Anchor = {
  /** A few words on what it shows, such as "complete" or "assumes what is to be shown". */
  label: string;
  answer: string;
  /** The mark for each criterion of the rubric, by criterion id. */
  scores: Record<string, CriterionScore>;
  /** The first line, numbered as the grader sees them, where the reasoning fails. */
  failsAt: number | null;
  failure?: FailureKind;
};

/** A proof, written in words and maths and graded against its rubric. */
export type WrittenItem = {
  /** Markdown with $maths$. */
  prompt: string;
  question: WrittenTask;
  rubric: RubricLine[];
  /** A model proof, in Markdown with $maths$: shown as the worked solution. */
  solution: string;
  /** Other approaches known to work, so the grader accepts them too. */
  alternatives: string[];
  anchors: Anchor[];
  /** Shown one at a time on request; never the proof. Plain text with `code`. */
  hints: string[];
};

/**
 * A Fitch-style proof in propositional logic, as in Axiom: written line by
 * line in the proof editor and checked exactly by code (engine/assess/logic),
 * so no grader is needed and any correct proof is right.
 */
export type FitchItem = {
  /** Markdown with $maths$. */
  prompt: string;
  question: FitchTask;
  /** A model proof, which the checker passes: shown as the worked solution. */
  solution: ProofLine[];
  /** Shown one at a time on request; never the proof. Plain text with `code`. */
  hints: string[];
};

export type BankItem = QuickItem | CodeItem | WrittenItem | FitchItem;

export const isCode = (item: BankItem): item is CodeItem => item.question.kind === "code";
export const isWritten = (item: BankItem): item is WrittenItem => item.question.kind === "written";
export const isFitch = (item: BankItem): item is FitchItem => item.question.kind === "fitch";
/** System 1: a choice or a short typed answer, marked exactly, on the server, against a key. */
export const isQuick = (item: BankItem): item is QuickItem => !isCode(item) && !isWritten(item) && !isFitch(item);
/** System 2: a long answer, a written proof or argument, a Fitch proof or a program. */
export const isLong = (item: BankItem): item is CodeItem | WrittenItem | FitchItem => !isQuick(item);

/**
 * Asks what a Python or TypeScript program prints, or the rows a SQL query
 * gives: a question that pasting the
 * code into the editor and running it would answer, as Arnav pointed out. The editor
 * locks while a timed question is open (lib/client/editor-lock.ts), a set
 * serves at most one of these on each idea (./select.ts), and the reviews
 * ask one only when an idea has nothing else (./review.ts). A terminal
 * session is not one, nor a C or C++ program, nor two sessions in Postgres:
 * the editor runs none of them.
 */
export const asksWhatItPrints = (item: BankItem): boolean =>
  isQuick(item) &&
  item.question.kind === "output" &&
  (!item.question.lang || item.question.lang === "ts" || item.question.lang === "sql");

/**
 * Timed, as System 1 is: a quick question, a choice or a short answer. It
 * stays covered until the learner presses Start, and its first answer is
 * timed on the server from that press. Proofs and programs (System 2) have
 * no clock. A question is timed as it was served: a short answer served
 * before short answers were timed has no target, and stays untimed.
 */
export const isTimed = (i: { mode: Mode; seconds?: number | null; item: BankItem }): boolean =>
  isQuick(i.item) && (i.mode === "fluency" || i.seconds != null);

/** A timed question's target, in seconds: its own, or the builders' default (content/make.ts). */
export const targetSeconds = (seconds: number | null | undefined): number => seconds ?? 45;

export type BankTemplate = {
  /** Stable: served questions and reports keep it. */
  id: string;
  /** The idea it practises. */
  concept: string;
  mode: Mode;
  /** On ability's scale: about −3 (easy) to 3 (hard). */
  difficulty: number;
  /** A quick question's target time, in seconds: every System 1 question has one. Slower answers earn part credit. */
  seconds?: number;
  /** Where it sits in the lesson: just after this `<Slot id>` in the body. */
  slot: string;
  /** Bump when what a seed makes changes, so served questions stay traceable. */
  version: string;
  /** Written once and served as written; otherwise each seed makes a fresh question. */
  fixed: boolean;
  /** A proof, graded against a rubric: a set carries one at most. */
  proof?: boolean;
  /** Asks what a program prints (asksWhatItPrints): a set carries one on each idea at most, where it can. */
  prints?: boolean;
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
  return {
    id,
    concept,
    mode,
    difficulty,
    seconds,
    slot,
    version,
    fixed: true,
    ...(isWritten(fixed) ? { proof: true } : {}),
    make: () => fixed,
  };
}
