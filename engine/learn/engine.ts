/**
 * The Learn engine: what one press of Learn does. A pure function of the
 * concept graph and the learner's state, so it can be tested on thousands of
 * simulated learners.
 *
 * Learn follows one path, as Arnav set: the open lessons in the order the
 * Map lists them (graph.lessons, from PATH in content/curriculum.ts), one
 * after another. A lesson is learnt once. Learn never sends the learner
 * back to a lesson they have finished: ideas that need more work come back
 * in the five spaced review questions that open every later lesson
 * (./review), and "Practise again" on a finished lesson's page is the
 * learner's own choice.
 *
 *  1. Finish what is open: an unfinished lesson, with its questions.
 *  2. Mark milestones: a mini-capstone or capstone under way, or one whose
 *     concepts have all passed Practice, once the last lesson it closes is
 *     three days old.
 *  3. Teach the next lesson on the path: the first not yet begun. When it
 *     builds on ideas a capstone closes that is not yet passed, that
 *     capstone comes first, at once; while it is graded or resting, Learn
 *     rests rather than skip ahead.
 *  4. When every lesson is learnt, a capstone whose concepts have all been
 *     taught, one whose concepts have all passed Practice first. The
 *     capstone's page opens for it (lib/capstone/open.ts).
 *  5. Rest, when nothing is left.
 */
import { isSolid, type ConceptProgress, type TypicalDifficulty } from "./mastery";

export type EngineConcept = { id: string; title: string; subject: "python" | "mathematics" };
export type EngineEdge = { from: string; to: string; type: string };
export type EngineLesson = { id: string; title: string; teaches: string[] };
export type EngineCapstone = {
  id: string;
  kind: "mini" | "full";
  title: string;
  /** The concepts it closes. */
  closes: string[];
  minutes: number;
};

export type EngineGraph = {
  concepts: Map<string, EngineConcept>;
  edges: EngineEdge[];
  /** Lessons open to the learner, in teaching order. */
  lessons: EngineLesson[];
  typical: Map<string, TypicalDifficulty>;
  /** Capstones open to the learner, in teaching order. */
  capstones?: EngineCapstone[];
};

export type CapstoneStanding = {
  started: boolean;
  passed: boolean;
  /** When it passed, if it has. */
  passedAt?: Date | null;
  /** Submitted and being graded. */
  waiting: boolean;
  /** After a round falls short, a fresh round opens at this time. */
  restUntil: Date | null;
};

export type LessonState = {
  status: "started" | "completed";
  startedAt: Date;
  completedAt: Date | null;
};

export type LearnerSnapshot = {
  now: Date;
  progress: Map<string, ConceptProgress>;
  lessons: Map<string, LessonState>;
  /**
   * The open set of questions on an unfinished lesson, if there is one. A
   * set opened by "Practise again" on a finished lesson is not this: it is
   * there when the learner goes back to it, and Learn never sends them.
   */
  openSet: {
    id: string;
    context: "lesson" | "review";
    lessonId: string | null;
    conceptIds: string[];
  } | null;
  /** Capstones the learner has begun. */
  capstones?: Map<string, CapstoneStanding>;
};

export type Decision =
  | { action: "resume"; kind: "practice"; setId: string; lessonId: string; reason: string; line: string }
  | { action: "resume"; kind: "lesson"; lessonId: string; reason: string; line: string }
  | {
      action: "lesson";
      lessonId: string;
      /** The lesson before it on the path, if any. */
      previousLessonId: string | null;
      /** Its place on the path, from 1, of so many. */
      step: number;
      steps: number;
      reason: string;
      line: string;
    }
  | { action: "milestone"; capstoneId: string; resume: boolean; reason: string; line: string }
  | {
      action: "rest";
      reason: string;
      line: string;
      /** The capstone being graded or resting, when that is what Learn waits for. */
      capstoneId?: string;
    };

const DAY = 86_400_000;

function listTitles(titles: string[]): string {
  if (titles.length <= 1) return titles[0] ?? "";
  return `${titles.slice(0, -1).join(", ")} and ${titles.at(-1)}`;
}

/** Prerequisites of a lesson: requires edges into its concepts from outside it. */
export function prerequisitesOf(graph: EngineGraph, lesson: EngineLesson): string[] {
  const inside = new Set(lesson.teaches);
  const pre = new Set<string>();
  for (const e of graph.edges) {
    if (e.type === "requires" && inside.has(e.to) && !inside.has(e.from)) pre.add(e.from);
  }
  return [...pre];
}

const title = (graph: EngineGraph, id: string) => graph.concepts.get(id)?.title ?? id;

/**
 * The capstone a lesson waits for, if any: one that closes a prerequisite of
 * the lesson, is not passed, and does not close the lesson's own concepts
 * (lessons inside a cluster lead up to its capstone, so they never wait).
 */
