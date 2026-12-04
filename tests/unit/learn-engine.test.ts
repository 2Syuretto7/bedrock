/**
 * The mastery model and the Learn engine, ending with the gate the plan sets
 * for this pull request: simulated learners, 10,000 random runs, never receive
 * a lesson with an unmastered (or forgotten) prerequisite.
 */
import fc from "fast-check";
import { describe, expect, it } from "vitest";
import {
  CAPSTONE_AFTER_DAYS,
  decide,
  gateHolds,
  prerequisitesOf,
  waitingFor,
  type EngineGraph,
  type EngineLesson,
  type LearnerSnapshot,
} from "@/engine/learn/engine";
import {
  DUE_SLOTS,
  REVIEWS_PER_LESSON,
  WEAK_SLOTS,
  chanceToday,
  chooseReviewItems,
  hasEarlierIdeas,
  recallLanes,
  recallRound,
  recallWanted,
  reviewMode,
} from "@/engine/learn/review";
import { recallState, type RecallAnswer } from "@/engine/learn/ladder";
import {
  MASTERY,
  applyAttempt,
  applyReview,
  creditedScore,
  isOverTime,
  TIMING,
  firstMemory,
  freshProgress,
  meetsMastery,
  memoryNow,
  predictSuccess,
  retrievability,
  reviewMemory,
  stepSize,
  updateTheta,
  withdrawAttempt,
  type ConceptProgress,
  type Mode,
} from "@/engine/learn/mastery";

const DAY = 86_400_000;
const T0 = new Date("2026-12-01T08:00:00Z");
const TZ = "Asia/Kolkata";

/** The round of recall questions' ideas for a lesson, from both queues (engine/learn/review.ts). */
const reviewOrder = (
  progress: Map<string, ConceptProgress>,
  lessonConcepts: string[],
  now: Date,
  typical: Map<string, { fluency: number; reasoning: number }> = new Map(),
  recall: Map<string, RecallAnswer[]> = new Map(),
) => recallRound(recallLanes({ progress, recall, timeZone: TZ, lessonConcepts, typical, now }));

