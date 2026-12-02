/**
 * The Map's view of the curriculum, as Axiom's: every idea in the order it
 * is taught, where the learner stands with it, what it builds on and what it
 * opens the way to. Pure: it reads the content and a learner's progress, and
 * the pages load the progress.
 */
import { allModules, moduleOf, SEQUENCE, TRACKS } from "@/content/curriculum";
import { LESSONS } from "@/content/lessons";
import type { Concept, LessonSpec, Module, Track } from "@/content/types";
import type { LessonProgress } from "@/lib/progress";

/**
 * Where the learner stands with an idea, until the mastery engine measures
 * it: learnt once every question of the lesson that teaches it is solved.
 */
export type ConceptStatus = "learnt" | "learning" | "ready" | "locked";

export const STATUS_WORD: Record<ConceptStatus, string> = {
  learnt: "Learnt",
  learning: "Learning",
  ready: "Ready to learn",
  locked: "Needs earlier ideas",
};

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

export function conceptStatus(id: string, progress: Progress): ConceptStatus {
  const entry = taught().get(id);
  if (!entry) return "locked";
  const state = progress[entry.lesson.id]?.state;
  if (state === "done") return "learnt";
  if (state === "started") return "learning";
  const ready = entry.lesson.requires.every((needed) => {
    const before = taught().get(needed);
    return before !== undefined && progress[before.lesson.id]?.state === "done";
  });
  return ready ? "ready" : "locked";
}

/** What a subject is called on the Map: the strand in Foundations, the track elsewhere. */
function subjectOf(track: Track, module: Module): string {
  const strand = track.strands.find((s) => s.modules.some((m) => m.id === module.id));
  return track.strands.length > 1 && strand ? strand.title : track.title;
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
export function mapModules(progress: Progress): MapModule[] {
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
            status: conceptStatus(concept.id, progress),
          })),
        );
      return { module, track, concepts };
    });
}

/** Every track and the modules still to be written, for the end of the Map. */
export function plannedModules(): { track: Track; modules: Module[] }[] {
  return TRACKS.map((track) => ({
    track,
    modules: track.strands.flatMap((strand) => strand.modules).filter((m) => !m.lessons.some((id) => Object.hasOwn(LESSONS, id))),
  })).filter((entry) => entry.modules.length > 0);
}

export type Connection = { id: string; title: string; status: ConceptStatus };

export type ConceptDetail = MapConcept & {
  module: Module;
  track: Track;
  lesson: LessonSpec;
  /** Its lesson's place in its module, from 1. */
  lessonNumber: number;
  buildsOn: Connection[];
  opens: Connection[];
  /** Lessons that come back to it later. */
  revisitedIn: { id: string; title: string }[];
};

export function conceptDetail(id: string, progress: Progress): ConceptDetail | null {
  const all = taught();
  const entry = all.get(id);
  if (!entry) return null;
  const place = moduleOf(entry.lesson.id);
  if (!place) return null;
  const connection = (other: string): Connection | null => {
    const found = all.get(other);
    return found ? { id: other, title: found.concept.title, status: conceptStatus(other, progress) } : null;
  };
  const lessons = Object.values(LESSONS);
  return {
    id,
    title: entry.concept.title,
    subject: subjectOf(place.track, place.module),
    lessonId: entry.lesson.id,
    status: conceptStatus(id, progress),
    module: place.module,
    track: place.track,
    lesson: entry.lesson,
    lessonNumber: place.module.lessons.indexOf(entry.lesson.id) + 1,
    buildsOn: entry.lesson.requires.map(connection).filter((c): c is Connection => c !== null),
    opens: lessons
      .filter((lesson) => lesson.requires.includes(id))
      .flatMap((lesson) => lesson.teaches.map((concept) => connection(concept.id)))
      .filter((c): c is Connection => c !== null),
    revisitedIn: lessons
      .filter((lesson) => lesson.revisits?.includes(id))
      .sort((a, b) => SEQUENCE.indexOf(a.id) - SEQUENCE.indexOf(b.id))
      .map((lesson) => ({ id: lesson.id, title: lesson.title })),
  };
}

/** Every idea a written lesson teaches, for building the concept pages ahead of time. */
export function conceptIds(): string[] {
  return [...taught().keys()];
}
