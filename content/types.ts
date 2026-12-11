/**
 * The shape of Bedrock's content. Content is code: every track, module,
 * lesson and question is a typed file in content/, checked in CI
 * (tests/unit/content.test.ts and tests/unit/bank.test.ts) before it can
 * merge.
 *
 * A lesson is four files in content/lessons/<id>/:
 *
 * - lesson.ts: what the page needs and the browser may see. The title, the
 *   concepts it teaches and relies on, and any code to try.
 * - body.tsx: the lesson itself, one page in one flow. A `<Slot id>` after
 *   each idea marks where its practice questions sit, as in Axiom.
 * - questions.ts and generators.ts: the lesson's bank of questions, written
 *   ones and ones generated afresh from a seed, each tagged with the idea it
 *   practises, quick or slow, and the slot it follows (engine/learn/items.ts).
 *   Server only, since each carries its answer.
 */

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
  /** The module's name wherever a learner sees it: its topic, such as "Algebra", never a number. */
  title: string;
  /** What the module covers, in a sentence, for the Map. Every written module has one. */
  summary?: string;
  mode: ModuleMode;
  /** The lessons written so far, in order. An empty list means the module is planned. */
  lessons: string[];
  /**
   * Published modules are open everywhere; a draft is open only in previews,
   * development and tests, so work in progress can be tried end to end, as
   * Axiom's draft batches are (`draftsVisible` in content/curriculum.ts).
   */
  status: ModuleStatus;
};

export type ModuleStatus = "draft" | "published";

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

/**
 * How two ideas are linked besides requires and revisits, read from `to`'s
 * side: `to` makes `from` exact (formalises), puts it to use (applies), or
 * contrasts with it (contrasts).
 */
export type LinkType = "formalises" | "applies" | "contrasts";
export const LINK_TYPES: readonly LinkType[] = ["formalises", "applies", "contrasts"];

export type IdeaLink = {
  type: LinkType;
  from: string;
  to: string;
  /** A sentence on the link, for the idea's page. */
  note?: string;
};

/** One concept at one depth: a node of the graph. */
export type Concept = {
  /** Stable and namespaced, such as "py.print" or "num.place-value". */
  id: string;
  title: string;
};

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
  /**
   * Optional links between ideas, as Axiom's: one end is an idea this lesson
   * teaches, the other any idea, earlier or later, in either strand. They
   * show on an idea's page and weigh in Learn's link scores, but only
   * `requires` gates.
   */
  links?: IdeaLink[];
  /** Code to try in the editor, in the order the page shows it. */
  tries?: TryItSpec[];
};

export function defineLesson(spec: LessonSpec): LessonSpec {
  return spec;
}

/**
 * The syllabus (content/syllabus/): every module planned from the concepts
 * it must teach deeply, densely and rigorously, as Arnav set. Concepts are
 * grouped into lessons of two to four closely linked ones, each about 50
 * minutes, and the module's lesson count falls out of that grouping: never
 * a number every module shares.
 */
export type PlannedConcept = {
  /** The id a written lesson teaches it by, and mastery is kept under. */
  id: string;
  /** One concept, said in a short line: never a bundle of several. */
  title: string;
};

export type PlannedLesson = {
  id: string;
  title: string;
  /** Two to four closely linked concepts, in the order the lesson teaches them. */
  concepts: PlannedConcept[];
};

export type ModulePlan = {
  /** The module's id in content/curriculum.ts. */
  module: string;
  /**
   * Why the module has as many lessons as it has, starting with the count in
   * words ("Fourteen lessons: …"), so the count is defended, not defaulted.
   */
  why: string;
  lessons: PlannedLesson[];
  /**
   * For a written module the audit found sized wrongly or thin: what its
   * rewrite changes. Removed once its written lessons match the plan.
   */
  rewrite?: string;
};
