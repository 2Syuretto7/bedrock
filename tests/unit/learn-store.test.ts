/**
 * The Learn loop against a real (in-memory) Postgres and Bedrock's real
 * bank, as Axiom's store tests: Learn chooses the first lesson, its set is
 * served with each question after the part it asks about, answers are
 * marked and move the mastery estimate, only the first answer counts,
 * hints cost credit, a faulty question can be set aside, a shown solution
 * brings a fresh question in its place, getting every question right
 * completes the lesson, and the next lesson opens with exactly five
 * fresh spaced review questions, which count as the recalls that master
 * an idea over time.
 */
import { eq, isNull } from "drizzle-orm";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { BANK } from "@/content/bank";
import { LESSONS } from "@/content/lessons";
import { CAPSTONES } from "@/content/capstones";
import {
  capstoneSubmissions,
  conceptState,
  itemInstances,
  lessonProgress,
  practiceSets,
  problemReports,
} from "@/db/schema";
import type { Answer, AnswerKey } from "@/engine/assess/answers";
import { decide } from "@/engine/learn/engine";
import { isCode, isTimed, isWritten, type BankItem, type WrittenItem } from "@/engine/learn/items";
import { storedGrading, type Grade } from "@/lib/assess/grade";
import { REVIEWS_PER_LESSON } from "@/engine/learn/review";
import { setShape } from "@/engine/learn/select";
import { STARTING_MARGIN, TIMING } from "@/engine/learn/mastery";
import { buildGraph, templatesByConcept } from "@/lib/learn/graph";
import {
  createPracticeSet,
  latestLessonSetId,
  learnerSettings,
  loadProgress,
  loadRecallAnswers,
  loadSnapshot,
  NotAllowed,
  NotFound,
  noteTutorHint,
  openSet,
  peekItem,
  readSet,
  recordDecision,
  recordAppeal,
  reportProblem,
  revealHint,
  revealSolution,
  saveTimeZone,
  NotStarted,
  startItem,
  startLesson,
  submitAnswer,
  submitCodeRun,
  type AppDb,
  type SetItemState,
} from "@/lib/learn/store";
import { inLessonOrder, lessonPractice, type QuestionView } from "@/lib/learn/view";
import { loadStanding } from "@/lib/learn/standing-of";
import { conceptDetail, conceptStatus, isMastered, lessonState, mapModules } from "@/lib/map";
import { lessonTextOf } from "@/lib/tutor/lesson-text";
import { freshDatabase } from "./support/pglite";

const graph = buildGraph();
const byConcept = templatesByConcept(BANK);
const deps = { itemsByConcept: byConcept, typical: graph.typical, random: () => 0.5 };
const marking = { typical: graph.typical };

let db: AppDb;
let close: () => Promise<void>;

beforeAll(async () => {
  ({ db, close } = await freshDatabase());
}, 60_000);
afterAll(async () => close());

function rightAnswer(key: AnswerKey): Answer {
  switch (key.kind) {
    case "number":
      return { kind: "number", text: String(key.value) };
    case "expression":
      return { kind: "expression", latex: key.expected };
    case "choice":
      return { kind: "choice", selected: key.correct };
    case "output":
      return { kind: "output", text: key.expected };
    case "word":
      return { kind: "word", text: key.expected };
  }
}

function wrongAnswer(key: AnswerKey): Answer {
  switch (key.kind) {
    case "number":
      return { kind: "number", text: String(key.value + 1000) };
    case "expression":
      return { kind: "expression", latex: "123456" };
    case "choice":
      return { kind: "choice", selected: (key.correct + 1) % key.options };
    case "output":
      return { kind: "output", text: "not what it prints" };
    case "word":
      return { kind: "word", text: "not the word" };
  }
}

/** A grading of a proof, as the grader would give it: every criterion at one score, and perhaps a failing line. */
function gradeOf(item: WrittenItem, score: 0 | 1 | 2, failsAt: number | null = null): Grade {
  const criteria = item.rubric.map((r) => ({ id: r.criterion, label: r.criterion, score, reason: "Because." }));
  const correct = score === 2 && failsAt === null;
  return {
    criteria,
    failure: failsAt === null ? null : { line: failsAt, kind: "unjustified-step", why: "No reason is given." },
    confidence: "high",
    summary: correct ? "Complete." : "There is a gap.",
    score: score / 2,
    correct,
    model: "test",
    costUsd: 0,
  };
}

/** A proof's grading as the action hands it to the store. */
function marked(item: WrittenItem, grade: Grade) {
  return {
    ...marking,
    marked: {
      correct: grade.correct,
      message: grade.correct ? "Correct." : "Not yet.",
      feedback: storedGrading(item, { shown: grade, gradings: [grade], flagged: false }),
    },
  };
}

/** Presses Start on a timed question, as the learner must before it shows: nothing for a slow one. */
async function begin(item: SetItemState, at?: Date) {
  if (isTimed(item)) await startItem(db, item.instanceId, at);
}