export function waitingFor(graph: EngineGraph, s: LearnerSnapshot, lesson: EngineLesson): EngineCapstone | null {
  const pre = prerequisitesOf(graph, lesson);
  return (
    (graph.capstones ?? []).find(
      (c) =>
        !s.capstones?.get(c.id)?.passed &&
        pre.some((p) => c.closes.includes(p)) &&
        !lesson.teaches.every((t) => c.closes.includes(t)),
    ) ?? null
  );
}

/** Every prerequisite is solid, and no capstone holds the lesson back: the gate. */
function open(graph: EngineGraph, s: LearnerSnapshot, lesson: EngineLesson): boolean {
  return (
    prerequisitesOf(graph, lesson).every((p) => isSolid(s.progress.get(p), s.now)) && !waitingFor(graph, s, lesson)
  );
}

/** Ideas taught in a finished lesson, or mastered. */
export function taughtConcepts(graph: EngineGraph, s: LearnerSnapshot): Set<string> {
  const taught = new Set<string>();
  for (const lesson of graph.lessons) {
    if (s.lessons.get(lesson.id)?.status === "completed") for (const c of lesson.teaches) taught.add(c);
  }
  for (const [id, p] of s.progress) if (p.masteredAt) taught.add(id);
  return taught;
}

/**
 * A capstone whose every concept passes the test given, and that is neither
 * passed, being graded, nor resting.
 */
function capstoneWhere(
  graph: EngineGraph,
  s: LearnerSnapshot,
  ready: (conceptId: string) => boolean,
  only: (capstoneId: string) => boolean = () => true,
): EngineCapstone | null {
  return (
    (graph.capstones ?? []).find((c) => {
      if (!only(c.id)) return false;
      const st = s.capstones?.get(c.id);
      if (st?.passed || st?.waiting) return false;
      if (st?.restUntil && st.restUntil.getTime() > s.now.getTime()) return false;
      return c.closes.every(ready);
    }) ?? null
  );
}

/**
 * Days from the last lesson a capstone closes to the capstone: it asks what
 * has been kept, not what was just read. Sooner only when nothing else can
 * come next.
 */
export const CAPSTONE_AFTER_DAYS = 3;

/** The lessons a capstone closes were all finished long enough ago for it to come next. */
function settledFor(graph: EngineGraph, s: LearnerSnapshot, capstone: EngineCapstone): boolean {
  const closes = new Set(capstone.closes);
  let last = -Infinity;
  for (const lesson of graph.lessons) {
    if (!lesson.teaches.some((c) => closes.has(c))) continue;
    const st = s.lessons.get(lesson.id);
    if (st) last = Math.max(last, (st.completedAt ?? st.startedAt).getTime());
  }
  return s.now.getTime() - last >= CAPSTONE_AFTER_DAYS * DAY;
}

function milestone(s: LearnerSnapshot, capstone: EngineCapstone, mastered: boolean): Decision {
  const resume = !!s.capstones?.get(capstone.id)?.started;
  const kind = capstone.kind === "mini" ? "mini-capstone" : "capstone";
  const hours =
    capstone.minutes >= 90 ? `${Math.round(capstone.minutes / 30) / 2} hours` : `${capstone.minutes} minutes`;
  return {
    action: "milestone",
    capstoneId: capstone.id,
    resume,
    reason: resume
      ? `The ${kind} ${capstone.title} is under way.`
      : mastered
        ? `Every concept ${capstone.title} closes has passed Practice, so the ${kind} has unlocked.`
        : `Every concept ${capstone.title} closes has been taught and no lesson can come first, so the ${kind} comes next.`,
    line: resume
      ? `${capstone.title}: pick up your ${kind}`
      : `${capstone.title}: the ${kind} has unlocked, about ${hours}`,
  };
}

/**
 * The one lesson the home page's line says the next lesson builds on: the
 * lesson just learnt when it teaches a prerequisite, and otherwise the
 * prerequisite's lesson learnt most recently. Axiom's line names an idea a
 * side because each of its lessons teaches one; Bedrock's teach several
 * ideas, stated as sentences, so the line names a lesson, and only one,
 * to stay one short line ("Arithmetic in Python: builds on Your first program").
 */
function buildsOnLesson(
  graph: EngineGraph,
  s: LearnerSnapshot,
  pre: string[],
  prev: EngineLesson | null,
): EngineLesson | null {
  const lessons = graph.lessons.filter((l) => l.teaches.some((c) => pre.includes(c)));
  if (prev && lessons.includes(prev)) return prev;
  const learnt = (l: EngineLesson) => {
    const st = s.lessons.get(l.id);
    return st ? (st.completedAt ?? st.startedAt).getTime() : -Infinity;
  };
  return lessons.reduce<EngineLesson | null>((best, l) => (!best || learnt(l) > learnt(best) ? l : best), null);
}

