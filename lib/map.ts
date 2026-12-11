/**
 * The Map's view of the curriculum: every lesson in the order it is taught
 * and where the learner stands with it, as Arnav set, and within a lesson
 * each idea, as Axiom's Map shows them, with what it builds on and what it
 * opens the way to. Pure: it reads the content and a learner's standing,
 * and the pages load the standing (lib/learn/standing.ts).
 */
import { lessonOpen, moduleOf, pathLessons, pathModules, SEQUENCE } from "@/content/curriculum";
import { LESSONS } from "@/content/lessons";
import { lessonLinks, type HorizontalLink } from "@/content/links";
import type { Concept, LessonSpec, Module, Track } from "@/content/types";
import {
  groupMastered,
  ideaMastered,
  lessonMastery,
  masteredAt,
  stages,
  type IdeaFacts,
  type LessonMastery,
  type RecallState,
  type Stage,
} from "@/engine/learn/ladder";
import { newIdeasIn, type Learnt } from "@/engine/learn/engine";
import { dueAt, memoryNow, type ConceptProgress } from "@/engine/learn/mastery";
import { recallWanted } from "@/engine/learn/review";

/**
 * Where the learner stands with an idea, by Axiom's rules, with mastery over
 * time (engine/learn/ladder.ts), and in words that say plainly what has
 * happened and what is left. In the order an idea moves through them:
 * locked while its lesson comes later on the path; next while its lesson
 * is the next one Learn opens; started while that lesson is open; learnt
 * once the lesson is complete but a question on it was missed first time,
 * so Practice is still to pass; practised once Practice has passed and
 * Recall and the mini-capstone are left; mastered once those pass too; and
 * review due, either way, while a recall is wanted (its recall date has
 * come, or, past Recall, its predicted recall has faded to 90 per cent).
 */
export type ConceptStatus = "mastered" | "practised" | "review" | "learnt" | "started" | "next" | "locked";

/**
 * Where the learner stands with a lesson, on the Map, as Arnav set: the
 * Map lists lessons, and a lesson lists its ideas. In the order a lesson
 * moves through them: locked while it comes later on the path; next while
 * it is the next one Learn opens; started while it is open and not yet
 * complete; complete once every question in it is right; mastered once
 * every idea it teaches is too; and review due, either way, while a recall
 * on one of its ideas is wanted.
 */
export type LessonStatus = "mastered" | "review" | "complete" | "started" | "next" | "locked";

/** Any status the Map or a lesson's list of ideas shows. */
export type MapStatus = ConceptStatus | LessonStatus;

/** Every status with the words that name it. */
export const STATUS_LABEL: Record<MapStatus, string> = {
  mastered: "Mastered",
  complete: "Complete",
  practised: "Practised",
  review: "Review due",
  learnt: "Learnt",
  started: "Started",
  next: "Next to learn",
  locked: "Comes later on the path",
};

/** The same, short enough for a row of the Map. */
export const STATUS_SHORT: Record<MapStatus, string> = {
  mastered: "Mastered",
  complete: "Complete",
  practised: "Practised",
  review: "Review due",
  learnt: "Learnt",
  started: "Started",
  next: "Next",
  locked: "Locked",
};

/** What each status means, in a line, for the Map's key, in the order a lesson moves through them. */
export const LESSON_STATUS_MEANING: [LessonStatus, string][] = [
  ["locked", "It comes later on the path."],
  ["next", "It is the next lesson Learn opens."],
  ["started", "It is open and not yet complete."],
  [
    "complete",
    "Every question in it is right. Its ideas are still to be recalled on later days and closed by the mini-capstone.",
  ],
  ["review", "A recall on one of its ideas is due. It comes in the questions that open your next lesson."],
  [
    "mastered",
    "Complete, and every idea in it practised, recalled twice on later days, and closed by its module's mini-capstone.",
  ],
];

/** What each status of an idea means, in a line, in the order an idea moves through them. */
export const STATUS_MEANING: [ConceptStatus, string][] = [
  ["locked", "Its lesson comes later on the path."],
  ["next", "Its lesson is the next one Learn opens."],
  ["started", "Its lesson is open and not yet complete."],
  ["learnt", "Its lesson is complete, but a question on it was missed first time, so it comes back in reviews."],
  ["practised", "Every question on it was right first time. Two spaced recalls and the mini-capstone are left."],
  ["review", "A recall on it is due. It comes in the questions that open your next lesson."],
  ["mastered", "Practised, recalled twice on later days, and its module's mini-capstone passed."],
];

/** A lesson's state, in words: incomplete, complete or mastered. */
export const LESSON_LABEL: Record<LessonMastery, string> = {
  incomplete: "Incomplete",
  complete: "Complete",
  mastered: "Mastered",
};