describe("the mastery model", () => {
  it("moves ability towards the evidence, by less as evidence builds", () => {
    expect(stepSize(0)).toBeCloseTo(1);
    expect(stepSize(200)).toBeCloseTo(0.1);
    expect(updateTheta(0, 0, 1, 0)).toBeCloseTo(0.5);
    expect(updateTheta(0, 0, 0, 0)).toBeCloseTo(-0.5);
    expect(updateTheta(0, 0, 0.5, 0)).toBeCloseTo(0);
    fc.assert(
      fc.property(
        fc.double({ min: -4, max: 4, noNaN: true }),
        fc.double({ min: -3, max: 3, noNaN: true }),
        fc.nat(50),
        (theta, b, n) => {
          expect(updateTheta(theta, b, 1, n)).toBeGreaterThanOrEqual(theta);
          expect(updateTheta(theta, b, 0, n)).toBeLessThanOrEqual(theta);
        },
      ),
    );
  });

  it("takes 15 per cent per hint level, and counts a quick answer over its time half", () => {
    expect(creditedScore({ score: 1, hintLevel: 0 })).toBe(1);
    expect(creditedScore({ score: 1, hintLevel: 2 })).toBeCloseTo(0.7);
    const quick = (durationMs: number) => creditedScore({ score: 1, hintLevel: 0, durationMs, targetSeconds: 10 });
    expect(quick(5_000)).toBe(1);
    // Two seconds' grace for the network between Start and the answer arriving.
    expect(TIMING.graceMs).toBe(2_000);
    expect(quick(12_000)).toBe(1);
    expect(quick(12_001)).toBe(0.5);
    expect(quick(600_000)).toBe(0.5);
    expect(isOverTime(12_000, 10)).toBe(false);
    expect(isOverTime(12_001, 10)).toBe(true);
    // A hint and overtime both count.
    expect(creditedScore({ score: 1, hintLevel: 1, durationMs: 20_000, targetSeconds: 10 })).toBeCloseTo(0.425);
    // A proof or a program, System 2, has no clock, so no target: however long it takes, it counts in full.
    expect(creditedScore({ score: 1, hintLevel: 0, durationMs: 600_000, targetSeconds: null })).toBe(1);
    expect(creditedScore({ score: 1, hintLevel: 0, durationMs: 600_000 })).toBe(1);
  });

  it("takes an attempt back exactly when it was the latest, and closely otherwise", () => {
    const typical = { fluency: 0, reasoning: 0 };
    fc.assert(
      fc.property(
        fc.double({ min: -3, max: 3, noNaN: true }),
        fc.double({ min: -3, max: 3, noNaN: true }),
        fc.constantFrom(0, 0.5, 0.85, 1),
        fc.integer({ min: 1, max: 40 }),
        (theta, b, score, attempts) => {
          const p: ConceptProgress = {
            ...freshProgress(),
            reasoningTheta: theta,
            reasoningAttempts: attempts,
          };
          const after = applyAttempt(p, { mode: "reasoning", difficulty: b, score, hintLevel: 0 }, typical, T0);
          const back = withdrawAttempt(after, { mode: "reasoning", difficulty: b, score });
          expect(back.reasoningTheta).toBeCloseTo(theta, 9);
          expect(back.reasoningAttempts).toBe(attempts);
          expect(back.fluencyTheta).toBe(p.fluencyTheta);
        },
      ),
    );
    // With a later attempt in between, the wrong answer's pull is still mostly undone.
    const start: ConceptProgress = { ...freshProgress(), fluencyTheta: 1, fluencyAttempts: 4 };
    const wrong = applyAttempt(start, { mode: "fluency", difficulty: 0, score: 0, hintLevel: 0 }, typical, T0);
    const later = applyAttempt(wrong, { mode: "fluency", difficulty: 0.5, score: 1, hintLevel: 0 }, typical, T0);
    const back = withdrawAttempt(later, { mode: "fluency", difficulty: 0, score: 0 });
    const onlyLater = applyAttempt(start, { mode: "fluency", difficulty: 0.5, score: 1, hintLevel: 0 }, typical, T0);
    const pull = Math.abs(wrong.fluencyTheta - start.fluencyTheta);
    expect(Math.abs(back.fluencyTheta - onlyLater.fluencyTheta)).toBeLessThan(pull / 5);
    expect(back.fluencyAttempts).toBe(5);
    expect(withdrawAttempt(freshProgress(), { mode: "fluency", difficulty: 0, score: 1 })).toEqual(freshProgress());
  });

  it("follows the FSRS curve: 90 per cent recall after S days", () => {
    expect(retrievability(0, 5)).toBeCloseTo(1);
    expect(retrievability(5, 5)).toBeCloseTo(0.9);
    expect(retrievability(50, 5)).toBeLessThan(0.6);
    const m = firstMemory(3, T0);
    const later = new Date(T0.getTime() + m.stability * DAY);
    expect(reviewMemory(m, 3, later).stability).toBeGreaterThan(m.stability);
    expect(reviewMemory(m, 1, later).stability).toBeLessThan(m.stability);
    expect(reviewMemory(m, 4, later).stability).toBeGreaterThan(reviewMemory(m, 3, later).stability);
  });

  it("requires every condition for mastery", () => {
    const typical = { fluency: 0, reasoning: 0 };
    const strong: ConceptProgress = {
      ...freshProgress(),
      fluencyTheta: 2,
      reasoningTheta: 2,
      fluencyAttempts: 4,
      reasoningAttempts: 2,
      recentHints: [0, 1, 0],
    };
    expect(meetsMastery(strong, typical)).toBe(true);
    expect(meetsMastery({ ...strong, reasoningTheta: 1.5 }, typical)).toBe(false);
    expect(meetsMastery({ ...strong, fluencyAttempts: 3 }, typical)).toBe(false);
    expect(meetsMastery({ ...strong, reasoningAttempts: 1, fluencyAttempts: 5 }, typical)).toBe(false);
    expect(meetsMastery({ ...strong, recentHints: [0, 2, 0] }, typical)).toBe(false);
    expect(predictSuccess(2, 0)).toBeGreaterThan(MASTERY.threshold);
  });

  it("masters a concept after one clean practice set, and not after a sloppy one", () => {
    const typical = { fluency: -1, reasoning: 0 };
    const set = (scores: number[]) => {
      let p = freshProgress();
      scores.forEach((score, i) => {
        const mode = i % 9 >= 5 ? "reasoning" : "fluency";
        p = applyAttempt(p, { mode, difficulty: mode === "fluency" ? -1 : 0, score, hintLevel: 0 }, typical, T0);
      });
      return p;
    };
    expect(set([1, 1, 1, 1, 1, 1, 1, 1, 1]).masteredAt).toEqual(T0);
    expect(set([1, 0, 1, 1, 1, 1, 0, 1, 1]).masteredAt).toBeNull();
    const slipThenSteady = [1, 0, 1, 1, 1, 1, 0, 1, 1, ...Array<number>(18).fill(1)];
    expect(set(slipThenSteady).masteredAt).toEqual(T0);
  });

  it("starts memory at mastery, and reviews change it", () => {
    let p = freshProgress();
    const typical = { fluency: -1, reasoning: -1 };
    for (let i = 0; i < 12; i++) {
      p = applyAttempt(
        p,
        { mode: i % 3 === 0 ? "reasoning" : "fluency", difficulty: -1, score: 1, hintLevel: 0 },
        typical,
        T0,
      );
    }
    expect(p.masteredAt).toEqual(T0);
    expect(memoryNow(p.memory, T0)).toBeCloseTo(1);
    const week = new Date(T0.getTime() + 7 * DAY);
    expect(memoryNow(p.memory, week)).toBeLessThan(0.9);
    const reviewed = applyReview(p, 1, week);
    expect(reviewed.memory!.stability).toBeGreaterThan(p.memory!.stability);
  });
});

// ---------------------------------------------------------------------------
// Scenarios on a small graph

const concept = (id: string, subject: "mathematics" | "python" = "mathematics") => ({
  id,
  title: id.toUpperCase(),
  subject,
});

function graphOf(
  ids: string[],
  edges: Array<[string, string, string?]>,
  subjects: Record<string, "python"> = {},
): EngineGraph {
  return {
    concepts: new Map(ids.map((id) => [id, concept(id, subjects[id] ?? "mathematics")])),
    edges: edges.map(([from, to, type]) => ({ from, to, type: type ?? "requires" })),
    lessons: ids.map((id) => ({ id: `l-${id}`, title: id.toUpperCase(), teaches: [id] })),
    typical: new Map(ids.map((id) => [id, { fluency: 0, reasoning: 0 }])),
  };
}

function snapshot(over: Partial<LearnerSnapshot> = {}): LearnerSnapshot {
  return {
    now: T0,
    progress: new Map(),
    lessons: new Map(),
    openSet: null,
    ...over,
  };
}

