import { describe, expect, it } from "vitest";
import { allModules, pathLessons, pathModules, SEQUENCE } from "@/content/curriculum";
import { LESSONS } from "@/content/lessons";
import { firstMemory, freshProgress, type ConceptProgress } from "@/engine/learn/mastery";
import type { RecallState } from "@/engine/learn/ladder";
import {
  conceptDetail,
  conceptIds,
  conceptStatus,
  isMastered,
  lessonState,
  lessonStatus,
  lessonTally,
  LESSON_STATUS_MEANING,
  mapModules,
  moduleMastered,
  NO_STANDING,
  STATUS_LABEL,
  STATUS_MEANING,
  type Standing,
} from "@/lib/map";

const DAY = 86_400_000;
const learnt = new Date("2026-12-01T09:00:00Z");

/**
 * Every idea of these lessons past Theory and Practice at `learnt`, read at
 * `now`, with `recalls` spaced recalls each, and its module's mini-capstone
 * written, passed at `mini` or not yet.
 */
function mastered(
  lessonIds: string[],
  now = new Date(learnt.getTime() + DAY),
  recalls = 0,
  mini: Date | null = null,
): Standing {
  const progress = new Map<string, ConceptProgress>();
  const recalled = new Map<string, RecallState>();
  const minis = new Map<string, Date | null>();
  const passedAt = [3, 10].slice(0, recalls).map((d) => new Date(learnt.getTime() + d * DAY));
  for (const id of lessonIds) {
    for (const c of LESSONS[id].teaches) {
      // Its memory as the last recall left it.
      const at = passedAt.at(-1) ?? learnt;
      progress.set(c.id, { ...freshProgress(), masteredAt: learnt, memory: firstMemory(3, at) });
      recalled.set(c.id, {
        passed: recalls,
        passedAt,
        nextFrom: recalls >= 2 ? null : new Date(learnt.getTime() + 3 * DAY),
        lostAt: null,
      });
      minis.set(c.id, mini);
    }
  }
  return {
    ...NO_STANDING,
    progress,
    recalls: recalled,
    lessons: new Map(lessonIds.map((id) => [id, "completed" as const])),
    completedAt: new Map(lessonIds.map((id) => [id, learnt])),
    closing: { ideas: minis, tracks: new Map() },
    now,
  };
}

const [first, second] = pathLessons();