/**
 * Where the learner stands: each idea's progress and spaced recalls, which
 * lessons are started or complete and when each was completed, the
 * capstones written and passed, and when it is read.
 */
export type Standing = {
  progress: Map<string, ConceptProgress>;
  lessons: Map<string, "started" | "completed">;
  /** When each complete lesson was completed: the day its ideas passed Theory. */
  completedAt: Map<string, Date>;
  /** Each idea's spaced recalls since Practice (engine/learn/ladder.ts). */
  recalls: Map<string, RecallState>;
  /**
   * The capstones written, with when each passed, or null if not yet: a
   * mini-capstone under every idea it closes, since a pass marks each of
   * them, and a capstone under the track it closes.
   */
  closing: { ideas: Map<string, Date | null>; tracks: Map<string, Date | null> };
  /**
   * The ideas learnt in a lesson (lib/learn/store.ts `loadLearnt`): a complete
   * lesson's idea outside these is one it has gained since, still to learn.
   * Left out, every complete lesson's ideas count as learnt.
   */
  learnt?: Learnt;
  now: Date;
};

/** No progress at all: every idea as it stands before the first lesson. */
export const NO_STANDING: Standing = {
  progress: new Map(),
  lessons: new Map(),
  completedAt: new Map(),
  recalls: new Map(),
  closing: { ideas: new Map(), tracks: new Map() },
  now: new Date(0),
};

const NO_RECALL: RecallState = { passed: 0, passedAt: [], nextFrom: null, lostAt: null };

type Taught = { concept: Concept; lesson: LessonSpec };

let index: Map<string, Taught> | undefined;

/** Every idea an open lesson teaches, by id, with the lesson that teaches it: a draft module's are left out. */
function taught(): Map<string, Taught> {
  if (!index) {
    index = new Map();
    for (const lesson of Object.values(LESSONS).filter((l) => lessonOpen(l.id))) {
      for (const concept of lesson.teaches) index.set(concept.id, { concept, lesson });
    }
  }
  return index;
}

/** The ideas a complete lesson has gained since it was completed, which it opens again to teach. */
export function gainedIdeas(lessonId: string, s: Standing): string[] {
  const lesson = Object.hasOwn(LESSONS, lessonId) ? LESSONS[lessonId] : null;
  if (!lesson) return [];
  return newIdeasIn(
    { id: lessonId, teaches: lesson.teaches.map((c) => c.id) },
    s.lessons.get(lessonId) === "completed",
    s.learnt,
  );
}

/** Whether the idea is one its complete lesson has gained since, still to learn. */
function gained(id: string, s: Standing): boolean {
  const lesson = taught().get(id)?.lesson.id;
  return lesson !== undefined && gainedIdeas(lesson, s).includes(id);
}

/** When its lesson was completed: Theory passed, and when. An idea the lesson has gained since waits for its own questions. */
function theoryAt(id: string, s: Standing): Date | null {
  const lesson = taught().get(id)?.lesson.id;
  if (lesson === undefined || s.lessons.get(lesson) !== "completed" || gained(id, s)) return null;
  return s.completedAt.get(lesson) ?? null;
}

/** The track an idea is taught in. */
function trackOfIdea(id: string): Track | null {
  const lesson = taught().get(id)?.lesson.id;
  return lesson ? (moduleOf(lesson)?.track ?? null) : null;
}

/** What the ladder needs to know about an idea (engine/learn/ladder.ts). */
function factsOf(id: string, s: Standing): IdeaFacts {
  const closed = (m: Map<string, Date | null>, key: string | undefined) =>
    key !== undefined && m.has(key) ? { passedAt: m.get(key) ?? null } : null;
  return {
    theoryAt: theoryAt(id, s),
    practisedAt: s.progress.get(id)?.masteredAt ?? null,
    recall: s.recalls.get(id) ?? NO_RECALL,
    mini: closed(s.closing.ideas, id),
    capstone: closed(s.closing.tracks, trackOfIdea(id)?.id),
  };
}

/** Mastered over time: Theory, Practice, two spaced recalls in a row and its module's mini-capstone. */
export function isMastered(id: string, s: Standing): boolean {
  return ideaMastered(factsOf(id, s));
}

/** The next lesson on the path: the first not yet begun, as Learn reads it (engine/learn/engine.ts). */
export function nextLessonOf(s: Standing): string | null {
  return pathLessons().find((id) => !s.lessons.has(id)) ?? null;
}

export function conceptStatus(id: string, s: Standing): ConceptStatus {
  const p = s.progress.get(id);
  if (p?.masteredAt) {
    // A recall is wanted: its recall date has come, or, past Recall, its memory is due (engine/learn/review.ts).
    if (recallWanted(p, s.recalls.get(id) ?? NO_RECALL, s.now)) return "review";
    return isMastered(id, s) ? "mastered" : "practised";
  }
  const entry = taught().get(id);
  if (!entry) return "locked";
  const lesson = s.lessons.get(entry.lesson.id);
  // An idea a complete lesson has gained since: the lesson is open again for it.
  if (lesson === "completed") return gained(id, s) ? "started" : "learnt";
  if (lesson === "started" || (p && p.fluencyAttempts + p.reasoningAttempts > 0)) return "started";
  return entry.lesson.id === nextLessonOf(s) ? "next" : "locked";
}

