/**
 * A learner's progress when a module is written again with more in it, as
 * Arnav set: a module has as many lessons as its concepts need, so a
 * finished lesson may gain ideas, and a passed capstone may close more.
 * Against a real (in-memory) Postgres and Bedrock's real lessons and bank.
 *
 * A finished lesson that gains an idea opens again for that idea alone:
 * Learn brings the learner back to it first, its questions are on the new
 * idea only, and its other ideas keep every stage they have passed. The
 * lesson stays complete from when it was, and is incomplete on the Map
 * until the new idea's questions are right. A capstone passed before it
 * gained an idea still marks the ideas it closed then, holds back only the
 * lessons that build on the new idea, and is open again for it.
 */
import { eq } from "drizzle-orm";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { CAPSTONES } from "@/content/capstones";
import { EARLIER_CLOSES } from "@/content/capstones/earlier-closes";
import { capstoneSubmissions, conceptState, lessonProgress, practiceSets } from "@/db/schema";
import type { Answer, AnswerKey } from "@/engine/assess/answers";
import { decide, waitingFor, type EngineGraph, type LearnerSnapshot } from "@/engine/learn/engine";
import { isCode, isFitch, isTimed, isWritten, type BankItem, type QuickItem } from "@/engine/learn/items";
import { seeded } from "@/engine/review/random";
import { stateOf, standingsOf, type Submission } from "@/lib/capstone/state";
import { capstoneState, saveDraft } from "@/lib/capstone/store";
import { learning } from "@/lib/learn/graph";
import { pressLearn } from "@/lib/learn/press";
import { loadStanding } from "@/lib/learn/standing-of";
import {
  loadSnapshot,
  openSet,
  readSet,
  settleLessons,
  startItem,
  submitAnswer,
  submitCodeRun,
  type AppDb,
  type SetItemState,
} from "@/lib/learn/store";
import { lessonPractice } from "@/lib/learn/view";
import { conceptStatus, lessonState } from "@/lib/map";
import { rightAnswer } from "./support/answers";
import { freshDatabase } from "./support/pglite";

const { graph } = learning();
const marking = { typical: graph.typical };
const HOUR = 3_600_000;
const DAY = 24 * HOUR;
let clock = new Date("2026-12-01T09:00:00Z").getTime();
const tick = () => new Date((clock += HOUR));

let db: AppDb;
let close: () => Promise<void>;

beforeAll(async () => {
  ({ db, close } = await freshDatabase());
  const rng = seeded(20261211);
  vi.spyOn(Math, "random").mockImplementation(() => rng.next());
}, 60_000);
afterAll(async () => {
  vi.restoreAllMocks();
  await close();
});

const right = (key: AnswerKey): Answer => rightAnswer(key);

/** Answers a question right first time, quickly and without hints. */
async function answerRight(i: SetItemState) {
  const item = i.item as BankItem;
  if (isCode(item))
    return submitCodeRun(db, i.instanceId, { passed: 3, total: 3, code: item.solution }, marking, tick());
  if (isWritten(item)) throw new Error("These lessons have no proofs");
  if (isFitch(item))
    return submitAnswer(db, i.instanceId, { kind: "fitch", lines: item.solution }, null, marking, tick());
  const at = tick();
  if (isTimed(i)) await startItem(db, i.instanceId, new Date(at.getTime() - 4_000));
  return submitAnswer(db, i.instanceId, right((item as QuickItem).key), 4_000, marking, at);
}

async function openSetOf(lessonId: string) {
  const open = await openSet(db, lessonId);
  if (!open) throw new Error(`No open set on ${lessonId}`);
  return (await readSet(db, String(open.id)))!;
}

async function finishOpenSet(lessonId: string) {
  const set = await openSetOf(lessonId);
  for (const i of set.items) if (!i.solved) await answerRight(i);
  return set;
}

async function lessonRow(lessonId: string) {
  const [row] = await db.select().from(lessonProgress).where(eq(lessonProgress.lessonId, lessonId));
  return row;
}

const first = graph.lessons[0];
const second = graph.lessons[1];
const gained = first.teaches.at(-1)!;
const kept = first.teaches.filter((c) => c !== gained);

