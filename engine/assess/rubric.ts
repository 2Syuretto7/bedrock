/**
 * Rubrics for written answers, as in Axiom: the shared criteria each
 * question's rubric is built from, for a proof, an argument set out in
 * premises and a conclusion, or an objection to one with a reply, how a
 * rubric's scores become a mark, and how an answer's lines are numbered so
 * the grader can point at one. Pure, and shared by the browser, the server
 * and the content tests.
 */
import { readProof } from "./proof-text";

export const GENRES = ["proof", "argument", "objection"] as const;
export type Genre = (typeof GENRES)[number];

export type Criterion = { label: string; describes: string };

/**
 * Every rubric draws on these. A question picks the criteria that matter for
 * it and says, in its own guide, what full marks look like there.
 */
export const CRITERIA: Record<Genre, Record<string, Criterion>> = {
  proof: {
    claim: {
      label: "The claim",
      describes: "The claim is stated correctly: what is assumed, and what is to be shown.",
    },
    strategy: {
      label: "Strategy",
      describes: "The approach can work: carried out, it leads to the claim.",
    },
    justified: {
      label: "Every step justified",
      describes:
        "Each step follows from earlier steps, definitions or results already proved, and the reason is given.",
    },
    definitions: {
      label: "Definitions",
      describes: "Definitions are used exactly as stated, not as loosely remembered.",
    },
    cases: {
      label: "All cases",
      describes: "Every case is covered, edge cases included, and both directions where the claim needs both.",
    },
    conclusion: {
      label: "Conclusion",
      describes: "The conclusion follows from what was shown, and it is the claim.",
    },
    clarity: {
      label: "Clear write-up",
      describes: "A reader can follow it: steps in order, terms named, nothing left to guess.",
    },
  },
  argument: {
    premises: {
      label: "Premises explicit",
      describes: "The premises are stated explicitly and numbered.",
    },
    form: {
      label: "Valid form",
      describes: "The conclusion follows from the premises by a valid form.",
    },
    hidden: {
      label: "Hidden premises",
      describes: "Premises the argument relies on without stating are brought to the surface.",
    },
    charity: {
      label: "Charitable reading",
      describes: "The argument is reconstructed in its strongest reasonable form.",
    },
  },
  objection: {
    target: {
      label: "Specific target",
      describes: "The objection targets a specific premise or inference.",
    },
    reply: {
      label: "Reply meets it",
      describes: "The reply answers the objection rather than restating the view.",
    },
  },
};

/** The ways a line of reasoning can fail, as the grader names them. */
export const FAILURE_KINDS = [
  "unjustified-step",
  "circular-step",
  "quantifier-slip",
  "missing-case",
  "equivocation",
  "non-sequitur",
] as const;
export type FailureKind = (typeof FAILURE_KINDS)[number];

export const FAILURE_LABELS: Record<FailureKind, string> = {
  "unjustified-step": "Unjustified step",
  "circular-step": "Circular step",
  "quantifier-slip": "Quantifier slip",
  "missing-case": "Missing case",
  equivocation: "Equivocation",
  "non-sequitur": "Non sequitur",
};

/** Each criterion is scored 0 (not met), 1 (partly met) or 2 (fully met). */
export type CriterionScore = 0 | 1 | 2;

/** The share of the rubric's points an answer needs, with nothing at zero, to count as right. */
export const PASS_MARK = 0.75;

export function rubricScore(scores: readonly number[]): number {
  if (scores.length === 0) return 0;
  const total = scores.reduce((a, b) => a + Math.max(0, Math.min(2, b)), 0);
  return total / (2 * scores.length);
}

/**
 * Right means: no line where the reasoning fails, no criterion unmet, and at
 * least the pass mark overall. A proof with a gap is not yet a proof, however
 * much of it is good.
 */
export function rubricVerdict(scores: readonly number[], failingLine: number | null): boolean {
  return failingLine === null && scores.length > 0 && scores.every((s) => s >= 1) && rubricScore(scores) >= PASS_MARK;
}

/**
 * The lines of a written answer as the grader sees them, numbered from 1:
 * blank lines are left out, so the numbers match what the learner sees
 * beside their answer in the preview and after grading. A display written
 * in LaTeX over several lines is one line, and a document's preamble is
 * none (`readProof` in `engine/assess/proof-text.ts`).
 */
export function numberLines(text: string): string[] {
  return readProof(text).steps;
}

/** What the learner is shown about a graded written answer. */
export type RubricFeedback = {
  criteria: Array<{ id: string; label: string; score: CriterionScore; reason: string }>;
  /** The first line where the reasoning fails, if there is one. */
  failure: { line: number; kind: FailureKind; label: string; why: string } | null;
  /** Two independent gradings disagreed: this is the lower of the two. */
  flagged: boolean;
  /** After an appeal: whether the fresh grading raised the mark or kept it. */
  appeal: "raised" | "upheld" | null;
  /** The learner may still ask for a fresh grading of this answer. */
  appealable: boolean;
  /** The answer's lines, numbered as the grader saw them. */
  lines: string[];
  /** Macros the answer defines, to typeset its lines with. */
  macros?: Record<string, string>;
};