/**
 * A lesson's state: incomplete, complete once every question in it is right,
 * and mastered while every idea it teaches is. Once complete, never below it,
 * unless the lesson gains ideas when its module is written again: it is
 * incomplete again until the questions on those are right.
 */
export function lessonState(lessonId: string, s: Standing): LessonMastery {
  const lesson = Object.hasOwn(LESSONS, lessonId) ? LESSONS[lessonId] : null;
  // A lesson that has gained ideas since it was complete is incomplete until their questions are right.
  const complete = s.lessons.get(lessonId) === "completed" && gainedIdeas(lessonId, s).length === 0;
  return lessonMastery(complete, lesson?.teaches.map((c) => c.id) ?? [], (id) => isMastered(id, s));
}

/**
 * Where the learner stands with a lesson, for its row on the Map: its state
 * (incomplete, complete or mastered), told apart while incomplete into
 * started, next and locked as its ideas are, and review due while a recall
 * on one of its ideas is wanted, as an idea's row says.
 */
export function lessonStatus(lessonId: string, s: Standing): LessonStatus {
  const state = lessonState(lessonId, s);
  const ideas = Object.hasOwn(LESSONS, lessonId) ? LESSONS[lessonId].teaches.map((c) => c.id) : [];
  if (state !== "incomplete") return ideas.some((id) => conceptStatus(id, s) === "review") ? "review" : state;
  // Begun, or complete once and open again for ideas it has gained since.
  if (s.lessons.has(lessonId)) return "started";
  return lessonId === nextLessonOf(s) ? "next" : "locked";
}

/** The ideas of a module's written lessons. */
function moduleIdeas(module: Module): string[] {
  return module.lessons
    .filter((id) => Object.hasOwn(LESSONS, id))
    .flatMap((id) => LESSONS[id].teaches.map((c) => c.id));
}

/** A module is mastered once every idea in it is: its mini-capstone is in each idea's mastery. */
export function moduleMastered(module: Module, s: Standing): boolean {
  return groupMastered(moduleIdeas(module), (id) => isMastered(id, s));
}

/** A track is mastered once every idea in it is and its capstone has passed. */
export function trackMastered(track: Track, s: Standing): boolean {
  const ideas = track.strands.flatMap((strand) => strand.modules.flatMap(moduleIdeas));
  return groupMastered(ideas, (id) => isMastered(id, s), !!s.closing.tracks.get(track.id));
}

/**
 * What a subject is called on the Map, in a word or two as Axiom's
 * "Mathematics" and "Philosophy": the strand in Foundations, the track
 * elsewhere, each by its short name when it has one.
 */
function subjectOf(track: Track, module: Module): string {
  const strand = track.strands.find((s) => s.modules.some((m) => m.id === module.id));
  if (strand?.short) return strand.short;
  return track.strands.length > 1 && strand ? strand.title : track.title;
}

export type MapConcept = {
  id: string;
  title: string;
  subject: string;
  lessonId: string;
  status: ConceptStatus;
  /** Mastered: past Theory, Practice, Recall and its mini-capstone, even when a review has fallen due. */
  mastered: boolean;
};

export type MapLesson = {
  id: string;
  title: string;
  subject: string;
  /** Incomplete, complete or mastered, as the lesson's own page says. */
  state: LessonMastery;
  /** Where the learner stands with it, for its row on the Map. */
  status: LessonStatus;
};

export type MapModule = {
  module: Module;
  track: Track;
  concepts: MapConcept[];
  /** Once every idea in it is mastered, its mini-capstone included. */
  mastered: boolean;
  /** Its lessons, in the order Learn takes them, each with its state. */
  lessons: MapLesson[];
};

export type LessonTally = { lessons: number; complete: number; mastered: number };

/**
 * How a run of lessons stands, as the home page's footer and each module's
 * eyebrow on the Map count it ("61 lessons · 5 complete · 1 mastered"): every
 * lesson, those complete (every question right, mastered ones included,
 * since a mastered lesson is complete and more), and those mastered (complete,
 * and every idea they teach mastered). So mastering a lesson never takes it
 * off the complete count, and mastered is never more than complete.
 */
export function lessonTally(lessons: { state: LessonMastery }[]): LessonTally {
  return {
    lessons: lessons.length,
    complete: lessons.filter((l) => l.state !== "incomplete").length,
    mastered: lessons.filter((l) => l.state === "mastered").length,
  };
}

