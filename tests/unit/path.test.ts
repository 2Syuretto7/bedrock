/**
 * One path, as Arnav set: Learn opens the lessons in one fixed order, the
 * Map lists them in that order, and each lesson's "Where this goes" names
 * the lesson after it on that path (content/curriculum.ts). This fails if
 * any of the three disagree, or if a lesson's words point to a lesson by
 * its strand ("the last maths lesson") rather than by the path.
 */
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { isValidElement, type ReactElement, type ReactNode } from "react";
import { describe, expect, it } from "vitest";
import { NextLesson } from "@/components/lesson/next-lesson";
import { CAPSTONES } from "@/content/capstones";
import { BANK } from "@/content/bank";
import { lessonOpen, moduleOf, pathLessons, pathModules, SEQUENCE } from "@/content/curriculum";
import { LESSONS } from "@/content/lessons";
import { BODIES } from "@/content/lessons/bodies";
import { decide, type LearnerSnapshot } from "@/engine/learn/engine";
import { firstMemory, freshProgress, type ConceptProgress } from "@/engine/learn/mastery";
import { buildGraph } from "@/lib/learn/graph";
import { moduleLabel } from "@/lib/learn/next";
import { conceptStatus, mapModules, NO_STANDING, nextLessonOf, type Standing } from "@/lib/map";

const DAY = 86_400_000;
const T0 = new Date("2026-12-01T09:00:00Z");

/** Every lesson Learn opens, in order, for a learner who finishes each lesson and passes each capstone it brings. */
function learnOrder(drafts: boolean): { lessons: string[]; capstones: string[] } {
  const graph = buildGraph(BANK, CAPSTONES, { drafts });
  const s: LearnerSnapshot = {
    now: T0,
    progress: new Map(),
    lessons: new Map(),
    openSet: null,
    capstones: new Map(),
  };
  const lessons: string[] = [];
  const capstones: string[] = [];
  for (let step = 0; step < 1000; step++) {
    const d = decide(graph, s);
    if (d.action === "rest") break;
    if (d.action === "resume") throw new Error(`Nothing was left open, yet Learn resumes ${d.lessonId}`);
    if (d.action === "lesson") {
      expect(d.previousLessonId, d.lessonId).toBe(lessons.at(-1) ?? null);
      expect(d.step, d.lessonId).toBe(lessons.length + 1);
      lessons.push(d.lessonId);
      s.lessons.set(d.lessonId, { status: "completed", startedAt: s.now, completedAt: s.now });
      const lesson = graph.lessons.find((l) => l.id === d.lessonId)!;
      for (const c of lesson.teaches) {
        const p: ConceptProgress = { ...freshProgress(), masteredAt: s.now, memory: firstMemory(3, s.now) };
        s.progress.set(c, p);
      }
    } else {
      capstones.push(d.capstoneId);
      s.capstones!.set(d.capstoneId, { started: true, passed: true, passedAt: s.now, waiting: false, restUntil: null });
    }
    s.now = new Date(s.now.getTime() + DAY);
  }
  return { lessons, capstones };
}

/** The lessons a lesson's "Where this goes" names as the next lesson, in the order written. */
function namedNext(lessonId: string): string[] {
  const found: string[] = [];
  const walk = (node: ReactNode): void => {
    if (Array.isArray(node)) return node.forEach(walk);
    if (!isValidElement(node)) return;
    const element = node as ReactElement<{ id?: string; children?: ReactNode }>;
    if (element.type === NextLesson) found.push(String(element.props.id));
    walk(element.props.children);
  };
  walk((BODIES[lessonId] as () => ReactNode)());
  return found;
}

/** A learner who has completed these lessons, each idea in them past Practice. */
function standingAfter(lessonIds: string[]): Standing {
  const progress = new Map<string, ConceptProgress>();
  for (const id of lessonIds) {
    for (const c of LESSONS[id].teaches)
      progress.set(c.id, { ...freshProgress(), masteredAt: T0, memory: firstMemory(3, T0) });
  }
  return {
    ...NO_STANDING,
    progress,
    lessons: new Map(lessonIds.map((id) => [id, "completed" as const])),
    completedAt: new Map(lessonIds.map((id) => [id, T0])),
    now: new Date(T0.getTime() + DAY),
  };
}

