/**
 * The shapes of a lesson's practice as the browser sees it. Types only, so
 * client components can use them without reaching the server code in
 * ./view.ts, which builds them.
 */
import type { Answer } from "@/engine/assess/answers";
import type { RubricFeedback } from "@/engine/assess/rubric";
import type { BankQuestion, Mode } from "@/engine/learn/items";

/** A worked solution, once it is the learner's. */
export type SolutionView =
  | { kind: "quick"; answerHtml: string; explanation: string }
  | { kind: "code"; code: string }
  /** A model proof, typeset. */
  | { kind: "written"; html: string };

/** A proof's grading as the learner sees it: the verdict, the grader's summary and the rubric's marks. */
export type GradedView = { correct: boolean; message: string; rubric: RubricFeedback };

export type QuestionView = {
  instanceId: string;
  /** Which template it came from: shown to tests, never the answer. */
  templateId: string;
  /** "Question 3 of 15", or "Review 1 of 3". */
  label: string;
  review: boolean;
  mode: Mode;
  seconds: number | null;
  promptHtml: string;
  question: BankQuestion;
  /** The hints shown so far. */
  hints: string[];
  hintsTotal: number;
  attempts: number;
  solved: boolean;
  revealed: boolean;
  voided: boolean;
  solution: SolutionView | null;
  /** The answer last given, kept on show. */
  answer: Answer | null;
  /** A proof's latest grading, kept on show. */
  grading: GradedView | null;
  rightFirstTime: boolean;
  /** The set is over: what was left unanswered stays so. */
  closed: boolean;
};

export type SummaryView = {
  right: number;
  counted: number;
  /** Every question answered, rather than the set ended early. */
  complete: boolean;
  /** The lesson's own set, which completed the lesson. */
  lesson: boolean;
  concepts: { id: string; title: string; mastered: boolean; justNow: boolean }[];
};

export type LessonPractice =
  /** A lesson without practice open to the learner. */
  | { kind: "closed" }
  /** No questions yet: a way to start them. */
  | {
      kind: "start";
      done: boolean;
      count: { quick: number; slow: number };
      /** Three spaced review questions will open them, or none before anything is learnt. */
      reviews: number;
    }
  | {
      kind: "set";
      setId: string;
      /** The lesson's own set, whose answers complete the lesson, rather than practice after it. */
      own: boolean;
      closed: boolean;
      lessonDone: boolean;
      reviews: QuestionView[];
      /** The lesson's own questions, by the slot each follows. */
      bySlot: Record<string, QuestionView[]>;
      /** Questions whose slot is not on the page: shown after the lesson. */
      leftover: QuestionView[];
      total: number;
      /** Questions answered at least once, or shown or set aside: only the first answer counts. */
      finished: number;
      /** The first question not yet answered. */
      next: { instanceId: string; label: string } | null;
      /** Questions answered but not yet right, still open to finish while the set is open. */
      unfinished: { instanceId: string; label: string }[];
      /** How it went: once the set is over, or once a lesson's own questions have all been answered. */
      summary: SummaryView | null;
    };
