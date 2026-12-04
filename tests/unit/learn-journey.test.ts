/**
 * Learn after a lesson, against a real (in-memory) Postgres and Bedrock's
 * real lessons and bank. A lesson is completed once every question in it is
 * right: a wrong answer stays open to put right, a shown solution brings a
 * fresh question in its place, and until then Learn brings the learner back
 * to it. Then Learn goes on to the next lesson and never back to one
 * already learnt; an idea answered right first time throughout its lesson
 * passes Practice there (mastery waits for its spaced recalls), and one with
 * a slip comes back in the five spaced review questions that open later
 * lessons.
 */
import { eq, inArray } from "drizzle-orm";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { BANK } from "@/content/bank";
import { LESSONS } from "@/content/lessons";
import { conceptState, itemAttempts, itemInstances, lessonProgress, practiceSets } from "@/db/schema";
import type { Answer, AnswerKey } from "@/engine/assess/answers";
import type { Decision } from "@/engine/learn/engine";
import { isCode, isTimed, isWritten, type BankItem, type BankTemplate, type QuickItem } from "@/engine/learn/items";
import { REVIEWS_PER_LESSON, reviewMode } from "@/engine/learn/review";
import { learning } from "@/lib/learn/graph";
import { pressLearn, startLessonSet } from "@/lib/learn/press";
import {
  loadProgress,
  openSet,
  readSet,
  revealSolution,
  settleLessons,
  startItem,
  submitAnswer,
  submitCodeRun,
  type AppDb,
  type SetItemState,
} from "@/lib/learn/store";
import { lessonPractice } from "@/lib/learn/view";
import { seeded } from "@/engine/review/random";
import { freshDatabase } from "./support/pglite";

const { graph, itemsByConcept } = learning();
const marking = { typical: graph.typical };
const HOUR = 3_600_000;
let clock = new Date("2026-12-01T09:00:00Z").getTime();
/** Each step a little later than the one before. */
const tick = () => new Date((clock += HOUR));

let db: AppDb;
let close: () => Promise<void>;

beforeAll(async () => {
  ({ db, close } = await freshDatabase());
  // Sets are drawn at random: the same draw every run, so the journey is the same every run.
  const rng = seeded(20261203);
  vi.spyOn(Math, "random").mockImplementation(() => rng.next());
}, 60_000);
afterAll(async () => {
  vi.restoreAllMocks();
  await close();
});

function keyAnswer(key: AnswerKey, right: boolean): Answer {
  switch (key.kind) {
    case "number":
      return { kind: "number", text: String(right ? key.value : key.value + 1000) };
    case "expression":
      return { kind: "expression", latex: right ? key.expected : "123456" };
    case "choice":
      return { kind: "choice", selected: right ? key.correct : (key.correct + 1) % key.options };
    case "output":
      return { kind: "output", text: right ? key.expected : "not what it prints" };
    case "word":
      return { kind: "word", text: right ? key.expected : "not the word" };
  }
}

const isQuick = (i: SetItemState) => !isCode(i.item as BankItem) && !isWritten(i.item as BankItem);

/** Answers a question as a learner would, right or wrong, quickly and without hints. */
async function answer(i: SetItemState, right: boolean) {
  const item = i.item as BankItem;
  if (isCode(item)) {
    return submitCodeRun(
      db,
      i.instanceId,
      right ? { passed: 3, total: 3, code: item.solution } : { passed: 1, total: 3, code: "pass" },
      marking,
      tick(),
    );
  }
  if (isWritten(item)) throw new Error("These lessons have no proofs");
  const at = tick();
  // A timed question is answered four seconds after Start, as the clock on the server measures it.
  if (isTimed(i)) await startItem(db, i.instanceId, new Date(at.getTime() - 4_000));
  return submitAnswer(db, i.instanceId, keyAnswer((item as QuickItem).key, right), 4_000, marking, at);
}

async function setOf(lessonId: string) {
  const open = await openSet(db, lessonId);
  if (!open) throw new Error(`No open set on ${lessonId}`);
  return (await readSet(db, String(open.id)))!;
}