/** Answers a question right: the key for a quick one, a full test run for code, a passing grade for a proof. */
async function solve(item: SetItemState, durationMs = 5_000) {
  const bank = item.item as BankItem;
  await begin(item);
  if (isCode(bank)) return submitCodeRun(db, item.instanceId, { passed: 3, total: 3, code: bank.solution }, marking);
  if (isWritten(bank))
    return submitAnswer(
      db,
      item.instanceId,
      { kind: "written", text: bank.solution },
      durationMs,
      marked(bank, gradeOf(bank, 2)),
    );
  return submitAnswer(db, item.instanceId, rightAnswer(bank.key), durationMs, marking);
}

async function finishSet(setId: string) {
  const set = (await readSet(db, setId))!;
  let finished = false;
  for (const item of set.items) {
    if (item.solved || item.revealed || item.voided) continue;
    finished = (await solve(item)).setFinished;
  }
  return finished;
}

const first = graph.lessons[0].id;
const second = graph.lessons[1].id;

describe("the first lesson", () => {
  let setId: string;

  it("is where Learn starts, and the decision is recorded", async () => {
    const now = new Date("2026-12-01T09:00:00Z");
    const decision = decide(graph, await loadSnapshot(db, now));
    expect(decision).toMatchObject({ action: "lesson", lessonId: first });
    await recordDecision(db, decision, now);
    await startLesson(db, first, now);
    expect((await loadSnapshot(db, now)).lessons.get(first)?.status).toBe("started");
  });

  it("offers to start its questions, with no spaced review before anything is learnt", async () => {
    const view = await lessonPractice(db, first);
    expect(view).toMatchObject({ kind: "start", done: false, reviews: 0 });
  });

  it("serves a set of the lesson's shape, each question after a part of the lesson, and no reviews", async () => {
    const teaches = LESSONS[first].teaches.map((c) => c.id);
    setId = (await createPracticeSet(
      db,
      { context: "lesson", purpose: "lesson", lessonId: first, conceptIds: teaches, reviewsBesides: teaches },
      deps,
    ))!;
    expect(setId).not.toBeNull();
    const set = (await readSet(db, setId))!;
    const shape = setShape("lesson", teaches.length);
    expect(set.items.length).toBeLessThanOrEqual((shape.fluency + shape.reasoning) * teaches.length);
    expect(set.items.length).toBeGreaterThanOrEqual(teaches.length * 2);
    expect(set.items.filter((i) => i.slot === null)).toEqual([]);
    const slots = lessonTextOf(first)!.slots;
    for (const item of set.items) expect(slots).toContain(item.slot);
    // In the page's order: by the part each follows.
    const { own } = inLessonOrder(first, set.items);
    const places = own.map((i) => slots.indexOf(i.slot!));
    expect(places).toEqual([...places].sort((a, b) => a - b));
    expect(String((await openSet(db, first))?.id)).toBe(set.id);
  });

  it("shows the browser each question without its key or explanation until it is the learner's", async () => {
    const view = await lessonPractice(db, first);
    if (view.kind !== "set") throw new Error("expected a set");
    const questions = [...view.reviews, ...Object.values(view.bySlot).flat(), ...view.leftover];
    expect(questions.length).toBe(view.total);
    for (const q of questions) {
      expect(q.solution).toBeNull();
      expect(JSON.stringify(q)).not.toMatch(/"key"|"explanation"|"solution":\{/);
    }
    expect(view.next?.label).toBe("Question 1 of " + view.total);
  });

  it("counts only the first answer, and moves ability by it", async () => {
    const set = (await readSet(db, setId))!;
    const quick = set.items.find((i) => !isCode(i.item as BankItem))!;
    const key = (quick.item as Exclude<BankItem, { solution: string }>).key;
    const p = (await loadProgress(db)).get(quick.concept);
    const theta = quick.mode === "fluency" ? "fluencyTheta" : "reasoningTheta";
    const attempts = quick.mode === "fluency" ? "fluencyAttempts" : "reasoningAttempts";
    // Before any attempt, ability starts at three in four typical questions right.
    const before = p && p[attempts] > 0 ? p[theta] : graph.typical.get(quick.concept)![quick.mode] + STARTING_MARGIN;
    await begin(quick);
    const wrong = await submitAnswer(db, quick.instanceId, wrongAnswer(key), 4_000, marking);
    expect(wrong).toMatchObject({ first: true, attempt: 1, counts: true, solved: false });
    const after = (await loadProgress(db)).get(quick.concept)!;
    expect(after[theta]).toBeLessThan(before);
    const right = await submitAnswer(db, quick.instanceId, rightAnswer(key), 4_000, marking);
    expect(right).toMatchObject({ first: false, attempt: 2, counts: false, solved: true });
    expect((await loadProgress(db)).get(quick.concept)![theta]).toBe(after[theta]);
    await expect(submitAnswer(db, quick.instanceId, rightAnswer(key), 4_000, marking)).rejects.toBeInstanceOf(
      NotAllowed,
    );
  });

  it("covers a timed question until Start, and times its first answer on the server from that press", async () => {
    const set = (await readSet(db, setId))!;
    const timed = set.items.filter((i) => isTimed(i) && i.attempts === 0 && !i.solved);
    expect(timed.length).toBeGreaterThanOrEqual(2);
    const [inTime, overTime] = timed;
    const seconds = inTime.seconds ?? 45;
    const shown = async (id: string): Promise<QuestionView> => {
      const v = await lessonPractice(db, first);
      if (v.kind !== "set") throw new Error("expected a set");
      return [...v.reviews, ...Object.values(v.bySlot).flat(), ...v.leftover].find((q) => q.instanceId === id)!;
    };

    // Covered: neither its prompt nor its question reaches the browser, and nothing but Start uncovers it.
    const covered = await shown(inTime.instanceId);
    expect(covered).toMatchObject({
      covered: true,
      promptHtml: "",
      question: null,
      hints: [],
      clock: { seconds, elapsedMs: null, answeredMs: null, answeredRight: null },
    });
    expect(JSON.stringify(covered)).not.toContain((inTime.item as BankItem).prompt.slice(0, 20));
    expect((await peekItem(db, inTime.instanceId)).covered).toBe(true);
    await expect(revealHint(db, inTime.instanceId)).rejects.toBeInstanceOf(NotStarted);
    await expect(revealSolution(db, inTime.instanceId, marking)).rejects.toBeInstanceOf(NotStarted);
    await expect(reportProblem(db, inTime.instanceId, null)).rejects.toBeInstanceOf(NotStarted);
    const key = (i: SetItemState) => (i.item as Exclude<BankItem, { solution: string }>).key;
    await expect(submitAnswer(db, inTime.instanceId, rightAnswer(key(inTime)), 1_000, marking)).rejects.toBeInstanceOf(
      NotStarted,
    );

    // Start: once. Pressing it again, as after a reload, keeps the first press.
    const t0 = new Date("2026-12-01T10:00:00Z");
    expect((await startItem(db, inTime.instanceId, t0)).startedAt).toEqual(t0);
    expect((await startItem(db, inTime.instanceId, new Date(t0.getTime() + 60_000))).startedAt).toEqual(t0);
    const started = await shown(inTime.instanceId);
    expect(started.covered).toBe(false);
    expect(started.promptHtml).not.toBe("");
    expect(started.question).not.toBeNull();
    expect(started.clock?.elapsedMs).toBeGreaterThan(0);

    // Timed on the server: the browser's own figure is not taken.
    const quick = await submitAnswer(
      db,
      inTime.instanceId,
      rightAnswer(key(inTime)),
      999_999,
      marking,
      new Date(t0.getTime() + 9_000),
    );
    expect(quick).toMatchObject({ solved: true, durationMs: 9_000 });
    expect(quick.result.score).toBe(1);
    expect((await shown(inTime.instanceId)).clock).toMatchObject({ answeredMs: 9_000, answeredRight: true });

    // Over time, beyond the grace for the network: right, so solved, but it counts half.
    const t1 = new Date("2026-12-01T10:05:00Z");
    await startItem(db, overTime.instanceId, t1);
    const late = (overTime.seconds ?? 45) * 1000 + TIMING.graceMs + 1_000;
    const slow = await submitAnswer(
      db,
      overTime.instanceId,
      rightAnswer(key(overTime)),
      1_000,
      marking,
      new Date(t1.getTime() + late),
    );
    expect(slow).toMatchObject({ solved: true, durationMs: late });
    expect(slow.result.score).toBe(0.5);
    expect((await shown(overTime.instanceId)).rightFirstTime).toBe(false);

    // A proof or a program, System 2, has no clock and no cover.
    const untimed = set.items.find((i) => !isTimed(i));
    if (untimed) {
      await expect(startItem(db, untimed.instanceId)).rejects.toBeInstanceOf(NotAllowed);
      expect(await shown(untimed.instanceId)).toMatchObject({ covered: false, clock: null });
    }
  });

  it("charges a hint, from the button or the tutor, against the credit", async () => {
    const set = (await readSet(db, setId))!;
    const open = set.items.filter(
      (i) => !i.solved && !isCode(i.item as BankItem) && (i.item as BankItem).hints.length > 0,
    );
    const [hinted, tutored] = open;
    await begin(hinted);
    expect(await revealHint(db, hinted.instanceId)).toHaveLength(1);
    const r = await submitAnswer(
      db,
      hinted.instanceId,
      rightAnswer((hinted.item as Exclude<BankItem, { solution: string }>).key),
      4_000,
      marking,
    );
    expect(r.result.score).toBeCloseTo(0.85);
    if (tutored) {
      await begin(tutored);
      await noteTutorHint(db, tutored.instanceId, 2);
      expect((await peekItem(db, tutored.instanceId)).tutorHintLevel).toBe(2);
      const t = await submitAnswer(
        db,
        tutored.instanceId,
        rightAnswer((tutored.item as Exclude<BankItem, { solution: string }>).key),
        4_000,
        marking,
      );
      expect(t.result.score).toBeCloseTo(0.7);
    }
  });

  it("gives the worked solution only after an answer, and sets aside a reported question", async () => {
    const set = (await readSet(db, setId))!;
    const open = set.items.filter((i) => !i.solved && !i.revealed);
    const [toReveal, toReport] = open;
    await begin(toReveal);
    await begin(toReport);
    await expect(revealSolution(db, toReveal.instanceId, marking)).rejects.toBeInstanceOf(NotAllowed);
    const bank = toReveal.item as BankItem;
    if (isCode(bank)) await submitCodeRun(db, toReveal.instanceId, { passed: 0, total: 3, code: "pass" }, marking);
    else if (isWritten(bank))
      await submitAnswer(
        db,
        toReveal.instanceId,
        { kind: "written", text: "No." },
        4_000,
        marked(bank, gradeOf(bank, 0, 1)),
      );
    else await submitAnswer(db, toReveal.instanceId, wrongAnswer(bank.key), 4_000, marking);
    const shown = await revealSolution(db, toReveal.instanceId, {
      ...marking,
      itemsByConcept: byConcept,
      random: () => 0.5,
    });
    expect(shown.item).toEqual(bank);
    // A fresh question from the same template takes its place, after the same part of the lesson.
    const fresh = (await readSet(db, setId))!.items.find((i) => i.instanceId === shown.fresh)!;
    expect(fresh).toMatchObject({
      templateId: toReveal.templateId,
      slot: toReveal.slot,
      replaces: toReveal.instanceId,
      solved: false,
    });
    expect((await peekItem(db, fresh.instanceId)).label).toMatch(/^Question \d+ again$/);
    // Its first answer puts the lesson right, and counts towards nothing: the learner has just seen how it goes.
    if (!isCode(bank)) {
      const progress = (await loadProgress(db)).get(fresh.concept);
      expect(await solve(fresh)).toMatchObject({ first: true, attempt: 1, counts: false, solved: true });
      expect((await loadProgress(db)).get(fresh.concept)).toEqual(progress);
    }

    await reportProblem(db, toReport.instanceId, "The options look wrong.");
    const [report] = await db.select().from(problemReports);
    expect(report.note).toBe("The options look wrong.");
    const after = (await readSet(db, setId))!;
    expect(after.items.find((i) => i.instanceId === toReport.instanceId)?.voided).toBe(true);
    await expect(peekItem(db, "999999")).rejects.toBeInstanceOf(NotFound);
  });

  it("counts a code question once, when every test passes", async () => {
    const set = (await readSet(db, setId))!;
    const code = set.items.find((i) => !i.solved && !i.revealed && !i.voided && isCode(i.item as BankItem));
    if (!code) return;
    const partial = await submitCodeRun(db, code.instanceId, { passed: 1, total: 3, code: "x = 1" }, marking);
    expect(partial.solved).toBe(false);
    const whole = await solve(code);
    expect(whole.solved).toBe(true);
  });

  it("completes the lesson once every question is right, and the summary says how it went", async () => {
    expect(await finishSet(setId)).toBe(true);
    const [row] = await db.select().from(lessonProgress).where(eq(lessonProgress.lessonId, first));
    expect(row.status).toBe("completed");
    const view = await lessonPractice(db, first);
    if (view.kind !== "set") throw new Error("expected a set");
    expect(view.closed).toBe(true);
    expect(view.summary).toMatchObject({ complete: true });
    // Every question first served but the one set aside; the fresh one stands in for the one shown.
    const set = (await readSet(db, setId))!;
    expect(view.summary!.counted).toBe(set.items.filter((i) => i.replaces === null).length - 1);
    expect(view.total).toBe(view.summary!.counted);
    expect(view.right).toBe(view.total);
    expect(view.next).toBeNull();
  });
});

describe("the next lesson", () => {
  it("opens with exactly five fresh spaced review questions, generated and quick", async () => {
    // Everything in the first lesson mastered, as if a few sets had gone well.
    const now = new Date("2026-12-03T09:00:00Z");
    const teaches = LESSONS[first].teaches.map((c) => c.id);
    for (const id of teaches) {
      await db
        .update(conceptState)
        .set({
          masteredAt: new Date("2026-12-01T10:00:00Z"),
          stability: 1,
          difficulty: 5,
          lastReviewedAt: new Date("2026-12-01T10:00:00Z"),
        })
        .where(eq(conceptState.conceptId, id));
    }
    const mine = LESSONS[second].teaches.map((c) => c.id);
    await startLesson(db, second, now);
    const setId = (await createPracticeSet(
      db,
      { context: "lesson", purpose: "lesson", lessonId: second, conceptIds: mine, reviewsBesides: mine },
      deps,
      now,
    ))!;
    const set = (await readSet(db, setId))!;
    const reviews = set.items.filter((i) => i.slot === null);
    expect(reviews).toHaveLength(REVIEWS_PER_LESSON);
    for (const r of reviews) {
      expect(r.mode).toBe("fluency");
      expect(teaches).toContain(r.concept);
      expect(BANK.find((t) => t.id === r.templateId)?.fixed).toBe(false);
    }
    const view = await lessonPractice(db, second, now);
    if (view.kind !== "set") throw new Error("expected a set");
    expect(view.reviews.map((r) => r.label)).toEqual([1, 2, 3, 4, 5].map((n) => `Review ${n} of 5`));
    expect(view.next?.label).toBe("Review 1 of 5");
    // The first lesson is complete, and not mastered: its ideas are past Practice, their recalls to come.
    expect(await lessonPractice(db, first, now)).toMatchObject({ state: "complete" });
    expect(view.state).toBe("incomplete");
  });

  it("counts a review question right first time and in time as a spaced recall, and a wrong one as a miss", async () => {
    const setId = (await latestLessonSetId(db, second))!;
    const reviews = (await readSet(db, setId))!.items.filter((i) => i.slot === null);
    // Two ideas: one recalled right, one missed. Three days after Practice, so both count.
    const ideas = [...new Set(reviews.map((r) => r.concept))];
    expect(ideas.length).toBeGreaterThanOrEqual(2);
    const [hitIdea, missIdea] = ideas;
    const hit = reviews.find((r) => r.concept === hitIdea)!;
    const miss = reviews.find((r) => r.concept === missIdea)!;
    const at = new Date("2026-12-04T11:00:00Z");
    for (const [r, right] of [
      [hit, true],
      [miss, false],
    ] as const) {
      await startItem(db, r.instanceId, at);
      const key = (r.item as { key: AnswerKey }).key;
      await submitAnswer(
        db,
        r.instanceId,
        right ? rightAnswer(key) : wrongAnswer(key),
        null,
        marking,
        new Date(at.getTime() + 2_000),
      );
    }
    const answers = await loadRecallAnswers(db);
    // Both ideas' memory had fallen below 90 per cent (a stability of one day, three days on): their reviews were due.
    expect(answers.get(hitIdea)).toEqual([{ at: new Date(at.getTime() + 2_000), right: true, due: true }]);
    expect(answers.get(missIdea)).toEqual([{ at: new Date(at.getTime() + 2_000), right: false, due: true }]);
    // The lesson's own questions are never recalls.
    for (const id of LESSONS[second].teaches.map((c) => c.id)) expect(answers.has(id)).toBe(false);

    const standing = await loadStanding(db, new Date(at.getTime() + 60_000));
    expect(standing.recalls.get(hitIdea)).toMatchObject({ passed: 1 });
    expect(standing.recalls.get(missIdea)).toMatchObject({ passed: 0 });
    // One recall of two: still practised, not mastered.
    expect(isMastered(hitIdea, standing)).toBe(false);
  });

  it("reads answers given before whether a review was due was kept, with no change to the data", async () => {
    // A recall answered before review_due existed has it null: read as not due, and replayed as before.
    const kept = await db
      .select({ id: itemInstances.id, reviewDue: itemInstances.reviewDue })
      .from(itemInstances)
      .where(isNull(itemInstances.slot));
    const before = await loadRecallAnswers(db);
    const standing = await loadStanding(db, new Date("2026-12-04T11:01:00Z"));
    await db.update(itemInstances).set({ reviewDue: null }).where(isNull(itemInstances.slot));
    const after = await loadRecallAnswers(db);
    for (const [idea, answers] of before) {
      expect(after.get(idea)).toEqual(answers.map((a) => ({ ...a, due: false })));
    }
    // Before Recall is passed, whether a review was due changes nothing: every idea stands where it stood.
    const again = await loadStanding(db, new Date("2026-12-04T11:01:00Z"));
    expect(again.recalls).toEqual(standing.recalls);
    for (const row of kept) {
      await db.update(itemInstances).set({ reviewDue: row.reviewDue }).where(eq(itemInstances.id, row.id));
    }
  });

  it("counts a review question right only after its clock ran out as a miss, never a recall", async () => {
    const setId = (await latestLessonSetId(db, second))!;
    const reviews = (await readSet(db, setId))!.items.filter((i) => i.slot === null && i.attempts === 0);
    const late = reviews[0];
    const at = new Date("2026-12-04T12:00:00Z");
    await startItem(db, late.instanceId, at);
    const key = (late.item as { key: AnswerKey }).key;
    const r = await submitAnswer(
      db,
      late.instanceId,
      rightAnswer(key),
      null,
      marking,
      new Date(at.getTime() + 10 * 60_000),
    );
    expect(r.solved).toBe(true);
    const answers = (await loadRecallAnswers(db)).get(late.concept)!;
    expect(answers.at(-1)).toEqual({ at: new Date(at.getTime() + 10 * 60_000), right: false, due: true });
  });

  it("times every answer to a timed question from Start, and counts only the first", async () => {
    const setId = (await latestLessonSetId(db, second))!;
    const retried = (await readSet(db, setId))!.items.find(
      (i) => i.slot !== null && i.attempts === 0 && isTimed(i) && !isCode(i.item as BankItem),
    )!;
    const key = (retried.item as { key: AnswerKey }).key;
    const at = new Date("2026-12-04T13:00:00Z");
    await startItem(db, retried.instanceId, at);
    const progress = (await loadProgress(db)).get(retried.concept);
    const attemptsOf = (p: typeof progress) => (p ? p.fluencyAttempts + p.reasoningAttempts : 0);

    // Wrong at 11 s, wrong again at 20 s, then right at 31 s: each timed from Start, and only the first counts.
    const wrong = await submitAnswer(
      db,
      retried.instanceId,
      wrongAnswer(key),
      999,
      marking,
      new Date(at.getTime() + 11_000),
    );
    expect(wrong).toMatchObject({
      solved: false,
      revealed: false,
      durationMs: 11_000,
      fromStart: true,
      attempt: 1,
      counts: true,
    });
    const moved = (await loadProgress(db)).get(retried.concept)!;
    expect(attemptsOf(moved)).toBe(attemptsOf(progress) + 1);
    const again = await submitAnswer(
      db,
      retried.instanceId,
      wrongAnswer(key),
      999,
      marking,
      new Date(at.getTime() + 20_000),
    );
    expect(again).toMatchObject({ solved: false, durationMs: 20_000, attempt: 2, counts: false });
    const right = await submitAnswer(
      db,
      retried.instanceId,
      rightAnswer(key),
      999,
      marking,
      new Date(at.getTime() + 31_000),
    );
    expect(right).toMatchObject({ solved: true, durationMs: 31_000, fromStart: true, attempt: 3, counts: false });
    expect((await loadProgress(db)).get(retried.concept)).toEqual(moved);

    // The page keeps the first answer's time, and that it was not right; the question is solved, not right first time.
    const view = await lessonPractice(db, second, new Date(at.getTime() + 60_000));
    if (view.kind !== "set") throw new Error("expected a set");
    const shown = [...view.reviews, ...Object.values(view.bySlot).flat(), ...view.leftover].find(
      (q) => q.instanceId === retried.instanceId,
    )!;
    expect(shown).toMatchObject({ solved: true, rightFirstTime: false, attempts: 3 });
    expect(shown.clock).toMatchObject({ answeredMs: 11_000, answeredRight: false });
  });

  it("needs a recall question answered, not right: a wrong one shows its worked solution at once and is done", async () => {
    const setId = (await latestLessonSetId(db, second))!;
    const missed = (await readSet(db, setId))!.items.find((i) => i.slot === null && i.attempts === 0)!;
    const key = (missed.item as { key: AnswerKey }).key;
    const at = new Date("2026-12-04T14:00:00Z");
    await startItem(db, missed.instanceId, at);
    const r = await submitAnswer(
      db,
      missed.instanceId,
      wrongAnswer(key),
      null,
      marking,
      new Date(at.getTime() + 5_000),
    );
    expect(r).toMatchObject({ solved: false, revealed: true, counts: true });
    // Done: no second try, and its worked solution on show.
    await expect(
      submitAnswer(db, missed.instanceId, rightAnswer(key), null, marking, new Date(at.getTime() + 9_000)),
    ).rejects.toBeInstanceOf(NotAllowed);
    const view = await lessonPractice(db, second, new Date(at.getTime() + 60_000));
    if (view.kind !== "set") throw new Error("expected a set");
    const shown = view.reviews.find((q) => q.instanceId === missed.instanceId)!;
    expect(shown).toMatchObject({ solved: false, revealed: true, rightFirstTime: false });
    expect(shown.solution).not.toBeNull();
    // A miss, as first answered.
    expect((await loadRecallAnswers(db)).get(missed.concept)).toContainEqual({
      at: new Date(at.getTime() + 5_000),
      right: false,
      due: true,
    });
  });

  it("never serves the same generated question twice", async () => {
    const rows = await db
      .select({ fingerprint: itemInstances.fingerprint, seed: itemInstances.seed })
      .from(itemInstances);
    const generated = rows.filter((r) => r.seed !== null).map((r) => r.fingerprint);
    expect(new Set(generated).size).toBe(generated.length);
  });

  it("keeps one open set a lesson: Practise again closes the one before", async () => {
    const mine = LESSONS[second].teaches.map((c) => c.id);
    const before = await latestLessonSetId(db, second);
    const later = new Date("2026-12-04T09:00:00Z");
    const again = await createPracticeSet(
      db,
      { context: "review", purpose: "deepen", lessonId: second, conceptIds: mine, reviewsBesides: mine },
      deps,
      later,
    );
    expect(again).not.toBe(before);
    const [old] = await db
      .select()
      .from(practiceSets)
      .where(eq(practiceSets.id, Number(before)));
    expect(old.completedAt).not.toBeNull();
    expect(await latestLessonSetId(db, second)).toBe(again);
  });
});

describe("a proof", () => {
  const later = new Date("2026-12-05T09:00:00Z");
  const withProofs = graph.lessons.find((l) =>
    BANK.some((t) => t.proof && LESSONS[l.id].teaches.some((c) => c.id === t.concept)),
  )!;
  const teaches = LESSONS[withProofs.id].teaches.map((c) => c.id);
  let setOf: string;

  /** Practise again on a lesson with proofs: every set with slow questions carries one. */
  async function freshProof() {
    setOf = (await createPracticeSet(
      db,
      { context: "review", purpose: "deepen", lessonId: withProofs.id, conceptIds: teaches, reviewsBesides: teaches },
      deps,
      later,
    ))!;
    const proofs = (await readSet(db, setOf))!.items.filter((i) => isWritten(i.item as BankItem));
    expect(proofs).toHaveLength(1);
    return proofs[0];
  }

  const proof = (i: SetItemState) => i.item as WrittenItem;
  /** Reasoning ability on the idea, or where it starts before any attempt. */
  const ability = async (concept: string) =>
    (await loadProgress(db)).get(concept)?.reasoningTheta ?? graph.typical.get(concept)!.reasoning + STARTING_MARGIN;
  let p: SetItemState;

  it("is served once in a set, and answered only through its grader", async () => {
    p = await freshProof();
    await expect(
      submitAnswer(db, p.instanceId, { kind: "written", text: "Because." }, 60_000, marking),
    ).rejects.toBeInstanceOf(NotAllowed);
    // A quick question is not graded.
    const quick = (await readSet(db, setOf))!.items.find(
      (i) => !isWritten(i.item as BankItem) && !isCode(i.item as BankItem),
    )!;
    await expect(
      submitAnswer(
        db,
        quick.instanceId,
        rightAnswer((quick.item as Exclude<BankItem, { solution: string }>).key),
        4_000,
        marked(proof(p), gradeOf(proof(p), 2)),
      ),
    ).rejects.toBeInstanceOf(NotAllowed);
  });

  it("keeps the grading, and a gap in a first proof lowers ability", async () => {
    const before = await ability(p.concept);
    const r = await submitAnswer(
      db,
      p.instanceId,
      { kind: "written", text: "A step.\nAnother." },
      60_000,
      marked(proof(p), gradeOf(proof(p), 1, 2)),
      later,
    );
    expect(r).toMatchObject({ first: true, solved: false });
    expect(r.result.score).toBeCloseTo(0.5);
    expect((await loadProgress(db)).get(p.concept)!.reasoningTheta).toBeLessThan(before);
    const peek = await peekItem(db, p.instanceId);
    expect(peek).toMatchObject({ open: true, appealed: false });
    expect(peek.attempts).toHaveLength(1);
    expect(peek.attempts[0].grading).toMatchObject({ correct: false, rawScore: 0.5, shown: { failure: { line: 2 } } });
  });

  it("raises the mark on a fresh grading that finds the proof right, and corrects the first answer", async () => {
    const { attempts } = await peekItem(db, p.instanceId);
    const before = await ability(p.concept);
    const outcome = await recordAppeal(
      db,
      p.instanceId,
      attempts[0].id,
      { note: "Line 2 names its law.", grade: gradeOf(proof(p), 2) },
      marking,
      later,
    );
    expect(outcome).toMatchObject({
      raised: true,
      solved: true,
      shown: { correct: true, appeal: { outcome: "raised", note: "Line 2 names its law." } },
    });
    expect(outcome.credited).toBeGreaterThan(0.5);
    expect((await loadProgress(db)).get(p.concept)!.reasoningTheta).toBeGreaterThan(before);
    expect(await peekItem(db, p.instanceId)).toMatchObject({ solved: true, appealed: true });
    // Once is all: the question is solved now, and a second appeal is refused.
    await expect(
      recordAppeal(db, p.instanceId, attempts[0].id, { note: "", grade: gradeOf(proof(p), 2) }, marking),
    ).rejects.toBeInstanceOf(NotAllowed);
  });

  it("keeps the mark when the fresh grading agrees, and allows no second", async () => {
    const q = await freshProof();
    await submitAnswer(
      db,
      q.instanceId,
      { kind: "written", text: "No." },
      60_000,
      marked(proof(q), gradeOf(proof(q), 0, 1)),
      later,
    );
    const { attempts } = await peekItem(db, q.instanceId);
    const outcome = await recordAppeal(
      db,
      q.instanceId,
      attempts[0].id,
      { note: "", grade: gradeOf(proof(q), 0, 1) },
      marking,
      later,
    );
    expect(outcome).toMatchObject({ raised: false, solved: false, shown: { appeal: { outcome: "upheld" } } });
    expect(await peekItem(db, q.instanceId)).toMatchObject({ solved: false, appealed: true });
    await expect(
      recordAppeal(db, q.instanceId, attempts[0].id, { note: "", grade: gradeOf(proof(q), 2) }, marking),
    ).rejects.toBeInstanceOf(NotAllowed);
    await expect(
      recordAppeal(db, q.instanceId, "999999", { note: "", grade: gradeOf(proof(q), 2) }, marking),
    ).rejects.toBeInstanceOf(NotFound);
  });

  it("shows its solution unanswered only when it cannot be graded", async () => {
    const q = await freshProof();
    const quick = (await readSet(db, setOf))!.items.find(
      (i) => !isWritten(i.item as BankItem) && !isCode(i.item as BankItem),
    )!;
    await begin(quick);
    await expect(revealSolution(db, quick.instanceId, { ...marking, allowUnanswered: true })).rejects.toBeInstanceOf(
      NotAllowed,
    );
    await expect(revealSolution(db, q.instanceId, marking)).rejects.toBeInstanceOf(NotAllowed);
    const shown = await revealSolution(db, q.instanceId, {
      ...marking,
      itemsByConcept: byConcept,
      allowUnanswered: true,
    });
    expect(shown.item).toEqual(q.item);
    // Extra practice on a lesson brings no fresh question in place of a shown solution.
    expect(shown.fresh).toBeNull();
  });
});

describe("mastery, by Axiom's rule", () => {
  it("masters an idea once Theory, Practice, two spaced recalls and its module's mini-capstone have passed, whichever order", async () => {
    const fresh = await freshDatabase();
    const store = fresh.db;
    try {
      // The first lesson completed and its ideas past Practice on 1 December, well remembered.
      const learnt = new Date("2026-12-01T10:00:00Z");
      const ideas = LESSONS[first].teaches.map((c) => c.id);
      const mine = LESSONS[second].teaches.map((c) => c.id);
      await store
        .insert(lessonProgress)
        .values({ lessonId: first, status: "completed", startedAt: learnt, completedAt: learnt });
      await store.insert(conceptState).values(
        ideas.map((conceptId) => ({
          conceptId,
          masteredAt: learnt,
          stability: 60,
          difficulty: 5,
          lastReviewedAt: learnt,
        })),
      );
      const mini = CAPSTONES.find((c) => c.kind === "mini" && ideas.every((id) => c.closes.includes(id)))!;
      expect(mini).toBeDefined();

      /** A set on the second lesson at `at`, its five review questions on the first lesson's ideas all answered right. */
      const recallAll = async (at: Date) => {
        const setId = (await createPracticeSet(
          store,
          { context: "lesson", purpose: "lesson", lessonId: second, conceptIds: mine, reviewsBesides: mine },
          deps,
          at,
        ))!;
        const reviews = (await readSet(store, setId))!.items.filter((i) => i.slot === null);
        expect(new Set(reviews.map((r) => r.concept))).toEqual(new Set(ideas));
        for (const r of reviews) {
          await startItem(store, r.instanceId, at);
          await submitAnswer(
            store,
            r.instanceId,
            rightAnswer((r.item as { key: AnswerKey }).key),
            null,
            marking,
            new Date(at.getTime() + 2_000),
          );
        }
      };

      await startLesson(store, second, new Date("2026-12-04T11:00:00Z"));
      await recallAll(new Date("2026-12-04T11:00:00Z"));
      const secondRecall = new Date("2026-12-11T11:00:00Z");
      await recallAll(secondRecall);
      const read = new Date("2026-12-11T12:00:00Z");

      // Past Theory, Practice and Recall: practised, not mastered, and the lesson complete.
      let standing = await loadStanding(store, read);
      expect(standing.completedAt.get(first)).toEqual(learnt);
      for (const id of ideas) {
        expect(standing.recalls.get(id)).toMatchObject({ passed: 2 });
        expect(standing.closing.ideas.get(id)).toBeNull();
        expect(isMastered(id, standing)).toBe(false);
        expect(conceptStatus(id, standing)).toBe("practised");
      }
      expect(lessonState(first, standing)).toBe("complete");
      expect(
        mapModules(standing)
          .flatMap((m) => m.concepts)
          .filter((c) => c.mastered),
      ).toEqual([]);

      // The mini-capstone passed on 5 December, before Recall: its pass marks every idea it closes.
      const passed = new Date("2026-12-05T09:00:00Z");
      await store
        .insert(capstoneSubmissions)
        .values({ capstoneId: mini.id, draft: 1, status: "graded", feedback: { passed: true }, gradedAt: passed });
      standing = await loadStanding(store, read);
      for (const id of mini.closes) expect(standing.closing.ideas.get(id)).toEqual(passed);
      for (const id of ideas) {
        expect(isMastered(id, standing)).toBe(true);
        expect(conceptStatus(id, standing)).toBe("mastered");
        // Mastered the day Recall passed, the last of its first four stages.
        expect(conceptDetail(id, standing)!.masteredAt).toEqual(new Date(secondRecall.getTime() + 2_000));
      }
      expect(lessonState(first, standing)).toBe("mastered");
      // Its module is not: the other lessons in it are still to come.
      expect(mapModules(standing).find((m) => m.module.lessons.includes(first))).toMatchObject({ mastered: false });
      expect(
        mapModules(standing)
          .flatMap((m) => m.concepts)
          .filter((c) => c.mastered),
      ).toHaveLength(ideas.length);
    } finally {
      await fresh.close();
    }
  }, 60_000);
});

describe("the learner's settings", () => {
  it("keeps a real time zone and ignores anything else", async () => {
    await saveTimeZone(db, "Asia/Kolkata");
    await saveTimeZone(db, "Not/AZone");
    await saveTimeZone(db, 42);
    expect((await learnerSettings(db)).timeZone).toBe("Asia/Kolkata");
  });
});