const masteredAt = (when: Date, stability = 30): ConceptProgress => ({
  ...freshProgress(),
  fluencyTheta: 3,
  reasoningTheta: 3,
  fluencyAttempts: 6,
  reasoningAttempts: 3,
  recentHints: [0, 0, 0],
  masteredAt: when,
  memory: { stability, difficulty: 5, lastReviewedAt: when },
});

const done = (at = T0) => ({ status: "completed" as const, startedAt: at, completedAt: at });

describe("the Learn engine", () => {
  const g = graphOf(
    ["a", "b", "c", "p"],
    [
      ["a", "b"],
      ["b", "c"],
      ["a", "p", "applies"],
    ],
    { p: "python" },
  );

  it("starts with a root, and says why in one line", () => {
    const d = decide(g, snapshot());
    expect(d).toMatchObject({ action: "lesson", lessonId: "l-a", bridge: false });
    expect(d.line).toBe("A: where it all starts");
  });

  it("finishes an unfinished lesson first, with its questions", () => {
    const started = new Map([["l-a", { status: "started" as const, startedAt: T0, completedAt: null }]]);
    const openSet = { id: "set-1", context: "lesson" as const, lessonId: "l-a", conceptIds: ["a"] };
    expect(decide(g, snapshot({ lessons: started, openSet }))).toMatchObject({
      action: "resume",
      kind: "practice",
      setId: "set-1",
      lessonId: "l-a",
    });
    // Named by its lesson, which keeps the home page's line short.
    expect(decide(g, snapshot({ lessons: started, openSet })).line).toBe("A: finish the lesson");
    expect(decide(g, snapshot({ lessons: started }))).toMatchObject({
      action: "resume",
      kind: "lesson",
      lessonId: "l-a",
    });
  });

  it("never sends the learner back to a finished lesson, whatever is left open on it", () => {
    const lessons = new Map([["l-a", done()]]);
    // A set left open on a finished lesson: Practise again, or a question still to get right.
    for (const openSet of [
      { id: "set-2", context: "review" as const, lessonId: "l-a", conceptIds: ["a"] },
      { id: "set-1", context: "lesson" as const, lessonId: "l-a", conceptIds: ["a"] },
    ]) {
      for (const progress of [new Map(), new Map([["a", masteredAt(T0)]])]) {
        const d = decide(g, snapshot({ lessons, progress, openSet }));
        expect(d.action).toBe("lesson");
        expect((d as { lessonId: string }).lessonId).not.toBe("l-a");
      }
    }
  });

  it("goes on to the next lesson after a lesson, mastered or not", () => {
    const lessons = new Map([["l-a", done()]]);
    // Mastered: B, which builds on A, is ready, and links to A.
    const mastered = decide(g, snapshot({ lessons, progress: new Map([["a", masteredAt(T0)]]) }));
    expect(mastered).toMatchObject({ action: "lesson", previousLessonId: "l-a" });
    expect(["l-b", "l-p"]).toContain((mastered as { lessonId: string }).lessonId);
    expect(mastered.line).toMatch(/builds on A/);
    // Not yet mastered: P, a root, is ready, so it comes before B, which builds on A.
    const learning = new Map([["a", { ...freshProgress(), fluencyAttempts: 3, reasoningAttempts: 2 }]]);
    expect(decide(g, snapshot({ lessons, progress: learning }))).toMatchObject({ action: "lesson", lessonId: "l-p" });
    // With P learnt too, B comes next all the same: A has been taught, and its review questions come back to it.
    const both = new Map([...lessons, ["l-p", done()]]);
    const d = decide(g, snapshot({ lessons: both, progress: learning }));
    expect(d).toMatchObject({ action: "lesson", lessonId: "l-b" });
    expect(d.reason).toMatch(/review questions come back to A/);
  });

  it("never opens a lesson whose prerequisites have not been taught", () => {
    // Nothing done: only roots. A started lesson is finished first.
    expect(decide(g, snapshot())).toMatchObject({ lessonId: "l-a" });
    const lessons = new Map([
      ["l-a", done()],
      ["l-p", done()],
    ]);
    const d = decide(g, snapshot({ lessons }));
    // B needs A (taught); C needs B (not taught): B, never C.
    expect(d).toMatchObject({ action: "lesson", lessonId: "l-b" });
  });

  it("has no warm-up: due reviews wait for the five questions that open the next lesson", () => {
    const old = new Date(T0.getTime() - 40 * DAY);
    const progress = new Map([["a", masteredAt(old, 10)]]);
    const lessons = new Map([["l-a", done(old)]]);
    // A has faded, so B, which needs it, waits while P is ready; P's first questions review A.
    expect(memoryNow(progress.get("a")!.memory, T0)).toBeLessThan(MASTERY.memoryFloor);
    expect(decide(g, snapshot({ lessons, progress }))).toMatchObject({
      action: "lesson",
      lessonId: "l-p",
    });
    expect(reviewOrder(progress, ["p"], T0)).toEqual(["a"]);
  });

  it("has no daily stop: lesson after lesson, as long as there are lessons", () => {
    const flat = graphOf(["a", "b", "c", "d"], []);
    let s = snapshot();
    const taught: string[] = [];
    for (let n = 0; n < 4; n++) {
      const d = decide(flat, s);
      expect(d.action).toBe("lesson");
      const id = (d as { lessonId: string }).lessonId;
      taught.push(id);
      s = snapshot({ lessons: new Map([...s.lessons, [id, done()]]) });
    }
    expect(taught.sort()).toEqual(["l-a", "l-b", "l-c", "l-d"]);
    expect(decide(flat, s)).toMatchObject({ action: "rest" });
  });

  it("prefers a lesson linked to the previous one, and flags a bridge otherwise", () => {
    // a -> b and an unrelated root x; after a, b is linked.
    const g2 = graphOf(["a", "b", "x"], [["a", "b"]]);
    const after = (id: string) =>
      snapshot({
        lessons: new Map([[`l-${id}`, done()]]),
        progress: new Map([[id, masteredAt(T0)]]),
      });
    expect(decide(g2, after("a"))).toMatchObject({ lessonId: "l-b", bridge: false });
    // After b, only x is left and it shares no edge with b.
    const s = snapshot({
      lessons: new Map([
        ["l-a", done(new Date(T0.getTime() - DAY))],
        ["l-b", done()],
      ]),
      progress: new Map([
        ["a", masteredAt(T0)],
        ["b", masteredAt(T0)],
      ]),
    });
    expect(decide(g2, s)).toMatchObject({ lessonId: "l-x", bridge: true });
  });

  it("rests when everything open is learnt", () => {
    const g3 = graphOf(["a"], []);
    const s = snapshot({
      lessons: new Map([["l-a", done()]]),
      progress: new Map([["a", masteredAt(T0)]]),
    });
    expect(decide(g3, s)).toMatchObject({ action: "rest" });
  });
});

