/**
 * The Map's view of the curriculum, as Axiom's: every idea in the order it
 * is taught, where the learner stands with it, what it builds on and what it
 * opens the way to. Pure: it reads the content and a learner's progress, and
 * the pages load the progress.
 */
import { allModules, moduleOf, SEQUENCE } from "@/content/curriculum";
import { LESSONS } from "@/content/lessons";
import type { Concept, LessonSpec, Module, Track } from "@/content/types";
import { DAY, memoryNow, type Memory } from "@/engine/review/memory";
import type { LessonProgress } from "@/lib/progress";

/**
 * Where the learner stands with an idea, in Axiom's words: mastered once
 * every question of the lesson that teaches it is solved, and due for
 * review once its predicted recall has faded to 90 per cent.
 */
export type ConceptStatus = "mastered" | "review" | "learning" | "ready" | "locked";

/** Every status with the words that name it, as Axiom's Map says them. */
export const STATUS_LABEL: Record<ConceptStatus, string> = {
  mastered: "Mastered",
  review: "Review due",
  learning: "Learning",
  ready: "Ready to learn",
  locked: "Needs earlier ideas",
};

/** The same, short enough for a row of the Map. */
export const STATUS_SHORT: Record<ConceptStatus, string> = {
  mastered: "Mastered",
  review: "Review due",
  learning: "Learning",
  ready: "Ready",
  locked: "Locked",
};

/** Recall at or below this is due for review, as in Axiom: on the FSRS curve, after S days. */
export const REVIEW_AT = 0.9;

/** Each idea's memory and the moment it is read at, once the learner has practised it. */
export type Recall = { memories: Map<string, Memory>; now: Date };

/** When an idea's recall falls to the review line: S days after it was last practised. */
export const dueAt = (memory: Memory) => new Date(memory.lastReviewedAt.getTime() + memory.stability * DAY);

export type Progress = Record<string, LessonProgress>;

type Taught = { concept: Concept; lesson: LessonSpec };

let index: Map<string, Taught> | undefined;

/** Every idea a written lesson teaches, by id, with the lesson that teaches it. */
function taught(): Map<string, Taught> {
  if (!index) {
    index = new Map();
    for (const lesson of Object.values(LESSONS)) {
      for (const concept of lesson.teaches) index.set(concept.id, { concept, lesson });
    }
  }
  return index;
}

export function conceptStatus(id: string, progress: Progress, recall?: Recall): ConceptStatus {
  const entry = taught().get(id);
  if (!entry) return "locked";
  const state = progress[entry.lesson.id]?.state;
  if (state === "done") {
    const memory = recall?.memories.get(id);
    return memory && memoryNow(memory, recall!.now) <= REVIEW_AT ? "review" : "mastered";
  }
  if (state === "started") return "learning";
  const ready = entry.lesson.requires.every((needed) => {
    const before = taught().get(needed);
    return before !== undefined && progress[before.lesson.id]?.state === "done";
  });
  return ready ? "ready" : "locked";
}

/**
 * What a subject is called on the Map, in a word or two as Axiom's
 * "Mathematics" and "Philosophy": the strand in Foundations, the track
 * elsewhere.
 */
function subjectOf(track: Track, module: Module): string {
  const strand = track.strands.find((s) => s.modules.some((m) => m.id === module.id));
  return track.strands.length > 1 && strand ? (strand.short ?? strand.title) : track.title;
}

export type MapConcept = {
  id: string;
  title: string;
  subject: string;
  lessonId: string;
  status: ConceptStatus;
};

export type MapModule = { module: Module; track: Track; concepts: MapConcept[] };

/** The modules with written lessons, in the order they are taught, each with its ideas. */
export function mapModules(progress: Progress, recall?: Recall): MapModule[] {
  const order = (module: Module) => {
    const first = module.lessons.map((id) => SEQUENCE.indexOf(id)).filter((i) => i >= 0);
    return first.length > 0 ? Math.min(...first) : SEQUENCE.length;
  };
  return allModules()
    .filter((module) => module.lessons.some((id) => Object.hasOwn(LESSONS, id)))
    .sort((a, b) => order(a) - order(b))
    .map((module) => {
      const track = moduleOf(module.lessons[0])!.track;
      const concepts = module.lessons
        .filter((id) => Object.hasOwn(LESSONS, id))
        .flatMap((id) =>
          LESSONS[id].teaches.map((concept) => ({
            id: concept.id,
            title: concept.title,
            subject: subjectOf(track, module),
            lessonId: id,
            status: conceptStatus(concept.id, progress, recall),
          })),
        );
      return { module, track, concepts };
    });
}

export type Connection = { id: string; title: string; status: ConceptStatus };

/** An idea's memory as Axiom's concept page shows it, once mastered: recall today and the next review. */
function memoryOf(memory: Memory | undefined, recall: Recall | undefined) {
  if (!memory || !recall) return { recall: null, nextReview: null };
  return { recall: memoryNow(memory, recall.now), nextReview: dueAt(memory) };
}

export type ConceptDetail = MapConcept & {
  /** Chance of recall today, once mastered. */
  recall: number | null;
  /** When it is next due for review, once mastered. */
  nextReview: Date | null;
  module: Module;
  track: Track;
  lesson: LessonSpec;
  /** Its lesson's place in its module, from 1. */
  lessonNumber: number;
  buildsOn: Connection[];
  opens: Connection[];
  /**
   * Links of the other kind, either way, as Axiom's "Connections": the
   * earlier ideas its lesson comes back to, and the later ideas whose
   * lessons come back to it.
   */
  related: (Connection & { direction: "from" | "to" })[];
};

export function conceptDetail(id: string, progress: Progress, recall?: Recall): ConceptDetail | null {
  const all = taught();
  const entry = all.get(id);
  if (!entry) return null;
  const place = moduleOf(entry.lesson.id);
  if (!place) return null;
  const connection = (other: string): Connection | null => {
    const found = all.get(other);
    return found ? { id: other, title: found.concept.title, status: conceptStatus(other, progress, recall) } : null;
  };
  const lessons = Object.values(LESSONS);
  const status = conceptStatus(id, progress, recall);
  return {
    id,
    title: entry.concept.title,
    subject: subjectOf(place.track, place.module),
    lessonId: entry.lesson.id,
    status,
    ...memoryOf(status === "mastered" || status === "review" ? recall?.memories.get(id) : undefined, recall),
    module: place.module,
    track: place.track,
    lesson: entry.lesson,
    lessonNumber: place.module.lessons.indexOf(entry.lesson.id) + 1,
    buildsOn: entry.lesson.requires.map(connection).filter((c): c is Connection => c !== null),
    opens: lessons
      .filter((lesson) => lesson.requires.includes(id))
      .flatMap((lesson) => lesson.teaches.map((concept) => connection(concept.id)))
      .filter((c): c is Connection => c !== null),
    related: [
      ...(entry.lesson.revisits ?? []).map((other) => connection(other)).flatMap((c) => (c ? [{ ...c, direction: "from" as const }] : [])),
      ...lessons
        .filter((lesson) => lesson.revisits?.includes(id))
        .sort((a, b) => SEQUENCE.indexOf(a.id) - SEQUENCE.indexOf(b.id))
        .flatMap((lesson) => lesson.teaches.map((concept) => connection(concept.id)))
        .flatMap((c) => (c ? [{ ...c, direction: "to" as const }] : [])),
    ],
  };
}

/** Every idea a written lesson teaches, for building the concept pages ahead of time. */
export function conceptIds(): string[] {
  return [...taught().keys()];
}