describe("a finished lesson that gains an idea", () => {
  let completedAt: Date;

  it("is finished as written, with every idea right first time", async () => {
    expect(await pressLearn(db, tick())).toMatchObject({ action: "lesson", lessonId: first.id });
    await finishOpenSet(first.id);
    const row = await lessonRow(first.id);
    expect(row.status).toBe("completed");
    completedAt = row.completedAt!;
    // As an earlier version wrote it: the lesson had every idea but the last, which its questions never asked about.
    await db.update(practiceSets).set({ conceptIds: kept }).where(eq(practiceSets.lessonId, first.id));
    await db.delete(conceptState).where(eq(conceptState.conceptId, gained));
  });

  it("is incomplete on the Map, its new idea started and its others as they were", async () => {
    const standing = await loadStanding(db, new Date(clock));
    expect(lessonState(first.id, standing)).toBe("incomplete");
    expect(conceptStatus(gained, standing)).toBe("started");
    for (const c of kept) expect(conceptStatus(c, standing)).toBe("practised");
  });

  it("is where Learn goes next, with questions on the new idea alone", async () => {
    const d = await pressLearn(db, tick());
    expect(d).toMatchObject({ action: "resume", kind: "lesson", lessonId: first.id });
    const set = await openSetOf(first.id);
    expect(set.context).toBe("lesson");
    expect(set.conceptIds).toEqual([gained]);
    expect(new Set(set.items.filter((i) => i.slot !== null).map((i) => i.concept))).toEqual(new Set([gained]));
    expect(await lessonPractice(db, first.id, new Date(clock))).toMatchObject({
      kind: "set",
      own: true,
      lessonDone: false,
    });
  });

  it("stays complete from when it was while its new idea is worked on, however often it is settled", async () => {
    const set = await openSetOf(first.id);
    await answerRight(set.items[0]);
    await settleLessons(db, tick());
    await settleLessons(db, tick(), first.id);
    const row = await lessonRow(first.id);
    expect(row).toMatchObject({ status: "completed", completedAt });
    // Pressing Learn again picks up the same set.
    expect(await pressLearn(db, tick())).toMatchObject({
      action: "resume",
      kind: "practice",
      lessonId: first.id,
      setId: set.id,
    });
  });

  it("is complete again once the new idea's questions are right, and Learn moves on", async () => {
    await finishOpenSet(first.id);
    expect(await lessonRow(first.id)).toMatchObject({ status: "completed", completedAt });
    const standing = await loadStanding(db, new Date(clock));
    expect(lessonState(first.id, standing)).toBe("complete");
    expect(conceptStatus(gained, standing)).toBe("practised");
    const view = await lessonPractice(db, first.id, new Date(clock));
    expect(view).toMatchObject({ kind: "set", closed: true, lessonDone: true });
    expect(await pressLearn(db, tick())).toMatchObject({ action: "lesson", lessonId: second.id });
  });

  it("offers the new idea's questions on its page when the learner goes there first", async () => {
    await finishOpenSet(second.id);
    await db
      .update(practiceSets)
      .set({ conceptIds: second.teaches.slice(1) })
      .where(eq(practiceSets.lessonId, second.id));
    await db.delete(conceptState).where(eq(conceptState.conceptId, second.teaches[0]));
    const view = await lessonPractice(db, second.id, new Date(clock));
    expect(view).toMatchObject({ kind: "start", done: false, gained: 1 });
  });
});

describe("a lesson finished without a record of its questions", () => {
  it("is left as it is", async () => {
    const lone = graph.lessons[2];
    await db
      .insert(lessonProgress)
      .values({ lessonId: lone.id, status: "completed", startedAt: tick(), completedAt: tick() });
    const standing = await loadStanding(db, new Date(clock));
    expect(lessonState(lone.id, standing)).not.toBe("incomplete");
    const snapshot = await loadSnapshot(db, new Date(clock));
    expect(decide(graph, snapshot)).not.toMatchObject({ lessonId: lone.id, action: "resume" });
  });
});

// ---------------------------------------------------------------------------
// Capstones

const capstone = CAPSTONES[0];
const newIdea = "test.gained-idea";

function submission(over: Partial<Submission>): Submission {
  return {
    id: String(over.draft ?? 1),
    draft: 1,
    status: "graded",
    answers: {},
    feedback: { passed: true },
    createdAt: new Date(clock),
    submittedAt: new Date(clock),
    gradedAt: new Date(clock),
    ...over,
  };
}