describe("the spaced review that opens each lesson", () => {
  const typical = { fluency: 0, reasoning: 0 };
  const item = (id: string, concept: string, mode: Mode) => ({ id, concept, mode, difficulty: 0 });

  it("has nothing to review before anything is learnt, and never the lesson's own ideas", () => {
    expect(reviewOrder(new Map(), ["a"], T0)).toEqual([]);
    const progress = new Map([["a", { ...freshProgress(), fluencyAttempts: 2 }]]);
    expect(reviewOrder(progress, ["a"], T0)).toEqual([]);
    expect(reviewOrder(progress, ["b"], T0)).toEqual(["a"]);
  });

  it("puts the weakest ideas first, by the chance of a question on each being right today", () => {
    const progress = new Map<string, ConceptProgress>([
      ["strong", { ...freshProgress(), fluencyTheta: 3, reasoningTheta: 3, fluencyAttempts: 3, reasoningAttempts: 2 }],
      ["learning", { ...freshProgress(), fluencyAttempts: 3, reasoningAttempts: 2 }],
    ]);
    // Learning: one in two right (ability level with a typical question).
    expect(chanceToday(progress.get("learning")!, typical, T0)).toBeCloseTo(0.5);
    expect(reviewOrder(progress, [], T0)).toEqual(["learning", "strong"]);
    // Past Practice, the chance is memory.
    const old = new Date(T0.getTime() - 40 * DAY);
    expect(chanceToday(masteredAt(old, 10), typical, T0)).toBeCloseTo(memoryNow(masteredAt(old, 10).memory, T0));
  });

  it("takes up to three ideas whose recall is wanted, the most overdue first, and at least two of the weakest", () => {
    expect(DUE_SLOTS).toBe(3);
    expect(WEAK_SLOTS).toBe(2);
    const days = (n: number) => new Date(T0.getTime() - n * DAY);
    const progress = new Map<string, ConceptProgress>([
      // Past Practice long enough ago that the first recall date has come, the oldest most overdue.
      ["d10", masteredAt(days(10), 10)],
      ["d20", masteredAt(days(20), 10)],
      ["d30", masteredAt(days(30), 10)],
      ["d40", masteredAt(days(40), 10)],
      // Past Practice today: its recall date has not come, so it waits at the back of the weak queue.
      ["today", masteredAt(T0)],
      ["w1", { ...freshProgress(), fluencyAttempts: 2, fluencyTheta: -1 }],
      ["w2", { ...freshProgress(), fluencyAttempts: 2, fluencyTheta: 0 }],
      ["w3", { ...freshProgress(), fluencyAttempts: 2, fluencyTheta: 1 }],
    ]);
    const lanes = recallLanes({ progress, recall: new Map(), timeZone: TZ, lessonConcepts: [], now: T0 });
    expect(lanes.due).toEqual(["d40", "d30", "d20", "d10"]);
    expect(lanes.weak).toEqual(["w1", "w2", "w3", "today"]);
    expect(recallRound(lanes)).toEqual(["d40", "d30", "d20", "w1", "w2"]);
    // Slots one queue cannot use pass to the other, either way.
    expect(recallRound({ due: ["d1"], weak: ["w1", "w2", "w3", "w4", "w5"] })).toEqual(["d1", "w1", "w2", "w3", "w4"]);
    expect(recallRound({ due: ["d1", "d2", "d3", "d4", "d5"], weak: ["w1"] })).toEqual(["d1", "d2", "d3", "d4", "w1"]);
    expect(recallRound({ due: [], weak: [] })).toEqual([]);
  });

  it("puts an idea past Recall in the due queue only once its memory has fallen to 90 per cent", () => {
    const practised = new Date(T0.getTime() - 60 * DAY);
    const at = (n: number) => new Date(practised.getTime() + n * DAY);
    const recall = new Map([
      [
        "a",
        [
          { at: at(3), right: true, due: false },
          { at: at(10), right: true, due: false },
        ],
      ],
    ]);
    const fresh = { ...masteredAt(practised), memory: firstMemory(4, new Date(T0.getTime() - DAY)) };
    const faded = { ...masteredAt(practised), memory: firstMemory(3, new Date(T0.getTime() - 30 * DAY)) };
    expect(recallState(fresh.masteredAt, recall.get("a")!, TZ).passed).toBe(2);
    const lanesOf = (p: ConceptProgress) =>
      recallLanes({ progress: new Map([["a", p]]), recall, timeZone: TZ, lessonConcepts: [], now: T0 });
    expect(lanesOf(fresh)).toEqual({ due: [], weak: ["a"] });
    expect(lanesOf(faded)).toEqual({ due: ["a"], weak: [] });
    expect(recallWanted(faded, recallState(faded.masteredAt, recall.get("a")!, TZ), T0)).toBe(true);
    expect(recallWanted(fresh, recallState(fresh.masteredAt, recall.get("a")!, TZ), T0)).toBe(false);
  });

  it("opens a lesson with recall questions once any earlier idea has been met", () => {
    expect(hasEarlierIdeas(new Map(), ["a"])).toBe(false);
    const progress = new Map([["a", { ...freshProgress(), fluencyAttempts: 1 }]]);
    expect(hasEarlierIdeas(progress, ["a"])).toBe(false);
    expect(hasEarlierIdeas(progress, ["b"])).toBe(true);
  });

  it("reads an idea still being learnt by its weaker mode, against its own typical questions", () => {
    const progress = new Map<string, ConceptProgress>([
      // Quick answers strong, slow ones weak.
      ["lags", { ...freshProgress(), fluencyTheta: 4, reasoningTheta: 0.5, fluencyAttempts: 4, reasoningAttempts: 2 }],
      // Both fair.
      [
        "even",
        { ...freshProgress(), fluencyTheta: 1.5, reasoningTheta: 1.5, fluencyAttempts: 4, reasoningAttempts: 2 },
      ],
    ]);
    expect(reviewOrder(progress, [], T0, new Map())).toEqual(["lags", "even"]);
    // Harder slow questions on "even" make it the weaker of the two.
    const hard = new Map([["even", { fluency: 0, reasoning: 2 }]]);
    expect(reviewOrder(progress, [], T0, hard)).toEqual(["even", "lags"]);
    // A mode with no answers yet starts where three in four typical questions are right.
    expect(chanceToday({ ...freshProgress(), fluencyAttempts: 1, fluencyTheta: 5 }, typical, T0)).toBeCloseTo(0.75);
  });

  it("recalls a mastered idea quickly, and works on what holds a learnt idea back from mastery", () => {
    expect(reviewMode(undefined, typical)).toBe("fluency");
    expect(reviewMode(masteredAt(T0), typical)).toBe("fluency");
    // Quick answers all right, slow ones short of the bar: a slow question.
    let lagging = freshProgress();
    for (const [mode, score] of [
      ["fluency", 1],
      ["fluency", 1],
      ["fluency", 1],
      ["fluency", 1],
      ["reasoning", 1],
      ["reasoning", 0],
    ] as const) {
      lagging = applyAttempt(lagging, { mode, difficulty: 0, score, hintLevel: 0 }, typical, T0);
    }
    expect(reviewMode(lagging, typical)).toBe("reasoning");
    // A quick slip, slow answers right: a quick question.
    let slipped = freshProgress();
    for (const [mode, score] of [
      ["fluency", 1],
      ["fluency", 0],
      ["fluency", 1],
      ["reasoning", 1],
      ["reasoning", 1],
    ] as const) {
      slipped = applyAttempt(slipped, { mode, difficulty: 0, score, hintLevel: 0 }, typical, T0);
    }
    expect(reviewMode(slipped, typical)).toBe("fluency");
  });

  it("serves exactly five, of the kind each idea needs, falling back to the other kind rather than fewer", () => {
    expect(REVIEWS_PER_LESSON).toBe(5);
    const items = new Map([
      [
        "a",
        [
          item("a-q1", "a", "fluency"),
          item("a-q2", "a", "fluency"),
          item("a-q3", "a", "fluency"),
          item("a-s1", "a", "reasoning"),
          item("a-s2", "a", "reasoning"),
          item("a-s3", "a", "reasoning"),
        ],
      ],
    ]);
    const quick = chooseReviewItems({ order: ["a"], itemsByConcept: items, served: new Map(), random: () => 0.5 });
    expect(quick.map((i) => i.id)).toEqual(["a-q1", "a-q2", "a-q3", "a-s1", "a-s2"]);
    const slow = chooseReviewItems({
      order: ["a"],
      itemsByConcept: items,
      served: new Map(),
      prefer: () => "reasoning",
      random: () => 0.5,
    });
    expect(slow).toHaveLength(REVIEWS_PER_LESSON);
    expect(slow.map((i) => i.id).slice(0, 3)).toEqual(["a-s1", "a-s2", "a-s3"]);
    expect(chooseReviewItems({ order: [], itemsByConcept: items, served: new Map() })).toEqual([]);
  });

  it("gives one question to each of the five weakest ideas, and goes round again when there are fewer", () => {
    const bank = (ids: string[]) =>
      new Map(
        ids.map((c) => [
          c,
          [item(`${c}-q1`, c, "fluency"), item(`${c}-q2`, c, "fluency"), item(`${c}-q3`, c, "fluency")],
        ]),
      );
    const seven = ["a", "b", "c", "d", "e", "f", "g"];
    const many = chooseReviewItems({ order: seven, itemsByConcept: bank(seven), served: new Map(), random: () => 0.5 });
    expect(many.map((i) => i.concept)).toEqual(["a", "b", "c", "d", "e"]);
    const two = chooseReviewItems({
      order: ["a", "b"],
      itemsByConcept: bank(["a", "b"]),
      served: new Map(),
      random: () => 0.5,
    });
    expect(two.map((i) => i.concept)).toEqual(["a", "b", "a", "b", "a"]);
    // Never the same question twice.
    expect(new Set(two.map((i) => i.id)).size).toBe(5);
  });
});

