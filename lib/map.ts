/**
 * The Map's view of the curriculum, as Axiom's: every idea in the order it
 * is taught, where the learner stands with it, what it builds on and what it
 * opens the way to. Pure: it reads the content and a learner's standing,
 * and the pages load the standing (lib/learn/map-state.ts).
 */
import { allModules, moduleOf, SEQUENCE } from "@/content/curriculum";
import { LESSONS } from "@/content/lessons";
import type { Concept, LessonSpec, Module, Track } from "@/content/types";
import { dueAt, MASTERY, memoryNow, type ConceptProgress } from "@/engine/learn/mastery";

/**
 * Where the learner stands with an idea, in Axiom's words and by its rules:
 * mastered once the mastery model says so, due for review once its
 * predicted recall has faded to 90 per cent, learning once its lesson is
 * started or it has been practised, and ready once every idea it builds on
 * is mastered and still remembered.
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

/** Where the learner stands: each idea's progress, which lessons are started, and when it is read. */
export type Standing = {
  progress: Map<string, ConceptProgress>;
  lessons: Map<string, "started" | "completed">;
  now: Date;
};

/** No progress at all: every idea as it stands before the first lesson. */
export const NO_STANDING: Standing = { progress: new Map(), lessons: new Map(), now: new Date(0) };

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

/** Taught: mastered, or its lesson completed. */
function taughtFor(id: string, s: Standing): boolean {
  if (s.progress.get(id)?.masteredAt) return true;
  const lesson = taught().get(id)?.lesson.id;
  return lesson !== undefined && s.lessons.get(lesson) === "completed";
}

export function conceptStatus(id: string, s: Standing): ConceptStatus {
  const p = s.progress.get(id);
  if (p?.masteredAt) return memoryNow(p.memory, s.now) <= MASTERY.reviewAt ? "review" : "mastered";
  const entry = taught().get(id);
  if (!entry) return "locked";
  if (s.lessons.has(entry.lesson.id) || (p && p.fluencyAttempts + p.reasoningAttempts > 0)) return "learning";
  // Ready once everything its lesson builds on has been taught, as Learn reads it (engine/learn/engine.ts).
  return entry.lesson.requires.every((needed) => taughtFor(needed, s)) ? "ready" : "locked";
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

/**
 * How many ideas the Map lists: every idea of every written lesson. The home
 * page's footer counts the same ideas, so its "69 concepts" and the Map's
 * "0 of 69 mastered" always agree, as Axiom's do.
 */
export function mapIdeaCount(): number {
  const written = new Set(allModules().flatMap((module) => module.lessons.filter((id) => Object.hasOwn(LESSONS, id))));
  return [...written].reduce((n, id) => n + LESSONS[id].teaches.length, 0);
}

/** The modules with written lessons, in the order they are taught, each with its ideas. */
export function mapModules(s: Standing): MapModule[] {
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
            status: conceptStatus(concept.id, s),
          })),
        );
      return { module, track, concepts };
    });
}

export type Connection = { id: string; title: string; status: ConceptStatus };

/** An idea's memory as Axiom's concept page shows it, once mastered: recall today and the next review. */
function memoryOf(p: ConceptProgress | undefined, now: Date) {
  if (!p?.masteredAt || !p.memory) return { recall: null, nextReview: null };
  return { recall: memoryNow(p.memory, now), nextReview: dueAt(p.memory) };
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
  const lessons = Object.values(LESSONS);
  const status = conceptStatus(id, s);
  return {
    id,
    title: entry.concept.title,
    subject: subjectOf(place.track, place.module),
    lessonId: entry.lesson.id,
    status,
    ...memoryOf(s.progress.get(id), s.now),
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
