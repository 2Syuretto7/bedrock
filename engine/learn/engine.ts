/**
 * The Learn engine: what one press of Learn does. A pure function of the
 * concept graph and the learner's state, so it can be tested on thousands of
 * simulated learners.
 *
 * A lesson is learnt once. Learn never sends the learner back to a lesson
 * they have finished: ideas that need more work come back in the five
 * spaced review questions that open every later lesson (./review), and
 * "Practise again" on a finished lesson's page is the learner's own choice.
 *
 *  1. Finish what is open: an unfinished lesson, with its questions.
 *  2. Mark milestones: a mini-capstone or capstone whose concepts have all
 *     passed Practice comes next, until it is passed, once the last lesson
 *     it closes is three days old. Lessons beyond a cluster wait for the
 *     capstone that closes it.
 *  3. Teach the next lesson. Ready first: one whose every prerequisite is
 *     mastered and still remembered (the gate), preferring one that shares
 *     an edge with the previous lesson. When no lesson is ready, a lesson
 *     whose prerequisites have all been taught comes next, so a slip never
 *     stops the learner: its review questions work on what is weak.
 *  4. When no lesson can come next, a capstone whose concepts have all been
 *     taught, even if not all are past Practice yet, or its last lesson is
 *     recent; one whose concepts have all passed Practice first. The
 *     capstone's page opens for it (lib/capstone/open.ts).
 *  5. Rest, when nothing is left.
 */
import {
  MASTERY,
  isSolid,
  memoryNow,
  type ConceptProgress,
  type TypicalDifficulty,
} from "./mastery";

export type EngineConcept = { id: string; title: string; subject: "python" | "mathematics" };
export type EngineEdge = { from: string; to: string; type: string };
export type EngineLesson = { id: string; title: string; teaches: string[]; bridge?: string };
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
      previousLessonId: string | null;
      bridge: boolean;
      reason: string;
      line: string;
      scores: Record<string, number>;
    }
  | { action: "milestone"; capstoneId: string; resume: boolean; reason: string; line: string }
  | { action: "rest"; reason: string; line: string };

export const WEIGHTS = {
  link: 0.35,
  unlock: 0.25,
  balance: 0.2,
  spiral: 0.1,
  readiness: 0.1,
} as const;

const HORIZONTAL = new Set(["revisits", "formalises", "applies", "contrasts"]);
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

/** Undirected distances from a set of concepts, over every kind of edge. */
function distancesFrom(graph: EngineGraph, start: string[]): Map<string, number> {
  const neighbours = new Map<string, string[]>();
  for (const e of graph.edges) {
    neighbours.set(e.from, [...(neighbours.get(e.from) ?? []), e.to]);
    neighbours.set(e.to, [...(neighbours.get(e.to) ?? []), e.from]);
  }
  const dist = new Map<string, number>(start.map((s) => [s, 0]));
  const queue = [...start];
  while (queue.length) {
    const c = queue.shift()!;
    for (const n of neighbours.get(c) ?? []) {
      if (!dist.has(n)) {
        dist.set(n, dist.get(c)! + 1);
        queue.push(n);
      }
    }
  }
  return dist;
}

/** The strongest link between two lessons: 1 for requires, 0.8 horizontal, 0.4 two steps, else 0. */
function linkScore(graph: EngineGraph, prev: EngineLesson | null, lesson: EngineLesson): number {
  if (!prev) return 0;
  const a = new Set(prev.teaches);
  const b = new Set(lesson.teaches);
  let best = 0;
  for (const e of graph.edges) {
    const joins = (a.has(e.from) && b.has(e.to)) || (b.has(e.from) && a.has(e.to));
    if (!joins) continue;
    best = Math.max(best, e.type === "requires" ? 1 : HORIZONTAL.has(e.type) ? 0.8 : 0);
  }
  if (best > 0) return best;
  const dist = distancesFrom(graph, prev.teaches);
  return lesson.teaches.some((c) => dist.get(c) === 2) ? 0.4 : 0;
}

function sharesEdge(graph: EngineGraph, prev: EngineLesson, lesson: EngineLesson): boolean {
  const a = new Set(prev.teaches);
  const b = new Set(lesson.teaches);
  return graph.edges.some((e) => (a.has(e.from) && b.has(e.to)) || (b.has(e.from) && a.has(e.to)));
}

const title = (graph: EngineGraph, id: string) => graph.concepts.get(id)?.title ?? id;