describe("capstones in Learn", () => {
  // a and b form a cluster closed by a mini-capstone; c builds on b, outside it.
  const g = (): EngineGraph => ({
    ...graphOf(
      ["a", "b", "c"],
      [
        ["a", "b"],
        ["b", "c"],
      ],
    ),
    capstones: [{ id: "m1", kind: "mini", title: "Cluster", closes: ["a", "b"], minutes: 90 }],
  });
  const learnt = (over: Partial<LearnerSnapshot> = {}) =>
    snapshot({
      lessons: new Map([
        ["l-a", done()],
        ["l-b", done()],
      ]),
      progress: new Map([
        ["a", masteredAt(T0)],
        ["b", masteredAt(T0)],
      ]),
      ...over,
    });

  it("comes next once every concept it closes is mastered, and says so", () => {
    const d = decide(g(), learnt());
    expect(d).toMatchObject({ action: "milestone", capstoneId: "m1", resume: false });
    expect(d.line).toBe("Cluster: the mini-capstone has unlocked, about 1.5 hours");
  });

  it("waits while a concept it closes is not yet mastered, until no lesson can come first", () => {
    const s = learnt({ progress: new Map([["a", masteredAt(T0)]]) });
    // Another lesson to learn meanwhile: it comes first, and its review questions work on B.
    const withRoot: EngineGraph = {
      ...g(),
      concepts: new Map([...g().concepts, ["x", concept("x")]]),
      lessons: [...g().lessons, { id: "l-x", title: "X", teaches: ["x"] }],
    };
    expect(decide(withRoot, s)).toMatchObject({ action: "lesson", lessonId: "l-x" });
    // Nothing else can come before it: the capstone, never a lesson already learnt.
    const d = decide(g(), s);
    expect(d).toMatchObject({ action: "milestone", capstoneId: "m1", resume: false });
    expect(d.reason).toMatch(/taught and no lesson can come first/);
  });

  it("comes before anything new, even when a review is due", () => {
    const later = new Date(T0.getTime() + 40 * DAY);
    const s = learnt({
      now: later,
      progress: new Map([
        ["a", masteredAt(T0, 5)],
        ["b", masteredAt(later)],
      ]),
    });
    expect(decide(g(), s)).toMatchObject({ action: "milestone" });
  });

  it("waits three days after the last lesson it closes while another lesson can come first", () => {
    const withRoot: EngineGraph = {
      ...g(),
      concepts: new Map([...g().concepts, ["x", concept("x")]]),
      lessons: [...g().lessons, { id: "l-x", title: "X", teaches: ["x"] }],
    };
    const at = (days: number) => new Date(T0.getTime() + days * DAY);
    expect(CAPSTONE_AFTER_DAYS).toBe(3);
    // Learnt today: another lesson first.
    expect(decide(withRoot, learnt({ now: at(1) }))).toMatchObject({ action: "lesson", lessonId: "l-x" });
    expect(decide(withRoot, learnt({ now: at(2.9) }))).toMatchObject({ action: "lesson", lessonId: "l-x" });
    // Three days on, the mini-capstone.
    expect(decide(withRoot, learnt({ now: at(3) }))).toMatchObject({ action: "milestone", capstoneId: "m1" });
    // Nothing else can come next: it comes at once, and says it has unlocked.
    const d = decide(g(), learnt({ now: at(1) }));
    expect(d).toMatchObject({ action: "milestone", capstoneId: "m1" });
    expect(d.reason).toMatch(/has passed Practice/);
  });

  it("picks up where the learner left off", () => {
    const capstones = new Map([["m1", { started: true, passed: false, waiting: false, restUntil: null }]]);
    expect(decide(g(), learnt({ capstones }))).toMatchObject({
      action: "milestone",
      resume: true,
      line: "Cluster: pick up your mini-capstone",
    });
  });

  it("holds back lessons beyond the cluster until it is passed, never those inside it", () => {
    const graph = g();
    const s = learnt();
    const c = graph.lessons.find((l) => l.id === "l-c")!;
    const b = graph.lessons.find((l) => l.id === "l-b")!;
    expect(waitingFor(graph, s, c)?.id).toBe("m1");
    expect(waitingFor(graph, s, b)).toBeNull();
    expect(gateHolds(graph, s, "l-c")).toBe(false);

    const passed = new Map([["m1", { started: true, passed: true, waiting: false, restUntil: null }]]);
    expect(gateHolds(graph, { ...s, capstones: passed }, "l-c")).toBe(true);
    expect(decide(graph, { ...s, capstones: passed })).toMatchObject({
      action: "lesson",
      lessonId: "l-c",
    });
  });

  it("rests while it is graded or resting, and comes back once the rest is over", () => {
    const waiting = new Map([["m1", { started: true, passed: false, waiting: true, restUntil: null }]]);
    const graph = g();
    graph.lessons = graph.lessons.filter((l) => l.id !== "l-c");
    graph.edges = graph.edges.filter((e) => e.to !== "c");
    expect(decide(graph, learnt({ capstones: waiting }))).toMatchObject({
      action: "rest",
      line: "Cluster is being graded. The result is shown when it is ready.",
    });

    const resting = new Map([
      [
        "m1",
        {
          started: true,
          passed: false,
          waiting: false,
          restUntil: new Date(T0.getTime() + 3 * DAY),
        },
      ],
    ]);
    // c still waits for the capstone, and Learn never reopens a finished lesson: it rests and says why.
    expect(decide(g(), learnt({ capstones: resting }))).toMatchObject({
      action: "rest",
      line: "Cluster opens again once its rest is over. Come back then.",
    });
    const after = learnt({ capstones: resting, now: new Date(T0.getTime() + 3 * DAY + 1) });
    expect(decide(g(), after).action).toBe("milestone");
  });
});