/** The modules on the path, in the order Learn takes them, as the Map lists them, each with its ideas. */
export function mapModules(s: Standing): MapModule[] {
  return pathModules()
    .filter((module) => module.lessons.some((id) => Object.hasOwn(LESSONS, id)))
    .map((module) => {
      const track = moduleOf(module.lessons[0])!.track;
      const written = module.lessons.filter((id) => Object.hasOwn(LESSONS, id));
      const concepts = written.flatMap((id) =>
        LESSONS[id].teaches.map((concept) => ({
          id: concept.id,
          title: concept.title,
          subject: subjectOf(track, module),
          lessonId: id,
          status: conceptStatus(concept.id, s),
          mastered: isMastered(concept.id, s),
        })),
      );
      return {
        module,
        track,
        concepts,
        mastered: moduleMastered(module, s),
        lessons: written.map((id) => ({
          id,
          title: LESSONS[id].title,
          subject: subjectOf(track, module),
          state: lessonState(id, s),
          status: lessonStatus(id, s),
        })),
      };
    });
}

export type Connection = { id: string; title: string; status: ConceptStatus };

/** An idea's memory as Axiom's concept page shows it, once mastered: recall today and the next review. */
function memoryOf(p: ConceptProgress | undefined, now: Date) {
  if (!p?.masteredAt || !p.memory) return { recall: null, nextReview: null };
  return { recall: memoryNow(p.memory, now), nextReview: dueAt(p.memory) };
}

export type ConceptDetail = MapConcept & {
  /** Its lesson's state: incomplete, complete or mastered. */
  lessonState: LessonMastery;
  /** The five stages to mastery: Theory, Practice, Recall, Mini-capstone and Capstone. */
  stages: Stage[];
  /** When it became mastered: the last of its first four stages to pass. */
  masteredAt: Date | null;
  /** Chance of recall today, once mastered. */
  recall: number | null;
  /** When it is next due for review, once mastered. */
  nextReview: Date | null;
  /** When a recall missed while its review was due last took a passed Recall away, until it is won back. */
  lostAt: Date | null;
  /** When the standing was read. */
  now: Date;
  module: Module;
  track: Track;
  lesson: LessonSpec;
  /** Its lesson's place in its module, from 1. */
  lessonNumber: number;
  buildsOn: Connection[];
  opens: Connection[];
  /**
   * Links of the other kinds, either way, as Axiom's "Connections": the
   * ideas its lesson comes back to, makes exact, puts to use or contrasts
   * with ("from"), and those whose lessons do so to it ("to"), each with its
   * note.
   */
  related: (Connection & { direction: "from" | "to"; type: HorizontalLink["type"]; note: string | null })[];
};

export function conceptDetail(id: string, s: Standing): ConceptDetail | null {
  const all = taught();
  const entry = all.get(id);
  if (!entry) return null;
  const place = moduleOf(entry.lesson.id);
  if (!place) return null;
  const connection = (other: string): Connection | null => {
    const found = all.get(other);
    return found ? { id: other, title: found.concept.title, status: conceptStatus(other, s) } : null;
  };
  const lessons = Object.values(LESSONS).filter((l) => lessonOpen(l.id));
  const status = conceptStatus(id, s);
  const facts = factsOf(id, s);
  return {
    id,
    title: entry.concept.title,
    subject: subjectOf(place.track, place.module),
    lessonId: entry.lesson.id,
    status,
    mastered: ideaMastered(facts),
    lessonState: lessonState(entry.lesson.id, s),
    stages: stages(facts),
    masteredAt: masteredAt(facts),
    ...memoryOf(s.progress.get(id), s.now),
    lostAt: s.recalls.get(id)?.lostAt ?? null,
    now: s.now,
    module: place.module,
    track: place.track,
    lesson: entry.lesson,
    lessonNumber: place.module.lessons.indexOf(entry.lesson.id) + 1,
    buildsOn: entry.lesson.requires.map(connection).filter((c): c is Connection => c !== null),
    opens: lessons
      .filter((lesson) => lesson.requires.includes(id))
      .flatMap((lesson) => lesson.teaches.map((concept) => connection(concept.id)))
      .filter((c): c is Connection => c !== null),
    related: [...lessons]
      .sort((a, b) => SEQUENCE.indexOf(a.id) - SEQUENCE.indexOf(b.id))
      .flatMap(lessonLinks)
      .filter((link) => link.from === id || link.to === id)
      .flatMap((link) => {
        const direction = link.to === id ? ("from" as const) : ("to" as const);
        const c = connection(direction === "from" ? link.from : link.to);
        return c ? [{ ...c, direction, type: link.type, note: link.note }] : [];
      }),
  };
}

/** Every idea a written lesson teaches, for building the concept pages ahead of time. */
export function conceptIds(): string[] {
  return [...taught().keys()];
}
