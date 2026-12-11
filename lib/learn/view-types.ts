/**
 * The shapes of a lesson's practice as the browser sees it. Types only, so
 * client components can use them without reaching the server code in
 * ./view.ts, which builds them.
 */
import type { Answer } from "@/engine/assess/answers";
import type { ProofLine } from "@/engine/assess/logic/fitch";
import type { RubricFeedback } from "@/engine/assess/rubric";
import type { BankQuestion, Mode } from "@/engine/learn/items";
import type { LessonMastery } from "@/engine/learn/ladder";
import type { ConceptStatus } from "@/lib/map-status";

/** A worked solution, once it is the learner's. */
export type SolutionView =
  | { kind: "quick"; answerHtml: string; explanation: string }
  | { kind: "code"; code: string }
  /** A model proof, typeset. */
  | { kind: "written"; html: string }
  /** A model Fitch-style proof, line by line. */
  | { kind: "fitch"; lines: ProofLine[] };

/** A proof's grading as the learner sees it: the verdict, the grader's summary and the rubric's marks. */
export type GradedView = { correct: boolean; message: string; rubric: RubricFeedback };

/**
 * A timed question's answer, timed on the server from Start: how long after
 * Start it came, the target in seconds, whether it was over, and which answer
 * it was (1 for the first). `counts` when it moves mastery: a first answer,
 * on a question first served rather than in place of a shown solution.
 */
export type Timing = { ms: number; seconds: number; over: boolean; attempt: number; counts: boolean };

/** One option of a choice, as the page shows it. */
export type ChoiceView = { html: string; label: string };

export type QuestionView = {
  instanceId: string;
  /** Which template it came from: shown to tests, never the answer. */
  templateId: string;
  /** "Question 3 of 15", or "Review 1 of 3". */
  label: string;
  review: boolean;
  mode: Mode;
  seconds: number | null;
  /**
   * A timed question's clock, as System 1 is timed: its target in seconds,
   * how long since Start when the page was drawn (null while covered), and
   * how long the first answer took and whether it was right, once there is
   * one. Null on a slow question.
   */
  clock: { seconds: number; elapsedMs: number | null; answeredMs: number | null; answeredRight: boolean | null } | null;
  /** A timed question not yet started: its prompt and question stay on the server until Start. */
  covered: boolean;
  /** Empty while covered. */
  promptHtml: string;
  /** Null while covered. */
  question: BankQuestion | null;
  /**
   * A choice's options, typeset on the server, each with a plain name for
   * its radio button, since a typeset formula gives it none; null for any
   * other kind, or while covered.
   */
  choices: ChoiceView[] | null;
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
  /** The question whose solution was shown, whose place this fresh one takes, if it is one. */
  replaces: string | null;
  /** The fresh question that took this one's place once its solution was shown, in a lesson's own set. */
  freshOne: { instanceId: string; label: string } | null;
  /** The set is over: what was left unanswered stays so. */
  closed: boolean;
};

export type SummaryView = {
  right: number;
  counted: number;
  /** Every question done, rather than the set ended early. */
  complete: boolean;
  /** The lesson's own set, which completed the lesson. */
  lesson: boolean;
  /**
   * Where each idea stands: mastered over time, practised (past Practice,
   * its spaced recalls to come), or neither yet; `justNow` when this set
   * took it past Practice.
   */
  concepts: { id: string; title: string; stage: "mastered" | "practised" | "learning"; justNow: boolean }[];
};

/** Each idea the lesson teaches and where the learner stands with it, as its row in the lesson says. */
export type LessonIdea = { id: string; status: ConceptStatus };

export type LessonPractice =
  /** A lesson without practice open to the learner. */
  | { kind: "closed" }
  /** No questions yet: a way to start them. */
  | {
      kind: "start";
      done: boolean;
      /** How many ideas the lesson has gained since it was finished, which its questions are on; 0 for none. */
      gained: number;
      /** Incomplete, complete once every question in it is right, mastered while every idea it teaches is. */
      state: LessonMastery;
      /** How many questions the lesson's own set will hold, besides the reviews. */
      count: number;
      /** Five spaced review questions will open them, or none before anything is learnt. */
      reviews: number;
      ideas: LessonIdea[];
    }
  | {
      kind: "set";
      setId: string;
      /** Incomplete, complete once every question in it is right, mastered while every idea it teaches is. */
      state: LessonMastery;
      ideas: LessonIdea[];
      /** The lesson's own set, whose answers complete the lesson, rather than practice after it. */
      own: boolean;
      closed: boolean;
      lessonDone: boolean;
      reviews: QuestionView[];
      /** The lesson's own questions, by the slot each follows. */
      bySlot: Record<string, QuestionView[]>;
      /** Questions whose slot is not on the page: shown after the lesson. */
      leftover: QuestionView[];
      /** The questions that count: not set aside, and a fresh one in place of each shown solution. */
      total: number;
      /** Of those, the ones answered right. */
      right: number;
      /**
       * Of those, the ones done: right, or a recall question answered, which
       * shows its worked solution if wrong. The set is over once all are.
       */
      finished: number;
      /** Any question answered yet. */
      begun: boolean;
      /** The first question not yet done: unanswered, or one of the lesson's own still wrong. */
      next: { instanceId: string; label: string } | null;
      /** How it went, once the set is over: for a lesson's own set, once every question is right. */
      summary: SummaryView | null;
    };