// ---------------------------------------------------------------------------
// Simulated learners

type World = { graph: EngineGraph; order: EngineLesson[] };

/** A random concept graph: a DAG of requires edges plus some horizontal edges, lessons in a valid order. */
const worldArb: fc.Arbitrary<World> = fc
  .record({
    n: fc.integer({ min: 2, max: 14 }),
    seed: fc.array(fc.nat(1000), { minLength: 60, maxLength: 60 }),
  })
  .map(({ n, seed }) => {
    let k = 0;
    const r = () => seed[k++ % seed.length] / 1001;
    const ids = Array.from({ length: n }, (_, i) => `c${i}`);
    const edges: Array<[string, string, string?]> = [];
    for (let j = 1; j < n; j++) {
      // Each non-root concept requires one or two earlier ones; some are extra roots.
      if (r() < 0.15) continue;
      const a = Math.floor(r() * j);
      edges.push([ids[a], ids[j]]);
      if (r() < 0.35) {
        const b = Math.floor(r() * j);
        if (b !== a) edges.push([ids[b], ids[j]]);
      }
      if (r() < 0.3) {
        const h = Math.floor(r() * n);
        if (h !== j) edges.push([ids[h], ids[j], "revisits"]);
      }
    }
    const subjects = Object.fromEntries(ids.filter(() => r() < 0.4).map((id) => [id, "python" as const]));
    const graph = graphOf(ids, edges, subjects);
    graph.typical = new Map(ids.map((id) => [id, { fluency: r() * 2 - 1.5, reasoning: r() * 2 - 1.5 }]));
    // Half the worlds close their first few concepts with a mini-capstone.
    if (r() < 0.5) {
      const m = Math.min(n - 1, 2 + Math.floor(r() * 3));
      graph.capstones = [{ id: "m", kind: "mini", title: "Mini", closes: ids.slice(0, Math.max(1, m)), minutes: 90 }];
    }
    return { graph, order: graph.lessons };
  });

