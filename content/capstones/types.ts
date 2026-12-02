/**
 * The shape of a capstone, as in Axiom: a mini-capstone closes a module, a
 * capstone a track. Learn offers it once every idea it closes is mastered,
 * and lessons that build on those ideas wait until it is passed.
 *
 * Each part is a written answer graded against its own rubric, as a proof
 * question is but more carefully, or a program marked by its tests. Server
 * only, since each part carries its reference answer.
 */
import type { Genre } from "@/engine/assess/rubric";
import type { Anchor, RubricLine } from "@/engine/learn/items";

type PartBase = {
  /** Stable within the capstone: drafts and grades are kept by it. */
  id: string;
  title: string;
  /** What the learner is asked to do, in Markdown with $maths$ and `code`. */
  prompt: string;
};

/** A written answer, such as a proof, graded against its own rubric by the AI grader. */
export type WrittenPart = PartBase & {
  answer: { kind: "written"; genre: Genre; rubric: RubricLine[] };
  /** A reference answer, in Markdown with $maths$: the grader sees it, the learner does not. */
  solution: string;
  /** Other approaches known to work, so the grader accepts them too. */
  alternatives?: string[];
  /** Graded example answers the grader never sees: the test set it is held to. */
  anchors: Anchor[];
};

/**
 * A program, written in the editor on the page and marked by its tests, run
 * in the browser as a lesson's code questions are. It passes when every
 * test passes.
 */
export type CodePart = PartBase & {
  answer: {
    kind: "code";
    fileName: string;
    starterCode: string;
    /** test_* functions, as a code question's (runners/python/harness.ts). */
    tests: string;
    /** Mastered ideas the program exercises: a failing program sends them back into review. */
    concepts: string[];
  };
  /** A model program, which passes every test. The learner never sees it. */
  solution: string;
};

export type CapstonePart = WrittenPart | CodePart;

export const isCodePart = (part: CapstonePart): part is CodePart => part.answer.kind === "code";

export type CapstoneSpec = {
  /** Stable: drafts, grades and the tutor's conversations are kept by it. */
  id: string;
  kind: "mini" | "full";
  title: string;
  /** The module it closes, such as "maths-1". */
  module: string;
  /** The ideas it closes: Learn offers it once all are mastered. */
  closes: string[];
  /** A fair estimate of the time it takes, in minutes. */
  minutes: number;
  /** The lead under the title. */
  dek: string;
  /** What the learner reads before starting, in Markdown. */
  brief: string;
  parts: CapstonePart[];
};