async function statusOf(lessonId: string) {
  const [row] = await db.select().from(lessonProgress).where(eq(lessonProgress.lessonId, lessonId));
  return row?.status ?? null;
}

async function view(lessonId: string) {
  const v = await lessonPractice(db, lessonId, new Date(clock));
  if (v.kind !== "set") throw new Error(`expected a set on ${lessonId}`);
  return v;
}

const lessonOf = (d: Decision) => ("lessonId" in d ? d.lessonId : null);

const first = graph.lessons[0].id;
let second: string;
/** The idea the learner slips on in the first lesson, on a slow question. */
let slipped: string;
/** The question whose solution is shown, and the fresh one in its place. */
let shown: SetItemState;
let fresh: SetItemState;
/** The question left wrong when every other question is right. */
let leftOpen: SetItemState;

describe("a new learner", () => {
  it("is taken by Learn to the first lesson, with its questions and no review questions", async () => {
    const d = await pressLearn(db, tick());
    expect(d).toMatchObject({ action: "lesson", lessonId: first, previousLessonId: null });
    const set = await setOf(first);
    expect(set.context).toBe("lesson");
    expect(set.items.filter((i) => i.slot === null)).toEqual([]);
    const v = await view(first);
    expect(v.reviews).toEqual([]);
    expect(v).toMatchObject({ right: 0, begun: false, total: set.items.length });
  });

  it("is brought back to the same set, not a new one, if Learn is pressed again", async () => {
    const before = await setOf(first);
    const d = await pressLearn(db, tick());
    expect(d).toMatchObject({ action: "resume", kind: "practice", lessonId: first, setId: before.id });
    expect((await setOf(first)).id).toBe(before.id);
    expect(await db.select().from(practiceSets)).toHaveLength(1);
  });
});

describe("a wrong answer", () => {
  it("is not right: the count stays, and the question stays open to get right", async () => {
    const set = await setOf(first);
    // A short answer, timed as System 1 is: the learner slips on its idea's reasoning.
    const target = set.items.find((i) => isQuick(i) && i.mode === "reasoning")!;
    slipped = target.concept;

    const r = await answer(target, false);
    expect(r).toMatchObject({ solved: false, setFinished: false });
    const after = await view(first);
    expect(after).toMatchObject({ right: 0, begun: true, summary: null });
    expect(await statusOf(first)).toBe("started");

    // Right at the second try: solved and counted right, but only the first answer counted towards mastery.
    expect(await answer(target, true)).toMatchObject({ solved: true });
    const solved = (await readSet(db, set.id))!.items.find((i) => i.instanceId === target.instanceId)!;
    expect(solved).toMatchObject({ solved: true, firstScore: 0, firstCorrect: false });
    expect((await view(first)).right).toBe(1);
  });

  it("keeps the lesson's place on a reload: what is right stays right, and the next question is the same", async () => {
    const a = await view(first);
    const b = await view(first);
    expect(b.next).toEqual(a.next);
    expect(b.right).toBe(a.right);
  });
});