const learnerArb = fc.record({
  ability: fc.double({ min: -1, max: 3, noNaN: true }),
  seed: fc.integer({ min: 1, max: 2 ** 30 }),
  steps: fc.integer({ min: 10, max: 60 }),
});

function simulate(world: World, learner: { ability: number; seed: number; steps: number }) {
  const { graph } = world;
  let state = learner.seed;
  const rand = () => {
    state = (state * 1103515245 + 12345) % 2 ** 31;
    return state / 2 ** 31;
  };
  let now = new Date(T0);
  const s = snapshot();
  const violations: string[] = [];
  // Every set is on a lesson's page, and opens with five spaced review questions
  // on earlier concepts (engine/learn/review.ts), of the kind each needs, before its own.
  // A concept whose every question in its lesson was right first time is mastered there.
  const takeLesson = (lesson: EngineLesson, size: number) => {
    const order = reviewOrder(s.progress, lesson.teaches, now);
    const reviews = order.length ? Array.from({ length: REVIEWS_PER_LESSON }, (_, i) => order[i % order.length]) : [];
    const scores = new Map<string, number[]>();
    const clean = new Map(lesson.teaches.map((c) => [c, true]));
    for (let i = 0; i < reviews.length + size; i++) {
      const review = i < reviews.length;
      const c = review ? reviews[i] : lesson.teaches[(i - reviews.length) % lesson.teaches.length];
      const typical = graph.typical.get(c)!;
      const mode: Mode = review
        ? reviewMode(s.progress.get(c), typical)
        : Math.floor((i - reviews.length) / lesson.teaches.length) % 2 === 1
          ? "reasoning"
          : "fluency";
      const b = (mode === "fluency" ? typical.fluency : typical.reasoning) + (rand() - 0.5);
      const correct = rand() < predictSuccess(learner.ability, b);
      const hintLevel = rand() < 0.15 ? 1 + Math.floor(rand() * 2) : 0;
      const score = creditedScore({ score: correct ? 1 : 0, hintLevel });
      if (!review && score < 0.999) clean.set(c, false);
      const before = s.progress.get(c) ?? freshProgress();
      const wasMastered = !!before.masteredAt;
      s.progress.set(c, applyAttempt(before, { mode, difficulty: b, score, hintLevel }, typical, now));
      if (wasMastered) scores.set(c, [...(scores.get(c) ?? []), score]);
    }
    for (const [c, list] of scores) {
      s.progress.set(c, applyReview(s.progress.get(c)!, list.reduce((a, b) => a + b, 0) / list.length, now));
    }
    for (const [c, right] of clean) {
      const p = s.progress.get(c)!;
      if (right && !p.masteredAt) s.progress.set(c, { ...p, masteredAt: now, memory: firstMemory(3, now) });
    }
  };

  // Checked independently of the engine's own helpers.
  const solid = (c: string) => {
    const p = s.progress.get(c);
    const recall = p?.memory
      ? retrievability((now.getTime() - p.memory.lastReviewedAt.getTime()) / DAY, p.memory.stability)
      : 0;
    return !!p?.masteredAt && recall >= MASTERY.memoryFloor;
  };
  const taught = (c: string) =>
    !!s.progress.get(c)?.masteredAt ||
    graph.lessons.some((l) => l.teaches.includes(c) && s.lessons.get(l.id)?.status === "completed");
  const needs = (lesson: EngineLesson) =>
    graph.edges
      .filter((e) => e.type === "requires" && lesson.teaches.includes(e.to) && !lesson.teaches.includes(e.from))
      .map((e) => e.from);
  const heldBack = (lesson: EngineLesson) =>
    (graph.capstones ?? []).some(
      (c) =>
        !s.capstones?.get(c.id)?.passed &&
        !lesson.teaches.every((t) => c.closes.includes(t)) &&
        needs(lesson).some((p) => c.closes.includes(p)),
    );
  const unseen = () => graph.lessons.filter((l) => !s.lessons.has(l.id) && !heldBack(l));

  let previous: EngineLesson | null = null;
  for (let step = 0; step < learner.steps; step++) {
    s.now = now;
    const d = decide(graph, s);
    const ready = unseen().filter((l) => needs(l).every(solid));
    const reachable = unseen().filter((l) => needs(l).every(taught));
    if (d.action === "lesson") {
      const lesson = graph.lessons.find((l) => l.id === d.lessonId)!;
      // Never back to a lesson already begun or learnt.
      if (s.lessons.has(lesson.id)) violations.push(`${lesson.id} offered again`);
      // Only on what has been taught, and on what is mastered whenever any lesson can be.
      for (const p of needs(lesson)) {
        if (!taught(p)) violations.push(`${lesson.id} offered with ${p} never taught`);
      }
      if (ready.length > 0 && !ready.includes(lesson))
        violations.push(`${lesson.id} offered while ${ready.map((l) => l.id).join(", ")} had every prerequisite solid`);
      // Nothing beyond a cluster before its capstone is passed.
      if (heldBack(lesson)) violations.push(`${lesson.id} offered before its capstone was passed`);
      if (previous && !d.bridge) {
        const a = new Set(previous.teaches);
        const linked = graph.edges.some(
          (e) => (a.has(e.from) && lesson.teaches.includes(e.to)) || (lesson.teaches.includes(e.from) && a.has(e.to)),
        );
        if (!linked) violations.push(`${lesson.id} follows ${previous.id} without an edge or a bridge`);
      }
      previous = lesson;
      s.lessons.set(lesson.id, { status: "started", startedAt: now, completedAt: null });
    } else if (d.action === "resume" && d.kind === "lesson") {
      const lesson = graph.lessons.find((l) => l.id === d.lessonId)!;
      if (s.lessons.get(lesson.id)?.status !== "started") violations.push(`${lesson.id} resumed when not under way`);
      takeLesson(lesson, 5 * lesson.teaches.length);
      s.lessons.set(lesson.id, {
        status: "completed",
        startedAt: s.lessons.get(lesson.id)!.startedAt,
        completedAt: now,
      });
    } else if (d.action === "milestone") {
      const capstone = graph.capstones!.find((c) => c.id === d.capstoneId)!;
      const started = !!s.capstones?.get(capstone.id)?.started;
      for (const c of capstone.closes) {
        if (!taught(c)) violations.push(`capstone ${capstone.id} offered with ${c} never taught`);
      }
      if (!started && !capstone.closes.every((c) => s.progress.get(c)?.masteredAt) && reachable.length > 0)
        violations.push(`capstone ${capstone.id} offered unmastered while a lesson could come first`);
      // A round: pass, or rest three days before the next.
      const passed = rand() < predictSuccess(learner.ability, 0.5);
      s.capstones ??= new Map();
      s.capstones.set(capstone.id, {
        started: true,
        passed,
        waiting: false,
        restUntil: passed ? null : new Date(now.getTime() + 3 * DAY),
      });
    } else if (d.action === "rest") {
      // Never stuck while a lesson could come next.
      if (reachable.length > 0)
        violations.push(`rested while ${reachable.map((l) => l.id).join(", ")} could come next`);
    } else {
      violations.push(`unexpected ${d.action}`);
    }
    // Time passes: usually hours, sometimes days or weeks away.
    const gap = rand() < 0.1 ? (1 + rand() * 30) * DAY : (1 + rand() * 6) * 3_600_000;
    now = new Date(now.getTime() + gap);
  }
  return { violations, lessonsTaken: s.lessons.size };
}