describe("the one path", () => {
  it("is the lessons of the path's modules, each module whole and in its own order", () => {
    for (const drafts of [true, false]) {
      const path = pathLessons(drafts);
      expect(new Set(path).size).toBe(path.length);
      expect(path).toEqual(pathModules(drafts).flatMap((m) => m.lessons));
      for (const id of path) expect(lessonOpen(id, drafts), id).toBe(true);
    }
    expect(pathLessons(true)).toEqual(SEQUENCE.filter((id) => lessonOpen(id, true)));
  });

  it("is the order Learn opens the lessons in, one after another, in previews and in production", () => {
    for (const drafts of [true, false]) {
      const { lessons, capstones } = learnOrder(drafts);
      expect(lessons).toEqual(pathLessons(drafts));
      // Every capstone comes once, after the lessons it closes.
      expect(new Set(capstones).size).toBe(capstones.length);
    }
  });

  it("is the order the Map lists the lessons and their ideas in", () => {
    const listed = mapModules(NO_STANDING);
    expect(listed.map((m) => m.module.id)).toEqual(pathModules().map((m) => m.id));
    expect(listed.flatMap((m) => m.lessons.map((l) => l.id))).toEqual(pathLessons());
    const ideaLessons = listed.flatMap((m) => m.concepts.map((c) => c.lessonId));
    expect([...new Set(ideaLessons)]).toEqual(pathLessons());
  });

  it("names, at the end of each lesson, the lesson that comes next on it, and nothing after the last", () => {
    for (const drafts of [true, false]) {
      const path = pathLessons(drafts);
      path.forEach((id, index) => {
        const named = namedNext(id);
        expect(named.length, `${id} names more than one next lesson`).toBeLessThanOrEqual(1);
        // What the learner sees: a next lesson that is not open is not shown.
        const shown = named.filter((next) => lessonOpen(next, drafts));
        expect(shown, `${id} should name ${path[index + 1] ?? "no lesson"} as next`).toEqual(
          path[index + 1] ? [path[index + 1]] : [],
        );
      });
    }
  });

  it("shows on the Map as Next the ideas of the lesson Learn opens next", () => {
    const path = pathLessons();
    for (const done of [0, 1, 6, 7, 12, path.length - 1, path.length]) {
      const s = standingAfter(path.slice(0, done));
      const next = path[done] ?? null;
      expect(nextLessonOf(s)).toBe(next);
      path.forEach((id, index) => {
        const want = index < done ? null : index === done ? "next" : "locked";
        for (const c of LESSONS[id].teaches) {
          const status = conceptStatus(c.id, s);
          if (want) expect(status, `${c.id} after ${done} lessons`).toBe(want);
          else expect(["next", "locked"], `${c.id} after ${done} lessons`).not.toContain(status);
        }
      });
    }
  });

  it("heads the home page with the module of what Learn does next", () => {
    const lesson = (lessonId: string) =>
      ({ action: "lesson", lessonId, previousLessonId: null, step: 1, steps: 1, reason: "", line: "" }) as const;
    const milestone = (capstoneId: string) =>
      ({ action: "milestone", capstoneId, resume: false, reason: "", line: "" }) as const;
    expect(moduleLabel(null)).toBe("First programs");
    expect(moduleLabel(lesson("num-place-value"))).toBe("Arithmetic and number sense");
    expect(moduleLabel(milestone("python-1"))).toBe("First programs");
    expect(moduleLabel(milestone("maths-3"))).toBe("Algebra");
    // Waiting for a capstone's grade or rest: its module. Everything learnt: the last module on the path.
    expect(moduleLabel({ action: "rest", reason: "", line: "", capstoneId: "python-2" })).toBe("Values and types");
    expect(moduleLabel({ action: "rest", reason: "", line: "" })).toBe(pathModules().at(-1)!.title);
  });

  it("builds each lesson only on ideas taught before it on the path", () => {
    const path = pathLessons();
    const taughtAt = new Map<string, number>();
    path.forEach((id, index) => LESSONS[id].teaches.forEach((c) => taughtAt.set(c.id, index)));
    path.forEach((id, index) => {
      for (const c of [...LESSONS[id].requires, ...(LESSONS[id].revisits ?? [])]) {
        expect(taughtAt.get(c), `${id} builds on ${c}, which comes later on the path`).toBeLessThan(index);
      }
    });
  });
});

describe("what a lesson says of other lessons", () => {
  const ROOT = join(process.cwd(), "content/lessons");
  /** A lesson's own words: its page, its questions and its generators, with JSX's line breaks closed up. */
  const words = (id: string) =>
    ["body.tsx", "questions.ts", "generators.ts"]
      .map((file) => readFileSync(join(ROOT, id, file), "utf8"))
      .join("\n")
      .replace(/\{" "\}/g, " ")
      .replace(/\s+/g, " ");

  it("never points to a lesson by its strand, since the path is one order, not two", () => {
    const strandWise =
      /\b(?:(?:last|previous|next) (?:maths|Python|programming|software|mathematics) lesson|Next in (?:maths|Python|software|mathematics)|(?:maths|Python) strand)\b/i;
    for (const id of pathLessons()) {
      const match = words(id).match(strandWise);
      expect(match?.[0] ?? null, id).toBeNull();
    }
  });

  it("calls a lesson the last, or the previous, only when that lesson is in its own module", () => {
    // The first lesson of a module follows the last lesson of another one on the path, so a
    // module's opening lesson never says "last lesson" of a lesson in its own strand.
    const path = pathLessons();
    path.forEach((id, index) => {
      if (index === 0) return;
      const own = moduleOf(id)!.module.id;
      if (moduleOf(path[index - 1])!.module.id === own) return;
      const match = words(id).match(/(?<!this )\b(?:last|previous) lesson\b(?! (?:of|in) (?:this|the) module)/i);
      expect(match?.[0] ?? null, `${id} opens ${moduleOf(id)!.module.title}`).toBeNull();
    });
  });
});