describe("a shown solution", () => {
  it("brings a fresh question from the same template in its place, straight after it", async () => {
    const set = await setOf(first);
    // On the idea already slipped on, if it has another quick question, so another idea stays clean.
    const open = set.items.filter((i) => isQuick(i) && i.attempts === 0);
    shown = open.find((i) => i.concept === slipped) ?? open[0];
    await answer(shown, false);
    const before = await loadProgress(db);
    const r = await revealSolution(db, shown.instanceId, { ...marking, itemsByConcept }, tick());
    expect(r.fresh).not.toBeNull();
    expect(r.setFinished).toBe(false);
    // Showing a quick question's solution moves nothing: its first answer already counted.
    expect((await loadProgress(db)).get(shown.concept)).toEqual(before.get(shown.concept));

    fresh = (await setOf(first)).items.find((i) => i.instanceId === r.fresh)!;
    expect(fresh).toMatchObject({
      templateId: shown.templateId,
      slot: shown.slot,
      concept: shown.concept,
      replaces: shown.instanceId,
      solved: false,
      attempts: 0,
    });
    expect(fresh.item).not.toEqual(shown.item);

    const v = await view(first);
    const all = [...v.reviews, ...Object.values(v.bySlot).flat(), ...v.leftover];
    const at = all.findIndex((q) => q.instanceId === shown.instanceId);
    expect(all[at + 1].instanceId).toBe(fresh.instanceId);
    const number = all[at].label.match(/^Question (\d+) of \d+$/)![1];
    expect(all[at + 1].label).toBe(`Question ${number} again`);
    expect(all[at].freshOne).toEqual({ instanceId: fresh.instanceId, label: `Question ${number} again` });
    expect(all[at].solution).not.toBeNull();
    // The fresh one counts in place of the one shown: the total stays the same.
    expect(v.total).toBe(set.items.length);
    expect(v.right).toBe(1);
  });

  it("leaves ability alone when the fresh question is answered, and is right once it is", async () => {
    const before = await loadProgress(db);
    expect(await answer(fresh, false)).toMatchObject({ solved: false, first: true });
    expect(await answer(fresh, true)).toMatchObject({ solved: true });
    expect((await loadProgress(db)).get(fresh.concept)).toEqual(before.get(fresh.concept));
    expect((await view(first)).right).toBe(2);
  });
});

describe("finishing a lesson", () => {
  it("does not complete it while any question is wrong, and Learn brings the learner back to it", async () => {
    const set = await setOf(first);
    const open = set.items.filter((i) => !i.solved && !i.revealed && !i.voided && i.attempts === 0);
    // A slip on another idea, left wrong; everything else right first time.
    leftOpen = open.find((i) => i.concept !== slipped && isQuick(i))!;
    for (const i of open) {
      if (i.instanceId === leftOpen.instanceId) continue;
      await answer(i, true);
      expect(await statusOf(first)).toBe("started");
    }
    const last = await answer(leftOpen, false);
    expect(last).toMatchObject({ solved: false, setFinished: false });
    expect(await statusOf(first)).toBe("started");

    const v = await view(first);
    expect(v).toMatchObject({ own: true, closed: false, lessonDone: false, summary: null, right: v.total - 1 });
    expect(v.next?.instanceId).toBe(leftOpen.instanceId);

    // Learn goes back to the lesson's questions, not on, however many times it is pressed.
    for (let n = 0; n < 2; n++) {
      const d = await pressLearn(db, tick());
      expect(d).toMatchObject({ action: "resume", kind: "practice", lessonId: first, setId: set.id });
    }
    expect(await statusOf(first)).toBe("started");
  });

  it("completes it once the last wrong question is put right, and the summary counts first answers", async () => {
    const r = await answer(leftOpen, true);
    expect(r).toMatchObject({ solved: true, setFinished: true });
    expect(await statusOf(first)).toBe("completed");
    const v = await view(first);
    expect(v).toMatchObject({ own: true, closed: true, lessonDone: true, next: null, right: v.total });
    expect(v.summary).toMatchObject({ complete: true, lesson: true });
    // The questions first served, of which three were not right first time: the slip, the solution shown, the last.
    const originals = (await readSet(db, v.setId))!.items.filter((i) => i.replaces === null);
    expect(v.summary!.counted).toBe(originals.length);
    expect(v.summary!.right).toBe(originals.length - 3);
  });

  it("masters every idea answered right first time throughout, and not the ones with a slip", async () => {
    const progress = await loadProgress(db);
    const ideas = LESSONS[first].teaches.map((c) => c.id);
    const slips = new Set([slipped, shown.concept, leftOpen.concept]);
    const clean = ideas.filter((c) => !slips.has(c));
    expect(clean.length).toBeGreaterThan(0);
    for (const c of clean) expect(progress.get(c)?.masteredAt, c).toBeTruthy();
    for (const c of slips) expect(progress.get(c)?.masteredAt ?? null, c).toBeNull();
    const summary = (await view(first)).summary!;
    // Past Practice, not mastered: mastery waits for two spaced recalls, days from now.
    for (const c of summary.concepts) expect(c.stage).toBe(clean.includes(c.id) ? "practised" : "learning");
    expect(summary.concepts.filter((c) => c.stage === "practised").every((c) => c.justNow)).toBe(true);
  });

  it("is never made incomplete again, and Learn goes on to the next lesson", async () => {
    const d = await pressLearn(db, tick());
    expect(d.action).toBe("lesson");
    second = lessonOf(d)!;
    expect(second).not.toBe(first);
    expect(d).toMatchObject({ previousLessonId: first });
    await settleLessons(db, tick());
    expect(await statusOf(first)).toBe("completed");
  });
});