describe("a capstone passed before it gained an idea", () => {
  const widened = { id: capstone.id, closes: [...capstone.closes, newIdea] };

  it("has a record of what it closed before passes recorded it", () => {
    for (const c of CAPSTONES) expect(EARLIER_CLOSES[c.id], c.id).toBeDefined();
  });

  it("stays passed while it closes what it did", () => {
    const now = new Date(clock);
    expect(stateOf([submission({})], now, capstone)).toMatchObject({ status: "passed", passedBefore: null });
    const stamped = submission({ feedback: { passed: true, closes: [...capstone.closes] } });
    expect(stateOf([stamped], now, capstone).status).toBe("passed");
  });

  it("is open again for the idea, a fresh start counted from after the pass", () => {
    const now = new Date(clock);
    const pass = submission({ draft: 2 });
    const state = stateOf([submission({ feedback: { passed: false } }), pass], now, widened);
    expect(state).toMatchObject({
      status: "new",
      current: null,
      lastGraded: null,
      lastDraft: 2,
      submissionsLeft: 3,
      passedBefore: { gained: [newIdea] },
    });
    const writing = stateOf([pass, submission({ draft: 3, status: "draft" })], now, widened);
    expect(writing).toMatchObject({ status: "writing", submittedThisRound: 0, submissionsLeft: 3 });
    const again = stateOf(
      [pass, submission({ draft: 3, feedback: { passed: true, closes: widened.closes } })],
      now,
      widened,
    );
    expect(again).toMatchObject({ status: "passed", passedBefore: null });
  });

  it("marks the ideas it closed then, and holds back only the lessons that build on the new one", () => {
    const now = new Date(clock);
    const rows = [
      {
        id: 1,
        capstoneId: capstone.id,
        draft: 1,
        status: "graded" as const,
        answers: {},
        feedback: { passed: true },
        createdAt: now,
        updatedAt: now,
        submittedAt: now,
        gradedAt: now,
      },
    ];
    const standings = standingsOf(rows, now, [widened]);
    const st = standings.get(capstone.id)!;
    expect(st).toMatchObject({ started: false, passed: false, passedAt: null });
    expect([...st.credited!.keys()].sort()).toEqual([...capstone.closes].sort());

    // A lesson after the capstone that builds on one of the ideas it closed then goes ahead; one on the new idea waits.
    const closed = capstone.closes[0];
    const g: EngineGraph = {
      concepts: new Map(),
      edges: [
        { from: closed, to: "test.after-old", type: "requires" },
        { from: newIdea, to: "test.after-new", type: "requires" },
      ],
      lessons: [],
      typical: new Map(),
      capstones: [{ id: capstone.id, kind: "mini", title: capstone.title, closes: widened.closes, minutes: 60 }],
    };
    const s: LearnerSnapshot = { now, progress: new Map(), lessons: new Map(), openSet: null, capstones: standings };
    expect(waitingFor(g, s, { id: "test.old", title: "Old", teaches: ["test.after-old"] })).toBeNull();
    expect(waitingFor(g, s, { id: "test.new", title: "New", teaches: ["test.after-new"] })?.id).toBe(capstone.id);
  });

  it("starts its fresh draft after the pass", async () => {
    const now = new Date(clock);
    await db.insert(capstoneSubmissions).values({
      capstoneId: capstone.id,
      draft: 1,
      status: "graded",
      feedback: { passed: true, closes: capstone.closes.slice(1) },
      createdAt: now,
      submittedAt: now,
      gradedAt: now,
    });
    const before = await capstoneState(db, capstone.id, now);
    expect(before).toMatchObject({ status: "new", passedBefore: { gained: [capstone.closes[0]] } });
    const draft = await saveDraft(db, capstone.id, {}, new Date(now.getTime() + DAY));
    expect(draft.draft).toBe(2);
    expect((await capstoneState(db, capstone.id, now)).status).toBe("writing");
    // Its first pass still marks what it closed then.
    const standing = await loadStanding(db, now);
    expect(standing.closing.ideas.get(capstone.closes[1])).toEqual(now);
    expect(standing.closing.ideas.get(capstone.closes[0])).toBeNull();
  });
});
