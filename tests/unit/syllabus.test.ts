import { describe, expect, it } from "vitest";
import { allModules, TRACKS } from "@/content/curriculum";
import { LESSONS } from "@/content/lessons";
import { RETIRED_LESSONS, SYLLABUS } from "@/content/syllabus";

/**
 * The syllabus checks, as Arnav set: a module has as many lessons as the
 * concepts it must teach deeply, densely and rigorously need, never a number
 * every module shares. Concepts are grouped two to four to a lesson of about
 * 50 minutes, the count falls out of the grouping, and each module says why
 * it has the count it has.
 */

const NUMBERS = [
  "Zero",
  "One",
  "Two",
  "Three",
  "Four",
  "Five",
  "Six",
  "Seven",
  "Eight",
  "Nine",
  "Ten",
  "Eleven",
  "Twelve",
  "Thirteen",
  "Fourteen",
  "Fifteen",
  "Sixteen",
  "Seventeen",
  "Eighteen",
  "Nineteen",
  "Twenty",
];

const written = (moduleId: string) => allModules().find((m) => m.id === moduleId)?.lessons ?? [];
const planned = SYLLABUS.flatMap((p) => p.lessons);
const plannedConcepts = planned.flatMap((l) => l.concepts);

describe("the syllabus", () => {
  it("plans every module of every track, once", () => {
    const modules = allModules().map((m) => m.id);
    expect(SYLLABUS.map((p) => p.module).sort()).toEqual([...modules].sort());
  });

  it("groups two to four concepts to a lesson", () => {
    for (const lesson of planned) {
      expect(lesson.concepts.length, lesson.id).toBeGreaterThanOrEqual(2);
      expect(lesson.concepts.length, lesson.id).toBeLessThanOrEqual(4);
    }
  });

  it("names each concept in a short line, one concept and never a bundle", () => {
    for (const concept of plannedConcepts) {
      expect(concept.title.length, concept.id).toBeLessThanOrEqual(110);
      expect(concept.title, concept.id).not.toMatch(/;/);
    }
  });

  it("gives every planned lesson and concept an id of its own", () => {
    const lessonIds = planned.map((l) => l.id);
    expect(new Set(lessonIds).size).toBe(lessonIds.length);
    const conceptIds = plannedConcepts.map((c) => c.id);
    expect(new Set(conceptIds).size).toBe(conceptIds.length);
    for (const id of Object.keys(RETIRED_LESSONS)) expect(lessonIds, id).not.toContain(id);
  });

  it("says why each module has as many lessons as it has, starting with the count", () => {
    const whys = SYLLABUS.map((p) => p.why);
    expect(new Set(whys).size, "every module gives its own reason").toBe(whys.length);
    for (const plan of SYLLABUS) {
      const n = plan.lessons.length;
      expect(plan.why, plan.module).toMatch(new RegExp(`^${NUMBERS[n]} lessons?: `));
      expect(plan.why.split(/\s+/).length, `${plan.module} gives a reason`).toBeGreaterThanOrEqual(15);
    }
  });

  it("sizes modules by their concepts, never to one number they share", () => {
    const sizes = SYLLABUS.map((p) => p.lessons.length);
    expect(new Set(sizes).size, "module sizes vary with their concepts").toBeGreaterThanOrEqual(8);
    const commonest = Math.max(...[...new Set(sizes)].map((n) => sizes.filter((s) => s === n).length));
    expect(commonest / sizes.length, "no one size holds a quarter of the modules").toBeLessThan(0.25);
    for (const track of TRACKS) {
      const modules = track.strands.flatMap((s) => s.modules);
      if (modules.length < 3) continue;
      const trackSizes = new Set(modules.map((m) => SYLLABUS.find((p) => p.module === m.id)!.lessons.length));
      expect(trackSizes.size, `${track.title} sizes its modules one by one`).toBeGreaterThan(1);
    }
  });
});

describe("the written modules against the syllabus", () => {
  it("matches every written module lesson for lesson and concept for concept, unless a rewrite is due", () => {
    for (const plan of SYLLABUS) {
      const lessons = written(plan.module);
      if (lessons.length === 0 || plan.rewrite) continue;
      expect(lessons, plan.module).toEqual(plan.lessons.map((l) => l.id));
      for (const lesson of plan.lessons) {
        expect(
          LESSONS[lesson.id].teaches.map((c) => c.id),
          lesson.id,
        ).toEqual(lesson.concepts.map((c) => c.id));
      }
    }
  });

  it("flags a rewrite only on a written module whose lessons differ from its plan", () => {
    for (const plan of SYLLABUS.filter((p) => p.rewrite)) {
      const lessons = written(plan.module);
      expect(lessons.length, `${plan.module} is written`).toBeGreaterThan(0);
      const matches =
        JSON.stringify(lessons) === JSON.stringify(plan.lessons.map((l) => l.id)) &&
        plan.lessons.every(
          (l) =>
            JSON.stringify(LESSONS[l.id]?.teaches.map((c) => c.id)) === JSON.stringify(l.concepts.map((c) => c.id)),
        );
      expect(matches, `${plan.module} matches its plan: remove its rewrite note`).toBe(false);
      expect(plan.rewrite!.split(/\s+/).length, `${plan.module} says what the rewrite changes`).toBeGreaterThan(8);
    }
  });

  it("keeps every concept already taught, so the learner's history stays with it", () => {
    const kept = new Set(plannedConcepts.map((c) => c.id));
    for (const lesson of Object.values(LESSONS)) {
      for (const concept of lesson.teaches) expect(kept.has(concept.id), `${lesson.id}: ${concept.id}`).toBe(true);
    }
  });

  it("keeps every written lesson's id, or says which lesson its concepts went to", () => {
    const ids = new Set(planned.map((l) => l.id));
    for (const id of Object.keys(LESSONS)) {
      if (ids.has(id)) continue;
      const retired = RETIRED_LESSONS[id];
      expect(retired, `${id} is planned or retired`).toBeDefined();
      expect(ids.has(retired.into), `${id} went into a planned lesson`).toBe(true);
      const into = planned.find((l) => l.id === retired.into)!.concepts.map((c) => c.id);
      for (const concept of LESSONS[id].teaches) expect(into, `${id}: ${concept.id}`).toContain(concept.id);
    }
  });

  it("keeps each lesson of a module that matches its plan to about 50 minutes", () => {
    for (const plan of SYLLABUS) {
      if (plan.rewrite) continue;
      for (const id of written(plan.module)) {
        expect(LESSONS[id].minutes, id).toBeGreaterThanOrEqual(40);
        expect(LESSONS[id].minutes, id).toBeLessThanOrEqual(60);
      }
    }
  });
});