describe("the next lesson", () => {
  it("opens with exactly five review questions, a slow one for the idea whose reasoning lags, never a proof or a program", async () => {
    const progress = await loadProgress(db);
    expect(reviewMode(progress.get(slipped), graph.typical.get(slipped))).toBe("reasoning");
    const set = await setOf(second);
    const reviews = set.items.filter((i) => i.slot === null);
    expect(reviews).toHaveLength(REVIEWS_PER_LESSON);
    const own = new Set(LESSONS[second].teaches.map((c) => c.id));
    for (const r of reviews) {
      expect(own.has(r.concept)).toBe(false);
      expect(isCode(r.item as BankItem)).toBe(false);
      expect(isWritten(r.item as BankItem)).toBe(false);
      expect(BANK.find((t) => t.id === r.templateId)?.fixed).toBe(false);
    }
    // The weakest ideas come first: those still being learnt before those past Practice and well remembered.
    expect(reviews.map((r) => r.concept)).toEqual(expect.arrayContaining([slipped, leftOpen.concept]));
    // Each of the kind its idea needs, where the bank has a fresh one of that kind.
    const fresh = (t: BankTemplate) => !t.fixed && !t.proof && !isCode(t.make(seeded(0)));
    for (const r of reviews) {
      const wanted = reviewMode(progress.get(r.concept), graph.typical.get(r.concept));
      if (BANK.some((t) => t.concept === r.concept && t.mode === wanted && fresh(t)))
        expect(r.mode, r.concept).toBe(wanted);
    }
  });

  it("needs a recall question answered, not right: a wrong one shows its worked solution, and the lesson completes", async () => {
    const set = await setOf(second);
    const [review, ...otherRecalls] = set.items.filter((i) => i.slot === null);
    const own = set.items.filter((i) => i.slot !== null);
    // The recall question wrong, as the first answer: it needs nothing more, and shows its solution.
    expect(await answer(review, false)).toMatchObject({ solved: false, revealed: true, setFinished: false });
    const shown = (await readSet(db, set.id))!.items.find((i) => i.instanceId === review.instanceId)!;
    expect(shown).toMatchObject({ solved: false, revealed: true });
    // No fresh question takes its place.
    expect((await readSet(db, set.id))!.items.filter((i) => i.replaces === review.instanceId)).toEqual([]);
    // The lesson's own questions must still all be right (as the first lesson showed); here they are.
    const [last, ...rest] = [...otherRecalls, ...own].reverse();
    for (const i of rest) await answer(i, true);
    expect(await statusOf(second)).toBe("started");
    expect((await view(second)).next?.instanceId).toBe(last.instanceId);
    expect(await answer(last, true)).toMatchObject({ solved: true, setFinished: true });
    expect(await statusOf(second)).toBe("completed");
    // Its page counts every question done, and the recall question as not right first time.
    const done = await view(second);
    expect(done).toMatchObject({ closed: true, finished: done.total });
    expect(done.reviews.find((q) => q.instanceId === review.instanceId)).toMatchObject({
      revealed: true,
      rightFirstTime: false,
    });
  });

  it("leaves practice on a finished lesson the learner's own: finishing it changes nothing about the lesson", async () => {
    // Revisiting the first lesson: Practise again starts optional practice there.
    const practice = await startLessonSet(db, first, tick());
    expect(practice).not.toBeNull();
    const set = (await readSet(db, practice!))!;
    expect(set.context).toBe("review");
    // Learn still goes forward, never back to it.
    const d = await pressLearn(db, tick());
    expect(d.action).toBe("lesson");
    expect([first, second]).not.toContain(lessonOf(d));
    // A shown solution in extra practice brings no fresh question.
    const quick = set.items.find(isQuick)!;
    await answer(quick, false);
    expect((await revealSolution(db, quick.instanceId, { ...marking, itemsByConcept }, tick())).fresh).toBeNull();
    for (const i of set.items) if (i.instanceId !== quick.instanceId) await answer(i, true);
    expect((await readSet(db, practice!))!.completedAt).not.toBeNull();
    expect(await statusOf(first)).toBe("completed");
    expect((await view(first)).summary).toMatchObject({ complete: true, lesson: false });
  });
});

