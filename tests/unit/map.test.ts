import { describe, expect, it } from "vitest";
import { SEQUENCE, TRACKS } from "@/content/curriculum";
import { LESSONS } from "@/content/lessons";
import { conceptDetail, conceptIds, conceptStatus, mapModules, plannedModules, type Progress } from "@/lib/map";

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

  it("says an idea is ready once everything its lesson builds on is learnt", () => {
    const idea = LESSONS[second].teaches[0].id;
    expect(conceptStatus(LESSONS[first].teaches[0].id, {})).toBe("ready");
    expect(conceptStatus(idea, {})).toBe("locked");
    expect(conceptStatus(LESSONS[first].teaches[0].id, done(first))).toBe("learnt");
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

  it("keeps every track on the Map with the modules still to come", () => {
    expect(plannedModules().map((entry) => entry.track.id)).toEqual(TRACKS.map((track) => track.id));
  });
});
