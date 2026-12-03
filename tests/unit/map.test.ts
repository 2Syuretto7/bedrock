import { describe, expect, it } from "vitest";
import { allModules, SEQUENCE } from "@/content/curriculum";
import { LESSONS } from "@/content/lessons";
import { firstMemory, freshProgress, type ConceptProgress } from "@/engine/learn/mastery";
import { conceptDetail, conceptIds, conceptStatus, mapModules, NO_STANDING, type Standing } from "@/lib/map";

const DAY = 86_400_000;
const learnt = new Date("2026-12-01T09:00:00Z");

/** Every idea of these lessons mastered at `learnt`, read at `now`. */
function mastered(lessonIds: string[], now = new Date(learnt.getTime() + DAY)): Standing {
  const progress = new Map<string, ConceptProgress>();
  for (const id of lessonIds) {
    for (const c of LESSONS[id].teaches) progress.set(c.id, { ...freshProgress(), masteredAt: learnt, memory: firstMemory(3, learnt) });
  }
  return { progress, lessons: new Map(lessonIds.map((id) => [id, "completed" as const])), now };
}

const [first, second] = SEQUENCE;

describe("the Map", () => {
  it("lists every idea of every written lesson once, module by module", () => {
    const listed = mapModules(NO_STANDING).flatMap((entry) => entry.concepts.map((concept) => concept.id));
    expect(new Set(listed).size).toBe(listed.length);
    expect([...listed].sort()).toEqual([...conceptIds()].sort());
    // Taught first, listed first.
    expect(listed[0]).toBe(LESSONS[first].teaches[0].id);
  });

  it("says an idea is ready once everything its lesson builds on has been taught, as Learn reads it", () => {
    const idea = LESSONS[second].teaches[0].id;
    expect(conceptStatus(LESSONS[first].teaches[0].id, NO_STANDING)).toBe("ready");
    expect(conceptStatus(idea, NO_STANDING)).toBe("locked");
    expect(conceptStatus(LESSONS[first].teaches[0].id, mastered([first]))).toBe("mastered");
    expect(conceptStatus(idea, mastered([first]))).toBe("ready");
    // Taught in a finished lesson, though not yet mastered: ready all the same.
    const taughtOnly: Standing = { ...NO_STANDING, lessons: new Map([[first, "completed"]]), now: learnt };
    expect(conceptStatus(LESSONS[first].teaches[0].id, taughtOnly)).toBe("learning");
    expect(conceptStatus(idea, taughtOnly)).toBe("ready");
    // Started, not finished: still locked.
    expect(conceptStatus(idea, { ...taughtOnly, lessons: new Map([[first, "started"]]) })).toBe("locked");
    const started: Standing = { ...mastered([first]), lessons: new Map([[second, "started"]]) };
    expect(conceptStatus(idea, started)).toBe("learning");
  });

  it("calls an idea learning once it has been practised, before its lesson is done", () => {
    const idea = LESSONS[first].teaches[0].id;
    const practised: Standing = { ...NO_STANDING, progress: new Map([[idea, { ...freshProgress(), fluencyAttempts: 2 }]]) };
    expect(conceptStatus(idea, practised)).toBe("learning");
  });

  it("links an idea to what it builds on and what it opens the way to", () => {
    const idea = LESSONS[second].requires.find((id) => LESSONS[first].teaches.some((c) => c.id === id))!;
    const detail = conceptDetail(idea, NO_STANDING)!;
    expect(detail.lessonId).toBe(first);
    expect(detail.buildsOn).toEqual([]);
    expect(detail.opens.map((c) => c.id)).toEqual(expect.arrayContaining(LESSONS[second].teaches.map((c) => c.id)));
    expect(conceptDetail("no.such-idea", NO_STANDING)).toBeNull();
  });

  it("lists only modules with written lessons, each with a summary, as Axiom lists its batches", () => {
    const listed = mapModules(NO_STANDING).map((entry) => entry.module.id);
    const written = allModules().filter((entry) => entry.lessons.some((id) => Object.hasOwn(LESSONS, id)));
    expect([...listed].sort()).toEqual(written.map((entry) => entry.id).sort());
    for (const entry of written) expect(entry.summary, entry.id).toBeTruthy();
  });

  it("names a subject in a word or two, so it fits the Map's column", () => {
    for (const { concepts } of mapModules(NO_STANDING)) {
      for (const concept of concepts) expect(concept.subject.length, concept.id).toBeLessThanOrEqual(14);
    }
  });

  it("connects an idea with the ideas its lesson comes back to, both ways", () => {
    const lesson = SEQUENCE.map((id) => LESSONS[id]).find((l) => (l.revisits ?? []).length > 0);
    expect(lesson).toBeDefined();
    const earlier = lesson!.revisits![0];
    const later = lesson!.teaches[0].id;
    expect(conceptDetail(later, NO_STANDING)!.related).toContainEqual(expect.objectContaining({ id: earlier, direction: "from" }));
    expect(conceptDetail(earlier, NO_STANDING)!.related).toContainEqual(expect.objectContaining({ id: later, direction: "to" }));
  });

  it("says a mastered idea is due for review once its recall fades to 90 per cent, as Axiom does", () => {
    const idea = LESSONS[first].teaches[0].id;
    const { stability } = firstMemory(3, learnt);
    expect(conceptStatus(idea, mastered([first], new Date(learnt.getTime() + DAY)))).toBe("mastered");
    expect(conceptStatus(idea, mastered([first], new Date(learnt.getTime() + (stability + 1) * DAY)))).toBe("review");
  });

  it("gives a mastered idea's chance of recall and its next review, and nothing before it is mastered", () => {
    const idea = LESSONS[first].teaches[0].id;
    const memory = firstMemory(3, learnt);
    const detail = conceptDetail(idea, mastered([first]))!;
    expect(detail.recall).toBeGreaterThan(0.9);
    expect(detail.recall).toBeLessThan(1);
    expect(detail.nextReview!.getTime()).toBe(learnt.getTime() + memory.stability * DAY);
    expect(conceptDetail(idea, NO_STANDING)).toMatchObject({ recall: null, nextReview: null });
  });
});