describe("a lesson completed by an earlier version of Bedrock with a question still wrong", () => {
  /** As an earlier version left it: complete, with its last question answered wrong and never put right. */
  async function completedWithASlip(lessonId: string) {
    const set = await setOf(lessonId);
    const [last, ...rest] = [...set.items].reverse();
    for (const i of rest) await answer(i, true);
    await db.insert(itemAttempts).values({
      instanceId: Number(last.instanceId),
      answer: { kind: "number", text: "0" },
      score: 0,
      correct: false,
      hintLevel: 0,
      submittedAt: tick(),
    });
    await db
      .update(lessonProgress)
      .set({ status: "completed", completedAt: tick() })
      .where(eq(lessonProgress.lessonId, lessonId));
    return { set, last };
  }

  let third: string;
  it("opens again when Learn is pressed, and Learn brings the learner back to put it right", async () => {
    third = lessonOf(await pressLearn(db, tick()))!;
    const { set, last } = await completedWithASlip(third);
    expect(await statusOf(third)).toBe("completed");

    // Settling another lesson leaves it be; Learn, or its own page, opens it again.
    await settleLessons(db, tick(), "some-other-lesson");
    expect(await statusOf(third)).toBe("completed");
    const d = await pressLearn(db, tick());
    expect(await statusOf(third)).toBe("started");
    expect(d).toMatchObject({ action: "resume", kind: "practice", lessonId: third, setId: set.id });
    expect((await view(third)).next?.instanceId).toBe(last.instanceId);

    const item = last.item as BankItem;
    if (isCode(item))
      await submitCodeRun(db, last.instanceId, { passed: 3, total: 3, code: item.solution }, marking, tick());
    else await answer(last, true);
    expect(await statusOf(third)).toBe("completed");
    expect(lessonOf(await pressLearn(db, tick()))).not.toBe(third);
  });

  it("opens again with its own questions even after practice was started on it", async () => {
    const fourth = lessonOf(await pressLearn(db, tick()))!;
    const { set, last } = await completedWithASlip(fourth);
    // Practise again on it, as the earlier version offered: its own questions closed for extra practice.
    const extra = (await startLessonSet(db, fourth, tick()))!;
    expect((await readSet(db, extra))!.context).toBe("review");
    expect((await openSet(db, fourth))?.context).toBe("review");

    await settleLessons(db, tick(), fourth);
    expect(await statusOf(fourth)).toBe("started");
    expect((await openSet(db, fourth))?.id).toBe(Number(set.id));
    expect((await readSet(db, extra))!.completedAt).not.toBeNull();
    const v = await view(fourth);
    expect(v).toMatchObject({ setId: set.id, own: true, closed: false, lessonDone: false });
    expect(v.next?.instanceId).toBe(last.instanceId);
    expect(await pressLearn(db, tick())).toMatchObject({
      action: "resume",
      kind: "practice",
      lessonId: fourth,
      setId: set.id,
    });

    // Put right, it completes, and its page shows how its own questions went, not the practice closed on it.
    const item = last.item as BankItem;
    if (isCode(item))
      await submitCodeRun(db, last.instanceId, { passed: 3, total: 3, code: item.solution }, marking, tick());
    else await answer(last, true);
    expect(await statusOf(fourth)).toBe("completed");
    const done = await view(fourth);
    expect(done).toMatchObject({ setId: set.id, own: true, closed: true, lessonDone: true });
    expect(done.summary).toMatchObject({ complete: true, lesson: true });
  });
});

