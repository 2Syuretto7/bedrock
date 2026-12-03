/**
 * Learn after a lesson, against a real (in-memory) Postgres and Bedrock's
 * real lessons and bank. A lesson is completed once, when every question in
 * it has been answered; Learn then goes on to the next lesson and never back
 * to one already learnt; an idea answered right first time throughout its
 * lesson is mastered there, and one with a slip comes back in the three
 * spaced review questions that open later lessons.
 */
import { eq, inArray } from "drizzle-orm";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { BANK } from "@/content/bank";
import { LESSONS } from "@/content/lessons";
import { conceptState, itemAttempts, lessonProgress, practiceSets } from "@/db/schema";
import type { Answer, AnswerKey } from "@/engine/assess/answers";
import type { Decision } from "@/engine/learn/engine";
import { isCode, isWritten, type BankItem, type BankTemplate, type QuickItem } from "@/engine/learn/items";
import { REVIEWS_PER_LESSON, reviewMode } from "@/engine/learn/review";
import { learning } from "@/lib/learn/graph";
import { pressLearn, startLessonSet } from "@/lib/learn/press";
import {
  loadProgress,
  openSet,
  readSet,
  settleLessons,
  submitAnswer,
  submitCodeRun,
  type AppDb,
  type SetItemState,
} from "@/lib/learn/store";
import { lessonPractice } from "@/lib/learn/view";
import { seeded } from "@/engine/review/random";
import { freshDatabase } from "./support/pglite";

const { graph } = learning();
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
  }
}

const isQuick = (i: SetItemState) => !isCode(i.item as BankItem) && !isWritten(i.item as BankItem);

