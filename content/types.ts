/**
 * The shape of Bedrock's content. Content is code: every track, module,
 * lesson and question is a typed file in content/, checked in CI
 * (tests/unit/content.test.ts) before it can merge.
 *
 * A lesson is three files in content/lessons/<id>/:
 *
 * - lesson.ts: what the page needs and the browser may see. The title, the
 *   concepts it teaches and relies on, and its questions in order, with any
 *   code they show and the starter code and tests of code questions.
 * - body.tsx: the lesson itself, one page in one flow, each idea followed by
 *   its questions.
 * - key.ts: answers, explanations and reference solutions. Server only, so
 *   none of it reaches the browser before the learner solves the question.
 */
import type { AnswerKey } from "@/engine/assess/answers";

export type TrackId =
  | "foundations"
  | "mathematics"
  | "software"
  | "ml"
  | "ml-engineering"
  | "distributed"
  | "data"
  | "mlops"
  | "hpc"
  | "security";

/** How a module's lessons relate: one after another, alongside another strand, or returning deeper. */
export type ModuleMode = "sequential" | "parallel" | "spiral";

export type Module = {
  id: string;
  /** Short label for eyebrows, as Axiom's "Foundations 1": "Python 1", "Maths 3". */
  label: string;
  title: string;
  /** What the module covers, in a sentence, for the Map. Every written module has one. */
  summary?: string;
  mode: ModuleMode;
  /** The lessons written so far, in order. An empty list means the module is planned. */
  lessons: string[];
};

export type Track = {
  id: TrackId;
  number: number;
  title: string;
  /** Planned hours, from the plan. */
  hours: number;
  /** One line on what the track is for. */
  summary: string;
  /** Foundations has two strands that run side by side; other tracks have one. */
  strands: {
    id: string;
    title: string;
    /** A word for the Map's subject column, as Axiom's "Mathematics", when the title is longer. */
    short?: string;
    modules: Module[];
  }[];
};

/** One concept at one depth: a node of the graph. */
export type Concept = {
  /** Stable and namespaced, such as "py.print" or "num.place-value". */
  id: string;
  title: string;
};

/** A question as the browser sees it: never its answer. */
export type QuestionSpec =
  | { id: string; kind: "number"; code?: string }
  | { id: string; kind: "expression" }
  /** Options are plain text; text between backticks is shown as code. */
  | { id: string; kind: "choice"; options: string[]; code?: string }
  /** Read the code and type exactly what it prints. */
  | { id: string; kind: "output"; code: string }
  /** Write code in the editor until every test passes. */
  | { id: string; kind: "code"; fileName: string; starterCode: string; tests: string };

export type QuickQuestionSpec = Exclude<QuestionSpec, { kind: "code" }>;
export type CodeQuestionSpec = Extract<QuestionSpec, { kind: "code" }>;

/** A piece of code the learner can open in the editor and run, with nothing to mark. */
export type TryItSpec = { id: string; fileName: string; code: string };

export type LessonSpec = {
  id: string;
  title: string;
  /** The lead under the title: what the lesson gives you. */
  dek: string;
  /** About how long it takes, in minutes. */
  minutes: number;
  /** The concepts this lesson teaches first. */
  teaches: Concept[];
  /** Concepts it builds on, each taught by an earlier lesson. */
  requires: string[];
  /** Earlier concepts it deliberately exercises again. */
  revisits?: string[];
  /** Every question, in the order the page asks them. */
  questions: QuestionSpec[];
  /** Code to try in the editor, in the order the page shows it. */
  tries?: TryItSpec[];
};

/** How CI checks a quick question's key against a real run of the code it shows. */
export type RunCheck =
  /** The correct option, between its backticks, is exactly what the code prints. */
  | "stdout"
  /** The correct option, between its backticks, is the name of the error the code stops with. */
  | "error"
  /** The key's number is the line of the code that its error points to. */
  | "line"
  /** After the code runs, this Python expression equals the key's number. */
  | { value: string };

export type QuickKey = {
  key: AnswerKey;
  /** Why the answer is right; shown only once it is solved. */
  explanation: string;
  run?: RunCheck;
};

/** A code question's model answer, which must pass every test. */
export type CodeKey = { solution: string };

export type LessonKey = Record<string, QuickKey | CodeKey>;

export function defineLesson(spec: LessonSpec): LessonSpec {
  return spec;
}

export function defineKey(key: LessonKey): LessonKey {
  return key;
}