describe("a lesson held open only by a wrong recall answer, as an earlier version left it", () => {
  it("settles now: the recall answer's worked solution shows, and the lesson completes", async () => {
    const lessonId = lessonOf(await pressLearn(db, tick()))!;
    const set = await setOf(lessonId);
    const recalls = set.items.filter((i) => i.slot === null);
    expect(recalls.length).toBeGreaterThan(0);
    const [missed] = recalls;
    // As before: the miss recorded with no solution shown, every other question right, the lesson still open.
    await db.insert(itemAttempts).values({
      instanceId: Number(missed.instanceId),
      answer: { kind: "number", text: "0" },
      score: 0,
      correct: false,
      hintLevel: 0,
      submittedAt: tick(),
    });
    for (const i of set.items) if (i.instanceId !== missed.instanceId) await answer(i, true);
    // Answering the last right settles the set at once.
    expect(await statusOf(lessonId)).toBe("completed");
    const after = (await readSet(db, set.id))!.items.find((i) => i.instanceId === missed.instanceId)!;
    expect(after).toMatchObject({ solved: false, revealed: true });
  });

  it("settles when Learn reads it, and a completed lesson with a wrong recall answer never opens again", async () => {
    const lessonId = lessonOf(await pressLearn(db, tick()))!;
    const set = await setOf(lessonId);
    const [missed] = set.items.filter((i) => i.slot === null);
    for (const i of set.items) if (i.instanceId !== missed.instanceId) await answer(i, true);
    // An earlier version: the recall miss left open, with the lesson waiting for it.
    await db.insert(itemAttempts).values({
      instanceId: Number(missed.instanceId),
      answer: { kind: "number", text: "0" },
      score: 0,
      correct: false,
      hintLevel: 0,
      submittedAt: tick(),
    });
    expect(await statusOf(lessonId)).toBe("started");
    await settleLessons(db, tick());
    expect(await statusOf(lessonId)).toBe("completed");
    // And settled, it stays complete.
    await settleLessons(db, tick());
    expect(await statusOf(lessonId)).toBe("completed");
    expect(lessonOf(await pressLearn(db, tick()))).not.toBe(lessonId);
  });
});

describe("a lesson completed by an earlier version of Bedrock, right first time", () => {
  it("masters its ideas as of when it was done, once Learn or its page reads it", async () => {
    // As an earlier version left it: complete, every answer right first time, nothing mastered.
    const ideas = LESSONS[second].teaches.map((c) => c.id);
    await db
      .update(conceptState)
      .set({ masteredAt: null, stability: null, difficulty: null, lastReviewedAt: null })
      .where(inArray(conceptState.conceptId, ideas));
    const [row] = await db.select().from(lessonProgress).where(eq(lessonProgress.lessonId, second));
    expect(row.status).toBe("completed");

    await settleLessons(db, tick(), second);
    const progress = await loadProgress(db);
    for (const c of ideas) {
      expect(progress.get(c)?.masteredAt, c).toEqual(row.completedAt);
      expect(progress.get(c)?.memory?.lastReviewedAt).toEqual(row.completedAt);
    }
    // The idea with a slip in the first lesson is left to its review questions: the lesson does not master it.
    const before = (await loadProgress(db)).get(slipped)?.masteredAt ?? null;
    await settleLessons(db, tick());
    expect((await loadProgress(db)).get(slipped)?.masteredAt ?? null).toEqual(before);
  });

  it("never serves the same generated question twice, fresh ones in place of a shown solution included", async () => {
    const rows = await db
      .select({ fingerprint: itemInstances.fingerprint, seed: itemInstances.seed })
      .from(itemInstances);
    const generated = rows.filter((r) => r.seed !== null).map((r) => r.fingerprint);
    expect(new Set(generated).size).toBe(generated.length);
  });
});