/** The lesson at this place on the path, with why it comes now and the one line the home page shows. */
function teach(graph: EngineGraph, s: LearnerSnapshot, index: number): Decision {
  const lesson = graph.lessons[index];
  const prev = index > 0 ? graph.lessons[index - 1] : null;
  const pre = prerequisitesOf(graph, lesson);
  const base = buildsOnLesson(graph, s, pre, prev);
  const builds = base ? base.title : pre.length ? title(graph, pre[0]) : null;
  const weak = pre.filter((p) => !isSolid(s.progress.get(p), s.now));
  return {
    action: "lesson",
    lessonId: lesson.id,
    previousLessonId: prev?.id ?? null,
    step: index + 1,
    steps: graph.lessons.length,
    reason: `${prev ? `${lesson.title} comes next on the path, after ${prev.title}` : `${lesson.title} is where the path starts`}${
      weak.length > 0 ? `; its review questions come back to ${listTitles(weak.map((p) => title(graph, p)))}` : ""
    }.`,
    line: `${lesson.title}: ${builds ? `builds on ${builds}` : "where it all starts"}`,
  };
}

function gradingRest(capstone: EngineCapstone): Decision {
  return {
    action: "rest",
    capstoneId: capstone.id,
    reason: `${capstone.title} is being graded.`,
    line: `${capstone.title} is being graded. The result is shown when it is ready.`,
  };
}

function restingRest(capstone: EngineCapstone): Decision {
  return {
    action: "rest",
    capstoneId: capstone.id,
    reason: `${capstone.title} is resting after a round that fell short.`,
    line: `${capstone.title} opens again once its rest is over. Come back then.`,
  };
}

export function decide(graph: EngineGraph, s: LearnerSnapshot): Decision {
  // 1. Finish what is open: an unfinished lesson, never a finished one.
  const openLesson =
    s.openSet?.context === "lesson" ? graph.lessons.find((l) => l.id === s.openSet!.lessonId) : undefined;
  if (s.openSet && openLesson && s.lessons.get(openLesson.id)?.status !== "completed") {
    return {
      action: "resume",
      kind: "practice",
      setId: s.openSet.id,
      lessonId: openLesson.id,
      reason: `The questions of ${openLesson.title} are open.`,
      line: `${openLesson.title}: finish the lesson`,
    };
  }
  for (const lesson of graph.lessons) {
    if (s.lessons.get(lesson.id)?.status === "started") {
      return {
        action: "resume",
        kind: "lesson",
        lessonId: lesson.id,
        reason: `The lesson ${lesson.title} was started and not finished.`,
        line: `${lesson.title}: pick up where you left off`,
      };
    }
  }

  // 2. A milestone: a capstone under way, or one whose concepts are all mastered, comes next.
  const underWay = capstoneWhere(
    graph,
    s,
    () => true,
    (id) => !!s.capstones?.get(id)?.started,
  );
  if (underWay) return milestone(s, underWay, true);
  const practised = (id: string) => !!s.progress.get(id)?.masteredAt;
  const settled = (id: string) => {
    const c = graph.capstones?.find((x) => x.id === id);
    return !!c && settledFor(graph, s, c);
  };
  const capstone = capstoneWhere(graph, s, practised, settled);
  if (capstone) return milestone(s, capstone, true);

  // 3. The next lesson on the path: the first not yet begun. Its capstone first, if it waits for one.
  const index = graph.lessons.findIndex((l) => !s.lessons.has(l.id));
  if (index >= 0) {
    const held = waitingFor(graph, s, graph.lessons[index]);
    if (!held) return teach(graph, s, index);
    const st = s.capstones?.get(held.id);
    if (st?.waiting) return gradingRest(held);
    if (st?.restUntil && st.restUntil.getTime() > s.now.getTime()) return restingRest(held);
    return milestone(s, held, held.closes.every(practised));
  }
  const taught = taughtConcepts(graph, s);

  // 4. Every lesson learnt: a capstone whose concepts have all been taught, however recently,
  //    one whose concepts have all passed Practice first.
  const taughtCapstone = capstoneWhere(graph, s, practised) ?? capstoneWhere(graph, s, (id) => taught.has(id));
  if (taughtCapstone) return milestone(s, taughtCapstone, taughtCapstone.closes.every(practised));

  // 5. Rest.
  const grading = (graph.capstones ?? []).find((c) => s.capstones?.get(c.id)?.waiting);
  if (grading) return gradingRest(grading);
  const resting = (graph.capstones ?? []).find((c) => {
    const st = s.capstones?.get(c.id);
    return !st?.passed && !!st?.restUntil && st.restUntil.getTime() > s.now.getTime();
  });
  if (resting) return restingRest(resting);
  return {
    action: "rest",
    reason: "Every open lesson is learnt.",
    line: "Everything open is learnt. New lessons arrive with the next batch.",
  };
}

/**
 * For tests and logs: every requires prerequisite is solid at the moment of
 * choosing, and no capstone the lesson waits for is unpassed.
 */
export function gateHolds(graph: EngineGraph, s: LearnerSnapshot, lessonId: string): boolean {
  const lesson = graph.lessons.find((l) => l.id === lessonId);
  return !!lesson && open(graph, s, lesson);
}