/** Answers a question as a learner would, right or wrong, quickly and without hints. */
async function answer(i: SetItemState, right: boolean) {
  const item = i.item as BankItem;
  if (isCode(item)) {
    return submitCodeRun(db, i.instanceId, right ? { passed: 3, total: 3, code: item.solution } : { passed: 1, total: 3, code: "pass" }, marking, tick());
  }
  if (isWritten(item)) throw new Error("These lessons have no proofs");
  return submitAnswer(db, i.instanceId, keyAnswer((item as QuickItem).key, right), 4_000, marking, tick());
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
/** The question left wrong when the lesson completes. */
let leftOpen: SetItemState;

describe("a new learner", () => {
  it("is taken by Learn to the first lesson, with its questions and no review questions", async () => {
    const d = await pressLearn(db, tick());
    expect(d).toMatchObject({ action: "lesson", lessonId: first, previousLessonId: null });
    const set = await setOf(first);
    expect(set.context).toBe("lesson");
    expect(set.items.filter((i) => i.slot === null)).toEqual([]);
    expect((await view(first)).reviews).toEqual([]);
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
  it("answers the question: the count moves on, and the question stays open to get right", async () => {
    const set = await setOf(first);
    // A slow question with a key: the learner slips on its idea's reasoning.
    const target = set.items.find((i) => isQuick(i) && i.mode === "reasoning")!;
    slipped = target.concept;
    const before = await view(first);
    expect(before.finished).toBe(0);

    const r = await answer(target, false);
    expect(r).toMatchObject({ solved: false, setFinished: false });
    const after = await view(first);
    expect(after.finished).toBe(1);
    expect(after.next?.instanceId).not.toBe(target.instanceId);
    expect(after.unfinished.map((q) => q.instanceId)).toEqual([target.instanceId]);
    expect(after.summary).toBeNull();

    // Right at the second try: solved, but only the first answer counted.
    expect(await answer(target, true)).toMatchObject({ solved: true });
    const solved = (await readSet(db, set.id))!.items.find((i) => i.instanceId === target.instanceId)!;
    expect(solved).toMatchObject({ solved: true, firstScore: 0, firstCorrect: false });
    expect((await view(first)).unfinished).toEqual([]);
  });

  it("keeps the lesson's place on a reload: what is answered stays answered, and the next question is the same", async () => {
    const a = await view(first);
    const b = await view(first);
    expect(b.next).toEqual(a.next);
    expect(b.finished).toBe(a.finished);
  });
});

describe("finishing a lesson", () => {
  it("completes it once every question is answered, even with one still to get right", async () => {
    const set = await setOf(first);
    const open = set.items.filter((i) => !i.solved && !i.revealed && !i.voided && i.attempts === 0);
    // A slip on another idea, left wrong; everything else right first time.
    leftOpen = open.find((i) => i.concept !== slipped && isQuick(i))!;
    for (const i of open) {
      if (i.instanceId === leftOpen.instanceId) continue;
      expect(await statusOf(first)).toBe("started");
      await answer(i, true);
    }
    expect(await statusOf(first)).toBe("started");
    const last = await answer(leftOpen, false);
    expect(last).toMatchObject({ solved: false, setFinished: false });
    expect(await statusOf(first)).toBe("completed");

    const v = await view(first);
    expect(v).toMatchObject({ own: true, closed: false, lessonDone: true, next: null, finished: v.total });
    expect(v.unfinished.map((q) => q.instanceId)).toEqual([leftOpen.instanceId]);
    expect(v.summary).toMatchObject({ complete: true, lesson: true });
    expect(v.summary!.right).toBe(v.summary!.counted - 2);
  });

  it("masters every idea answered right first time throughout, and not the one with a slip", async () => {
    const progress = await loadProgress(db);
    const ideas = LESSONS[first].teaches.map((c) => c.id);
    const clean = ideas.filter((c) => c !== slipped && c !== leftOpen.concept);
    expect(clean.length).toBeGreaterThan(0);
    for (const c of clean) expect(progress.get(c)?.masteredAt, c).toBeTruthy();
    expect(progress.get(slipped)?.masteredAt ?? null).toBeNull();
    const summary = (await view(first)).summary!;
    for (const c of summary.concepts) expect(c.mastered).toBe(clean.includes(c.id));
    expect(summary.concepts.filter((c) => c.mastered).every((c) => c.justNow)).toBe(true);
  });

  it("is never made incomplete again, and Learn goes on to the next lesson", async () => {
    const d = await pressLearn(db, tick());
    expect(d.action).toBe("lesson");
    second = lessonOf(d)!;
    expect(second).not.toBe(first);
    expect(d).toMatchObject({ previousLessonId: first });
    expect(await statusOf(first)).toBe("completed");
    // The question left open is still there to finish on the first lesson's page.
    expect((await openSet(db, first))?.id).toBeDefined();
  });

  it("closes the set once the question left open is put right, and the lesson stays complete", async () => {
    const r = await answer(leftOpen, true);
    expect(r).toMatchObject({ solved: true, setFinished: true });
    expect(await statusOf(first)).toBe("completed");
    const v = await view(first);
    expect(v).toMatchObject({ closed: true, lessonDone: true, unfinished: [] });
    expect(v.summary).toMatchObject({ complete: true, lesson: true });
  });
});

describe("the next lesson", () => {
  it("opens with exactly three review questions, a slow one for the idea whose reasoning lags, never a proof or a program", async () => {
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
    // The ideas still being learnt come before mastered ones that are not yet due.
    expect(reviews.map((r) => r.concept)).toEqual(expect.arrayContaining([slipped, leftOpen.concept]));
    // Each of the kind its idea needs, where the bank has a fresh one of that kind.
    const fresh = (t: BankTemplate) => !t.fixed && !t.proof && !isCode(t.make(seeded(0)));
    for (const r of reviews) {
      const wanted = reviewMode(progress.get(r.concept), graph.typical.get(r.concept));
      if (BANK.some((t) => t.concept === r.concept && t.mode === wanted && fresh(t))) expect(r.mode, r.concept).toBe(wanted);
    }
  });

  it("is where Learn goes while it is under way, even with a fresh set of practice open on the first lesson", async () => {
    // Revisiting the first lesson: Practise again starts optional practice there.
    const practice = await startLessonSet(db, first, tick());
    expect(practice).not.toBeNull();
    expect((await readSet(db, practice!))!.context).toBe("review");
    expect(await statusOf(first)).toBe("completed");
    const d = await pressLearn(db, tick());
    expect(d).toMatchObject({ action: "resume", kind: "practice", lessonId: second });
  });

  it("completes in its turn, and Learn goes forward again, never back to the first", async () => {
    const set = await setOf(second);
    for (const i of set.items) await answer(i, true);
    expect(await statusOf(second)).toBe("completed");
    expect((await view(second)).summary).toMatchObject({ complete: true, lesson: true });
    const d = await pressLearn(db, tick());
    expect(d.action).toBe("lesson");
    expect([first, second]).not.toContain(lessonOf(d));
    // The practice left open on the first lesson stays there, and the lesson stays complete.
    expect((await openSet(db, first))?.context).toBe("review");
    expect(await statusOf(first)).toBe("completed");
  });

  it("leaves practice on a finished lesson the learner's own: finishing it changes nothing about the lesson", async () => {
    const practice = (await openSet(db, first))!;
    const set = (await readSet(db, String(practice.id)))!;
    for (const i of set.items) await answer(i, true);
    expect((await readSet(db, String(practice.id)))!.completedAt).not.toBeNull();
    expect(await statusOf(first)).toBe("completed");
    const v = await view(first);
    expect(v.summary).toMatchObject({ complete: true, lesson: false });
  });
});

describe("a lesson left at every question answered by an earlier version of Bedrock", () => {
  it("completes as soon as Learn is pressed, and Learn goes on from it", async () => {
    const d = await pressLearn(db, tick());
    const third = lessonOf(d)!;
    expect(d.action === "lesson" || d.action === "resume").toBe(true);
    const set = await setOf(third);
    const [last, ...rest] = [...set.items].reverse();
    for (const i of rest) await answer(i, true);
    expect(await statusOf(third)).toBe("started");
    // As an earlier version recorded a wrong answer: kept, but nothing settled.
    await db.insert(itemAttempts).values({
      instanceId: Number(last.instanceId),
      answer: { kind: "number", text: "0" },
      score: 0,
      correct: false,
      hintLevel: 0,
      submittedAt: tick(),
    });
    expect(await statusOf(third)).toBe("started");

    // Opening the lesson's page settles it; so does Learn.
    await settleLessons(db, tick(), "some-other-lesson");
    expect(await statusOf(third)).toBe("started");
    const next = await pressLearn(db, tick());
    expect(await statusOf(third)).toBe("completed");
    expect(next.action).toBe("lesson");
    expect([first, second, third]).not.toContain(lessonOf(next));
  });
});

describe("a lesson completed by an earlier version of Bedrock, right first time", () => {
  it("masters its ideas as of when it was done, once Learn or its page reads it", async () => {
    // As an earlier version left it: complete, every answer right first time, nothing mastered.
    const ideas = LESSONS[second].teaches.map((c) => c.id);
    await db.update(conceptState).set({ masteredAt: null, stability: null, difficulty: null, lastReviewedAt: null }).where(inArray(conceptState.conceptId, ideas));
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
});