describe("simulated learners (property)", () => {
  it("move only forward: never a lesson twice, only on what was taught, mastered first, never stuck, in 10,000 runs", () => {
    let lessonsTaken = 0;
    fc.assert(
      fc.property(worldArb, learnerArb, (world, learner) => {
        const r = simulate(world, learner);
        lessonsTaken += r.lessonsTaken;
        expect(r.violations).toEqual([]);
      }),
      { numRuns: 10_000 },
    );
    // The runs really do teach: on average more than one lesson each.
    expect(lessonsTaken).toBeGreaterThan(10_000);
  }, 120_000);

  it("teach every lesson to a learner who keeps coming back, strong or struggling", () => {
    fc.assert(
      fc.property(worldArb, fc.constantFrom(4, 0.5, -1), (world, ability) => {
        const r = simulate(world, { ability, seed: 7, steps: 400 });
        expect(r.violations).toEqual([]);
        expect(r.lessonsTaken).toBe(world.graph.lessons.length);
      }),
      { numRuns: 300 },
    );
  }, 120_000);

  it("check prerequisites the same way the engine does", () => {
    const g = graphOf(["a", "b"], [["a", "b"]]);
    expect(prerequisitesOf(g, g.lessons[1])).toEqual(["a"]);
    expect(prerequisitesOf(g, g.lessons[0])).toEqual([]);
  });
});