describe("the Map", () => {
  it("lists every idea of every lesson on the path once, in the path's order", () => {
    const listed = mapModules(NO_STANDING).flatMap((entry) => entry.concepts.map((concept) => concept.id));
    expect(new Set(listed).size).toBe(listed.length);
    expect(listed).toEqual(pathLessons().flatMap((id) => LESSONS[id].teaches.map((concept) => concept.id)));
    // A module off the path has a page for each idea, and is not on the Map.
    for (const id of listed) expect(conceptIds(), id).toContain(id);
  });

  it("says which idea is next to learn, by the lesson Learn opens next, and the rest come later", () => {
    const idea = LESSONS[second].teaches[0].id;
    const own = LESSONS[first].teaches[0].id;
    expect(conceptStatus(own, NO_STANDING)).toBe("next");
    expect(conceptStatus(idea, NO_STANDING)).toBe("locked");
    expect(conceptStatus(own, mastered([first]))).toBe("practised");
    expect(conceptStatus(idea, mastered([first]))).toBe("next");
    // Learnt in a finished lesson, though a question on it was missed first time: the next idea is next all the same.
    const taughtOnly: Standing = { ...NO_STANDING, lessons: new Map([[first, "completed"]]), now: learnt };
    expect(conceptStatus(own, taughtOnly)).toBe("learnt");
    expect(conceptStatus(idea, taughtOnly)).toBe("next");
    // Started, not finished: started, and the lesson after it is the next one Learn opens.
    const begun: Standing = { ...taughtOnly, lessons: new Map([[first, "started"]]) };
    expect(conceptStatus(own, begun)).toBe("started");
    expect(conceptStatus(idea, begun)).toBe("next");
    expect(conceptStatus(LESSONS[pathLessons()[2]].teaches[0].id, begun)).toBe("locked");
    const started: Standing = { ...mastered([first]), lessons: new Map([[second, "started"]]) };
    expect(conceptStatus(idea, started)).toBe("started");
    // Every status has a word on the Map, and a sentence in its key.
    for (const status of ["mastered", "practised", "review", "learnt", "started", "next", "locked"] as const) {
      expect(STATUS_LABEL[status]).toBeTruthy();
      expect(STATUS_MEANING.find(([s]) => s === status)?.[1]).toMatch(/^[A-Z].*\.$/);
    }
  });

  it("calls an idea started once a question on it has been answered, before its lesson is done", () => {
    const idea = LESSONS[first].teaches[0].id;
    const practised: Standing = {
      ...NO_STANDING,
      progress: new Map([[idea, { ...freshProgress(), fluencyAttempts: 2 }]]),
    };
    expect(conceptStatus(idea, practised)).toBe("started");
  });

  it("links an idea to what it builds on and what it opens the way to", () => {
    const idea = LESSONS[second].requires.find((id) => LESSONS[first].teaches.some((c) => c.id === id))!;
    const detail = conceptDetail(idea, NO_STANDING)!;
    expect(detail.lessonId).toBe(first);
    expect(detail.buildsOn).toEqual([]);
    expect(detail.opens.map((c) => c.id)).toEqual(expect.arrayContaining(LESSONS[second].teaches.map((c) => c.id)));
    expect(conceptDetail("no.such-idea", NO_STANDING)).toBeNull();
  });

  it("lists only modules on the path with written lessons, in its order, each with a summary, as Axiom lists its batches", () => {
    const listed = mapModules(NO_STANDING).map((entry) => entry.module.id);
    const written = pathModules().filter((entry) => entry.lessons.some((id) => Object.hasOwn(LESSONS, id)));
    expect(listed).toEqual(written.map((entry) => entry.id));
    for (const entry of allModules().filter((m) => m.lessons.length > 0)) expect(entry.summary, entry.id).toBeTruthy();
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
    expect(conceptDetail(later, NO_STANDING)!.related).toContainEqual(
      expect.objectContaining({ id: earlier, direction: "from" }),
    );
    expect(conceptDetail(earlier, NO_STANDING)!.related).toContainEqual(
      expect.objectContaining({ id: later, direction: "to" }),
    );
  });

  it("shows an idea's links of every kind, in Axiom's words, with their notes, both ways", () => {
    const lesson = SEQUENCE.map((id) => LESSONS[id]).find((l) => (l.links ?? []).length > 0);
    expect(lesson).toBeDefined();
    const link = lesson!.links![0];
    expect(conceptDetail(link.to, NO_STANDING)!.related).toContainEqual(
      expect.objectContaining({ id: link.from, direction: "from", type: link.type, note: link.note }),
    );
    expect(conceptDetail(link.from, NO_STANDING)!.related).toContainEqual(
      expect.objectContaining({ id: link.to, direction: "to", type: link.type, note: link.note }),
    );
  });

  it("says an idea is due for review once its recall fades to 90 per cent, as Axiom does", () => {
    const idea = LESSONS[first].teaches[0].id;
    const { stability } = firstMemory(3, learnt);
    expect(conceptStatus(idea, mastered([first], new Date(learnt.getTime() + DAY)))).toBe("practised");
    expect(conceptStatus(idea, mastered([first], new Date(learnt.getTime() + (stability + 1) * DAY)))).toBe("review");
    const later = new Date(learnt.getTime() + 11 * DAY);
    expect(conceptStatus(idea, mastered([first], later, 2, later))).toBe("mastered");
  });

  it("masters an idea only over time, by Axiom's rule: Practice, two spaced recalls, then its module's mini-capstone", () => {
    const idea = LESSONS[first].teaches[0].id;
    const later = new Date(learnt.getTime() + 11 * DAY);
    expect(conceptStatus(idea, mastered([first], later, 0, later))).not.toBe("mastered");
    expect(conceptStatus(idea, mastered([first], later, 1, later))).not.toBe("mastered");
    // Past Recall, but the mini-capstone still to pass: practised, not mastered.
    expect(conceptStatus(idea, mastered([first], later, 2))).toBe("practised");
    expect(
      mapModules(mastered([first], later, 2))
        .flatMap((m) => m.concepts)
        .find((c) => c.id === idea),
    ).toMatchObject({ status: "practised", mastered: false });
    expect(conceptStatus(idea, mastered([first], later, 2, later))).toBe("mastered");
    // A mini-capstone passed before Recall still counts: the idea is mastered once Recall passes.
    expect(isMastered(idea, mastered([first], later, 1, new Date(learnt.getTime() + 4 * DAY)))).toBe(false);
    expect(conceptStatus(idea, mastered([first], later, 2, new Date(learnt.getTime() + 4 * DAY)))).toBe("mastered");
    // Counted as mastered on the Map even once a review falls due again.
    const muchLater = new Date(learnt.getTime() + 400 * DAY);
    const row = mapModules(mastered([first], muchLater, 2, later))
      .flatMap((m) => m.concepts)
      .find((c) => c.id === idea)!;
    expect(row).toMatchObject({ status: "review", mastered: true });
    // Theory comes first: an idea past Practice whose lesson is not complete is not mastered.
    const unfinished = { ...mastered([first], later, 2, later), lessons: new Map([[first, "started" as const]]) };
    expect(conceptStatus(idea, unfinished)).toBe("practised");
  });

  it("calls a lesson incomplete, complete or mastered, mastered only once every idea it teaches is", () => {
    const later = new Date(learnt.getTime() + 11 * DAY);
    expect(lessonState(first, NO_STANDING)).toBe("incomplete");
    expect(lessonState(first, { ...NO_STANDING, lessons: new Map([[first, "started"]]) })).toBe("incomplete");
    expect(lessonState(first, mastered([first], later, 0, later))).toBe("complete");
    expect(lessonState(first, mastered([first], later, 1, later))).toBe("complete");
    // Past Recall, its module's mini-capstone still to pass: complete.
    expect(lessonState(first, mastered([first], later, 2))).toBe("complete");
    expect(lessonState(first, mastered([first], later, 2, later))).toBe("mastered");
    // One idea short of its recalls keeps the lesson complete, never incomplete.
    const s = mastered([first], later, 2, later);
    const one = LESSONS[first].teaches[0].id;
    const missed: Standing = {
      ...s,
      recalls: new Map([...s.recalls, [one, { passed: 0, passedAt: [], nextFrom: later, lostAt: null }]]),
    };
    expect(lessonState(first, missed)).toBe("complete");
  });

  it("lists lessons on the Map, each locked, next, started, complete, review due or mastered", () => {
    const later = new Date(learnt.getTime() + 11 * DAY);
    const second = pathLessons()[1];
    // A new learner: the first lesson next, the rest locked.
    expect(lessonStatus(first, NO_STANDING)).toBe("next");
    expect(lessonStatus(second, NO_STANDING)).toBe("locked");
    // Begun: started, and the lesson after it next.
    const begun: Standing = { ...NO_STANDING, lessons: new Map([[first, "started"]]) };
    expect(lessonStatus(first, begun)).toBe("started");
    expect(lessonStatus(second, begun)).toBe("next");
    // Complete the day after, its ideas short of Recall and no recall due yet; then mastered once they are
    // recalled and the mini-capstone passed.
    expect(lessonStatus(first, mastered([first]))).toBe("complete");
    expect(lessonStatus(first, mastered([first], later, 2, later))).toBe("mastered");
    // A recall wanted on one of its ideas says review due, as the idea's own row does.
    const due = mastered([first], new Date(learnt.getTime() + 4 * DAY));
    expect(LESSONS[first].teaches.some((c) => conceptStatus(c.id, due) === "review")).toBe(true);
    expect(lessonStatus(first, due)).toBe("review");
    // The key names each status once, in the order a lesson moves through them.
    expect(LESSON_STATUS_MEANING.map(([status]) => status)).toEqual([
      "locked",
      "next",
      "started",
      "complete",
      "review",
      "mastered",
    ]);
    // Each module lists its written lessons in the path's order, with their titles and statuses.
    const rows = mapModules(NO_STANDING).flatMap((m) => m.lessons);
    expect(rows.map((l) => l.id)).toEqual(pathLessons().filter((id) => Object.hasOwn(LESSONS, id)));
    expect(rows[0]).toMatchObject({ id: first, title: LESSONS[first].title, state: "incomplete", status: "next" });
  });

  it("counts lessons, those complete with the mastered among them, and those mastered", () => {
    const later = new Date(learnt.getTime() + 11 * DAY);
    const lessons = (s: Standing) => mapModules(s).flatMap((m) => m.lessons);
    const total = lessons(NO_STANDING).length;
    // A new learner: every lesson, none complete, none mastered.
    expect(lessonTally(lessons(NO_STANDING))).toEqual({ lessons: total, complete: 0, mastered: 0 });
    // Complete, its ideas short of Recall.
    expect(lessonTally(lessons(mastered([first], later, 0, later)))).toEqual({
      lessons: total,
      complete: 1,
      mastered: 0,
    });
    // Mastered: still counted complete, so mastering a lesson never lowers the complete count.
    expect(lessonTally(lessons(mastered([first], later, 2, later)))).toEqual({
      lessons: total,
      complete: 1,
      mastered: 1,
    });
    expect(
      lessonTally([{ state: "incomplete" }, { state: "complete" }, { state: "mastered" }, { state: "mastered" }]),
    ).toEqual({ lessons: 4, complete: 3, mastered: 2 });
  });

  it("masters a module once every idea in it is mastered, its mini-capstone included", () => {
    const entry = mapModules(NO_STANDING)[0];
    const lessons = entry.module.lessons.filter((id) => Object.hasOwn(LESSONS, id));
    const later = new Date(learnt.getTime() + 11 * DAY);
    const all = mastered(lessons, later, 2);
    expect(moduleMastered(entry.module, all)).toBe(false);
    expect(mapModules(all)[0].concepts.every((c) => !c.mastered)).toBe(true);
    expect(mapModules(all)[0].lessons.every((l) => l.state === "complete")).toBe(true);
    const passed = mastered(lessons, later, 2, later);
    expect(moduleMastered(entry.module, passed)).toBe(true);
    expect(mapModules(passed)[0]).toMatchObject({ mastered: true });
    expect(mapModules(passed)[0].lessons.every((l) => l.state === "mastered")).toBe(true);
    expect(moduleMastered(entry.module, { ...passed, recalls: new Map() })).toBe(false);
  });

  it("shows an idea's five stages: Theory, Practice, Recall, then its module's and track's capstones", () => {
    const idea = LESSONS[first].teaches[0].id;
    expect(conceptDetail(idea, NO_STANDING)!.stages.map((s) => [s.id, s.state])).toEqual([
      ["theory", "open"],
      ["practice", "waiting"],
      ["recall", "waiting"],
      ["mini", "unwritten"],
      ["capstone", "unwritten"],
    ]);
    const s = mastered([first], learnt, 1);
    expect(conceptDetail(idea, s)!.stages).toEqual([
      { id: "theory", state: "passed", at: learnt },
      { id: "practice", state: "passed", at: learnt },
      { id: "recall", state: "climbing", passed: 1, from: new Date(learnt.getTime() + 3 * DAY) },
      { id: "mini", state: "open" },
      { id: "capstone", state: "unwritten" },
    ]);
    expect(conceptDetail(idea, s)!.lessonState).toBe("complete");
    expect(conceptDetail(idea, s)).toMatchObject({ mastered: false, masteredAt: null });
  });

  it("dates an idea's mastery by the last of its first four stages to pass", () => {
    const idea = LESSONS[first].teaches[0].id;
    const later = new Date(learnt.getTime() + 30 * DAY);
    // Recall passed on day 10; the mini-capstone on day 20, last of the four.
    const mini = new Date(learnt.getTime() + 20 * DAY);
    expect(conceptDetail(idea, mastered([first], later, 2, mini))).toMatchObject({ mastered: true, masteredAt: mini });
    // The mini-capstone passed on day 4, before Recall: mastered the day Recall passed.
    const early = new Date(learnt.getTime() + 4 * DAY);
    expect(conceptDetail(idea, mastered([first], later, 2, early))).toMatchObject({
      mastered: true,
      masteredAt: new Date(learnt.getTime() + 10 * DAY),
    });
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