/**
 * The capstone a lesson waits for, if any: one that closes a prerequisite of
 * the lesson, is not passed, and does not close the lesson's own concepts
 * (lessons inside a cluster lead up to its capstone, so they never wait).
 */
export function waitingFor(
  graph: EngineGraph,
  s: LearnerSnapshot,
  lesson: EngineLesson,
): EngineCapstone | null {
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
    prerequisitesOf(graph, lesson).every((p) => isSolid(s.progress.get(p), s.now)) &&
    !waitingFor(graph, s, lesson)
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

function lastLesson(graph: EngineGraph, s: LearnerSnapshot): EngineLesson | null {
  let best: { lesson: EngineLesson; at: number } | null = null;
  for (const lesson of graph.lessons) {
    const st = s.lessons.get(lesson.id);
    if (!st) continue;
    const at = (st.completedAt ?? st.startedAt).getTime();
    if (!best || at > best.at) best = { lesson, at };
  }
  return best?.lesson ?? null;
}

/** Concepts that would open once this lesson's concepts are mastered. */
function unlocks(graph: EngineGraph, s: LearnerSnapshot, lesson: EngineLesson): string[] {
  const after = new Set(lesson.teaches);
  const opened: string[] = [];
  for (const other of graph.lessons) {
    if (other.id === lesson.id || s.lessons.has(other.id)) continue;
    const pre = prerequisitesOf(graph, other);
    if (pre.length === 0 || !pre.some((p) => after.has(p))) continue;
    if (
      pre.every((p) => after.has(p) || isSolid(s.progress.get(p), s.now)) &&
      !waitingFor(graph, s, other)
    )
      opened.push(...other.teaches);
  }
  return opened;
}

function milestone(s: LearnerSnapshot, capstone: EngineCapstone, mastered: boolean): Decision {
  const resume = !!s.capstones?.get(capstone.id)?.started;
  const kind = capstone.kind === "mini" ? "mini-capstone" : "capstone";
  const hours =
    capstone.minutes >= 90
      ? `${Math.round(capstone.minutes / 30) / 2} hours`
      : `${capstone.minutes} minutes`;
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

/** The lesson to teach next from those that can come next, with why. */
function chooseLesson(
  graph: EngineGraph,
  s: LearnerSnapshot,
  candidates: EngineLesson[],
  ready: boolean,
): Decision {
  const prev = lastLesson(graph, s);
  let pool = candidates;
  let bridge = false;
  if (prev) {
    const linked = candidates.filter((l) => sharesEdge(graph, prev, l));
    if (linked.length > 0) {
      pool = linked;
    } else {
      const dist = distancesFrom(graph, prev.teaches);
      const d = (l: EngineLesson) => Math.min(...l.teaches.map((c) => dist.get(c) ?? Infinity));
      const nearest = Math.min(...candidates.map(d));
      pool = candidates.filter((l) => d(l) === nearest);
      bridge = true;
    }
  }

  const mastered = [...s.progress.entries()].filter(([, p]) => p.masteredAt);
  const bySubject = { python: 0, mathematics: 0 };
  for (const [id] of mastered) {
    const c = graph.concepts.get(id);
    if (c) bySubject[c.subject]++;
  }
  const lagging =
    bySubject.python === bySubject.mathematics
      ? null
      : bySubject.python < bySubject.mathematics
        ? "python"
        : "mathematics";

  const unlockCounts = new Map(pool.map((l) => [l.id, unlocks(graph, s, l).length]));
  const maxUnlock = Math.max(1, ...unlockCounts.values());

  const scored = pool.map((l, order) => {
    const subject = graph.concepts.get(l.teaches[0])?.subject;
    const pre = prerequisitesOf(graph, l);
    const readiness =
      pre.length === 0
        ? 1
        : Math.min(
            ...pre.map((p) => {
              const memory =
                (memoryNow(s.progress.get(p)?.memory ?? null, s.now) - MASTERY.memoryFloor) /
                (1 - MASTERY.memoryFloor);
              return Math.max(0, Math.min(1, memory));
            }),
          );
    const spiral = graph.edges.some(
      (e) =>
        HORIZONTAL.has(e.type) &&
        l.teaches.includes(e.to) &&
        (() => {
          const p = s.progress.get(e.from);
          return !!p?.masteredAt && s.now.getTime() - p.masteredAt.getTime() >= 7 * DAY;
        })(),
    )
      ? 1
      : 0;
    const parts = {
      link: linkScore(graph, prev, l),
      unlock: (unlockCounts.get(l.id) ?? 0) / maxUnlock,
      balance: lagging === null ? 0.5 : subject === lagging ? 1 : 0,
      spiral,
      readiness,
    };
    const total =
      WEIGHTS.link * parts.link +
      WEIGHTS.unlock * parts.unlock +
      WEIGHTS.balance * parts.balance +
      WEIGHTS.spiral * parts.spiral +
      WEIGHTS.readiness * parts.readiness;
    return { lesson: l, total, order };
  });
  scored.sort((a, b) => b.total - a.total || a.order - b.order);
  const choice = scored[0].lesson;
  const pre = prerequisitesOf(graph, choice);
  const base = buildsOnLesson(graph, s, pre, prev);
  const builds = base ? base.title : pre.length ? title(graph, pre[0]) : null;
  const line = `${choice.title}: ${builds ? `builds on ${builds}` : "where it all starts"}`;
  const weak = pre.filter((p) => !isSolid(s.progress.get(p), s.now));
  return {
    action: "lesson",
    lessonId: choice.id,
    previousLessonId: prev?.id ?? null,
    bridge,
    reason: !ready
      ? `No lesson has every prerequisite mastered; ${choice.title} builds only on ideas already taught, and its review questions come back to ${listTitles(weak.map((p) => title(graph, p)))}.`
      : bridge
        ? `No open lesson shares an edge with ${prev!.title}; ${choice.title} is the nearest in the graph.`
        : prev
          ? `${choice.title} links to ${prev.title} and every prerequisite is mastered.`
          : `${choice.title} has no prerequisites.`,
    line,
    scores: Object.fromEntries(
      scored.map((x) => [x.lesson.id, Math.round(x.total * 1000) / 1000]),
    ),
  };
}

export function decide(graph: EngineGraph, s: LearnerSnapshot): Decision {
  // 1. Finish what is open: an unfinished lesson, never a finished one.
  const openLesson = s.openSet?.context === "lesson" ? graph.lessons.find((l) => l.id === s.openSet!.lessonId) : undefined;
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
  const underWay = capstoneWhere(graph, s, () => true, (id) => !!s.capstones?.get(id)?.started);
  if (underWay) return milestone(s, underWay, true);
  const practised = (id: string) => !!s.progress.get(id)?.masteredAt;
  const settled = (id: string) => {
    const c = graph.capstones?.find((x) => x.id === id);
    return !!c && settledFor(graph, s, c);
  };
  const capstone = capstoneWhere(graph, s, practised, settled);
  if (capstone) return milestone(s, capstone, true);

  // 3. The next lesson: one whose prerequisites are all mastered and remembered,
  //    and failing that one whose prerequisites have all been taught.
  const unseen = graph.lessons.filter((l) => !s.lessons.has(l.id) && !waitingFor(graph, s, l));
  const ready = unseen.filter((l) => open(graph, s, l));
  if (ready.length > 0) return chooseLesson(graph, s, ready, true);
  const taught = taughtConcepts(graph, s);
  const reachable = unseen.filter((l) => prerequisitesOf(graph, l).every((p) => taught.has(p)));
  if (reachable.length > 0) return chooseLesson(graph, s, reachable, false);

  // 4. No lesson can come next: a capstone whose concepts have all been taught, however recently,
  //    one whose concepts have all passed Practice first.
  const taughtCapstone = capstoneWhere(graph, s, practised) ?? capstoneWhere(graph, s, (id) => taught.has(id));
  if (taughtCapstone) return milestone(s, taughtCapstone, taughtCapstone.closes.every(practised));

  // 5. Rest.
  const grading = (graph.capstones ?? []).find((c) => s.capstones?.get(c.id)?.waiting);
  if (grading) {
    return {
      action: "rest",
      reason: `${grading.title} is being graded.`,
      line: `${grading.title} is being graded. The result is shown when it is ready.`,
    };
  }
  const resting = (graph.capstones ?? []).find((c) => {
    const st = s.capstones?.get(c.id);
    return !st?.passed && !!st?.restUntil && st.restUntil.getTime() > s.now.getTime();
  });
  if (resting) {
    return {
      action: "rest",
      reason: `${resting.title} is resting after a round that fell short.`,
      line: `${resting.title} opens again once its rest is over. Come back then.`,
    };
  }
  const remaining = graph.lessons.filter((l) => !s.lessons.has(l.id)).length;
  return {
    action: "rest",
    reason: remaining === 0 ? "Every open lesson is learnt." : "Nothing is ready yet.",
    line:
      remaining === 0
        ? "Everything open is learnt. New lessons arrive with the next batch."
        : "Nothing is ready yet. Come back tomorrow.",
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
