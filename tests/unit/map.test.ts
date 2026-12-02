import { describe, expect, it } from "vitest";
import { allModules, SEQUENCE } from "@/content/curriculum";
import { LESSONS } from "@/content/lessons";
import { DAY, firstMemory } from "@/engine/review/memory";
import { conceptDetail, conceptIds, conceptStatus, mapModules, type Progress } from "@/lib/map";

const done = (...ids: string[]): Progress =>
  Object.fromEntries(ids.map((id) => [id, { solved: LESSONS[id].questions.length, total: LESSONS[id].questions.length, state: "done" as const }]));

const [first, second] = SEQUENCE;

describe("the Map", () => {
  it("lists every idea of every written lesson once, module by module", () => {
    const listed = mapModules({}).flatMap((entry) => entry.concepts.map((concept) => concept.id));
    expect(new Set(listed).size).toBe(listed.length);
    expect([...listed].sort()).toEqual([...conceptIds()].sort());
    // Taught first, listed first.
    expect(listed[0]).toBe(LESSONS[first].teaches[0].id);
  });

  it("says an idea is ready once everything its lesson builds on is mastered", () => {
    const idea = LESSONS[second].teaches[0].id;
    expect(conceptStatus(LESSONS[first].teaches[0].id, {})).toBe("ready");
    expect(conceptStatus(idea, {})).toBe("locked");
    expect(conceptStatus(LESSONS[first].teaches[0].id, done(first))).toBe("mastered");
    expect(conceptStatus(idea, done(first))).toBe("ready");
    expect(conceptStatus(idea, { [second]: { solved: 1, total: 9, state: "started" } })).toBe("learning");
  });

  it("links an idea to what it builds on and what it opens the way to", () => {
    const idea = LESSONS[second].requires.find((id) => LESSONS[first].teaches.some((c) => c.id === id))!;
    const detail = conceptDetail(idea, {})!;
    expect(detail.lessonId).toBe(first);
    expect(detail.buildsOn).toEqual([]);
    expect(detail.opens.map((c) => c.id)).toEqual(expect.arrayContaining(LESSONS[second].teaches.map((c) => c.id)));
    expect(conceptDetail("no.such-idea", {})).toBeNull();
  });

  it("lists only modules with written lessons, each with a summary, as Axiom lists its batches", () => {
    const listed = mapModules({}).map((entry) => entry.module.id);
    const written = allModules().filter((entry) => entry.lessons.some((id) => Object.hasOwn(LESSONS, id)));
    expect([...listed].sort()).toEqual(written.map((entry) => entry.id).sort());
    for (const entry of written) expect(entry.summary, entry.id).toBeTruthy();
  });

  it("names a subject in a word or two, so it fits the Map's column", () => {
    for (const { concepts } of mapModules({})) {
      for (const concept of concepts) expect(concept.subject.length, concept.id).toBeLessThanOrEqual(14);
    }
  });

  it("connects an idea with the ideas its lesson comes back to, both ways", () => {
    const lesson = SEQUENCE.map((id) => LESSONS[id]).find((l) => (l.revisits ?? []).length > 0);
    expect(lesson).toBeDefined();
    const earlier = lesson!.revisits![0];
    const later = lesson!.teaches[0].id;
    expect(conceptDetail(later, {})!.related).toContainEqual(expect.objectContaining({ id: earlier, direction: "from" }));
    expect(conceptDetail(earlier, {})!.related).toContainEqual(expect.objectContaining({ id: later, direction: "to" }));
  });

  it("says a mastered idea is due for review once its recall fades to 90 per cent, as Axiom does", () => {
    const idea = LESSONS[first].teaches[0].id;
    const learnt = new Date("2026-12-01T09:00:00Z");
    const memory = firstMemory(3, learnt);
    const memories = new Map([[idea, memory]]);
    const soon = new Date(learnt.getTime() + DAY);
    const later = new Date(learnt.getTime() + (memory.stability + 1) * DAY);
    expect(conceptStatus(idea, done(first), { memories, now: soon })).toBe("mastered");
    expect(conceptStatus(idea, done(first), { memories, now: later })).toBe("review");
    // Not yet mastered: memory alone never makes it due.
    expect(conceptStatus(idea, {}, { memories, now: later })).toBe("ready");
  });

  it("gives a mastered idea's chance of recall and its next review, and nothing before it is mastered", () => {
    const idea = LESSONS[first].teaches[0].id;
    const learnt = new Date("2026-12-01T09:00:00Z");
    const memory = firstMemory(3, learnt);
    const now = new Date(learnt.getTime() + DAY);
    const detail = conceptDetail(idea, done(first), { memories: new Map([[idea, memory]]), now })!;
    expect(detail.recall).toBeGreaterThan(0.9);
    expect(detail.recall).toBeLessThan(1);
    expect(detail.nextReview!.getTime()).toBe(learnt.getTime() + memory.stability * DAY);
    expect(conceptDetail(idea, {}, { memories: new Map([[idea, memory]]), now })).toMatchObject({ recall: null, nextReview: null });
  });
});
