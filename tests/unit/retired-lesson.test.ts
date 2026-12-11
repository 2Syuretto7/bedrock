/**
 * A lesson the syllabus retires, its ideas merged into another lesson
 * (content/retired.ts), as Defaults and keywords went into Where names live
 * and how calls fill them. Against a real (in-memory) Postgres and Bedrock's
 * real lessons: a learner who finished both keeps everything, and one who
 * was part of the way through the retired lesson is brought back to the
 * lesson that now teaches its ideas, for those ideas alone.
 */
import { afterAll, beforeEach, describe, expect, it, vi } from "vitest";
import { CAPSTONES } from "@/content/capstones";
import { pathLessons } from "@/content/curriculum";
import { LESSONS } from "@/content/lessons";
import { RETIRED_LESSONS } from "@/content/retired";
import { capstoneSubmissions, conceptState, lessonProgress, practiceSets } from "@/db/schema";
import { seeded } from "@/engine/review/random";
import { pressLearn } from "@/lib/learn/press";
import { loadStanding } from "@/lib/learn/standing-of";
import { learning } from "@/lib/learn/graph";
import {
  createPracticeSet,
  openSet,
  readSet,
  startItem,
  submitAnswer,
  submitCodeRun,
  type AppDb,
} from "@/lib/learn/store";
import { isCode, isTimed, type BankItem, type QuickItem } from "@/engine/learn/items";
import { rightAnswer } from "./support/answers";
import { conceptStatus, lessonState } from "@/lib/map";
import { freshDatabase } from "./support/pglite";

const RETIRED = "py-arguments";
const INTO = RETIRED_LESSONS[RETIRED].into;
const DAY = 86_400_000;
const now = new Date("2026-12-11T09:00:00Z");
const before = new Date(now.getTime() - 10 * DAY);
const merged = ["py.default-args", "py.keyword-args"];
const marking = { typical: learning().graph.typical };

let db: AppDb;
let close: (() => Promise<void>) | null = null;

afterAll(async () => {
  vi.restoreAllMocks();
  await close?.();
});

beforeEach(async () => {
  await close?.();
  ({ db, close } = await freshDatabase());
  const rng = seeded(20261211);
  vi.spyOn(Math, "random").mockImplementation(() => rng.next());
}, 60_000);

/** Every lesson up to and including the merged one finished ten days ago, as it was written then, and every capstone on them passed. */
async function finishedUpTo(retired: "completed" | "started") {
  const path = pathLessons();
  const done = path.slice(0, path.indexOf(INTO) + 1);
  const taught = new Set<string>();
  for (const id of done) {
    // The merged lesson as it was before: without the ideas the retired lesson taught.
    const teaches = LESSONS[id].teaches.map((c) => c.id).filter((c) => id !== INTO || !merged.includes(c));
    await db
      .insert(lessonProgress)
      .values({ lessonId: id, status: "completed", startedAt: before, completedAt: before });
    await db.insert(practiceSets).values({
      context: "lesson",
      purpose: "lesson",
      lessonId: id,
      conceptIds: teaches,
      createdAt: before,
      completedAt: before,
    });
    for (const c of teaches) taught.add(c);
  }
  // The retired lesson, finished or left part of the way through.
  const at = new Date(before.getTime() + DAY);
  await db.insert(lessonProgress).values({
    lessonId: RETIRED,
    status: retired,
    startedAt: at,
    completedAt: retired === "completed" ? at : null,
  });
  if (retired === "completed") {
    await db.insert(practiceSets).values({
      context: "lesson",
      purpose: "lesson",
      lessonId: RETIRED,
      conceptIds: merged,
      createdAt: at,
      completedAt: at,
    });
    for (const c of merged) taught.add(c);
  } else {
    // Its questions served, as they were then, and none of them answered yet.
    const { graph, itemsByConcept } = learning();
    await createPracticeSet(
      db,
      { context: "lesson", purpose: "lesson", lessonId: RETIRED, conceptIds: merged, reviewsBesides: merged },
      { itemsByConcept, typical: graph.typical },
      at,
    );
  }
  for (const c of taught)
    await db.insert(conceptState).values({
      conceptId: c,
      fluencyTheta: 1,
      reasoningTheta: 1,
      fluencyAttempts: 5,
      reasoningAttempts: 3,
      stability: 20,
      difficulty: 5,
      lastReviewedAt: before,
      dueAt: new Date(before.getTime() + 20 * DAY),
      masteredAt: before,
    });
  for (const capstone of CAPSTONES.filter((c) => c.closes.every((idea) => taught.has(idea))))
    await db.insert(capstoneSubmissions).values({
      capstoneId: capstone.id,
      draft: 1,
      status: "graded",
      feedback: { passed: true, score: 1, closes: [...capstone.closes] },
      createdAt: before,
      submittedAt: before,
      gradedAt: before,
    });
}

describe("a lesson the syllabus retires", () => {
  it("is off the path, and its ideas are taught by the lesson it went into", () => {
    expect(Object.hasOwn(LESSONS, RETIRED)).toBe(false);
    expect(pathLessons()).not.toContain(RETIRED);
    expect(LESSONS[INTO].teaches.map((c) => c.id)).toEqual(expect.arrayContaining(merged));
  });

  it("leaves a learner who finished it where they were: nothing opens again", async () => {
    await finishedUpTo("completed");
    const standing = await loadStanding(db, now);
    expect(lessonState(INTO, standing)).not.toBe("incomplete");
    for (const c of merged) expect(conceptStatus(c, standing)).not.toBe("started");
    const decision = await pressLearn(db, now);
    expect(decision).not.toMatchObject({ lessonId: INTO });
    expect(decision).not.toMatchObject({ lessonId: RETIRED });
  });

  it("brings a learner part of the way through it back to the lesson it went into, for its ideas alone", async () => {
    await finishedUpTo("started");
    const standing = await loadStanding(db, now);
    expect(lessonState(INTO, standing)).toBe("incomplete");
    const decision = await pressLearn(db, now);
    expect(decision).toMatchObject({ lessonId: INTO });
    const open = await openSet(db, INTO);
    expect(open?.conceptIds.sort()).toEqual([...merged].sort());
    // The ideas the lesson already taught keep their stages.
    for (const c of LESSONS[INTO].teaches.map((t) => t.id).filter((c) => !merged.includes(c)))
      expect(conceptStatus(c, standing)).not.toBe("started");

    // Once their questions are right, the lesson is complete again and Learn moves on.
    const set = (await readSet(db, String(open!.id)))!;
    let clock = now.getTime();
    for (const i of set.items) {
      const at = new Date((clock += 60_000));
      const item = i.item as BankItem;
      if (isCode(item))
        await submitCodeRun(db, i.instanceId, { passed: 3, total: 3, code: item.solution }, marking, at);
      else {
        if (isTimed(i)) await startItem(db, i.instanceId, new Date(at.getTime() - 4_000));
        await submitAnswer(db, i.instanceId, rightAnswer((item as QuickItem).key), 4_000, marking, at);
      }
    }
    const later = new Date(clock + 60_000);
    expect(lessonState(INTO, await loadStanding(db, later))).not.toBe("incomplete");
    const next = await pressLearn(db, later);
    expect(next).not.toMatchObject({ lessonId: INTO });
    expect(next).not.toMatchObject({ lessonId: RETIRED });
  });
});
