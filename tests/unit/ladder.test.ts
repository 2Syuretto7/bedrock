import fc from "fast-check";
import { describe, expect, it } from "vitest";
import {
  cleanPractice,
  groupMastered,
  ideaMastered,
  isRightFirstTime,
  lessonMastery,
  masteredAt,
  recallState,
  RECALL,
  stages,
  windowOpen,
  type IdeaFacts,
  type RecallAnswer,
} from "@/engine/learn/ladder";
import { dayBegins, localDay } from "@/engine/learn/time";

const DAY = 86_400_000;
const TZ = "Asia/Kolkata";
/** Practice passed at 10 pm in India on 1 December. */
const practised = new Date("2026-12-01T16:30:00Z");
/** An instant on the learner's day `n` days after Practice, at a given hour in India. */
const on = (n: number, hour = 10) => new Date(Date.UTC(2026, 11, 1 + n, hour - 6, 30));
const right = (at: Date, due = false): RecallAnswer => ({ at, right: true, due });
const wrong = (at: Date, due = false): RecallAnswer => ({ at, right: false, due });

describe("spaced recall", () => {
  it("needs two recalls, the first three days after Practice and the next a week after that", () => {
    expect(RECALL).toMatchObject({ needed: 2, firstAfterDays: 3, nextAfterDays: 7 });
    expect(recallState(practised, [], TZ)).toEqual({
      passed: 0,
      passedAt: [],
      nextFrom: dayBegins(localDay(practised, TZ) + 3, TZ),
      lostAt: null,
    });
    const one = recallState(practised, [right(on(3))], TZ);
    expect(one.passed).toBe(1);
    expect(one.nextFrom).toEqual(dayBegins(localDay(on(10), TZ), TZ));
    const two = recallState(practised, [right(on(3)), right(on(10))], TZ);
    expect(two).toEqual({ passed: 2, passedAt: [on(3), on(10)], nextFrom: null, lostAt: null });
  });

  it("counts calendar days where the learner is, whatever the hour", () => {
    // Practice at 10 pm on the 1st; a recall at 8 am on the 4th is three days on, though not 72 hours.
    const early = on(3, 8);
    expect(early.getTime() - practised.getTime()).toBeLessThan(3 * DAY);
    expect(recallState(practised, [right(early)], TZ).passed).toBe(1);
    // Day 2, late in the evening, is not.
    expect(recallState(practised, [right(on(2, 23))], TZ).passed).toBe(0);
    // dayBegins is local midnight.
    expect(dayBegins(localDay(on(3), TZ), TZ)).toEqual(new Date("2026-12-03T18:30:00Z"));
  });

  it("never masters on the day an idea is learnt, nor counts a recall too soon after the last", () => {
    // Right every day: only the third day counts first, and the tenth next.
    const daily = Array.from({ length: 12 }, (_, n) => right(on(n)));
    const state = recallState(practised, daily, TZ);
    expect(state.passedAt).toEqual([on(3), on(10)]);
    // Two the same day, or a week less a day apart, count once.
    expect(recallState(practised, [right(on(3)), right(on(3, 18))], TZ).passed).toBe(1);
    expect(recallState(practised, [right(on(3)), right(on(9))], TZ).passed).toBe(1);
  });

  it("starts the count again on a miss on or after the recall date, the next date three days after the miss", () => {
    const state = recallState(practised, [right(on(3)), wrong(on(10)), right(on(12)), right(on(13))], TZ);
    // The miss on day 10 restarts the count; day 12 is too soon after it, day 13 counts.
    expect(state.passedAt).toEqual([on(13)]);
    expect(state.nextFrom).toEqual(dayBegins(localDay(on(20), TZ), TZ));
    const missed = recallState(practised, [wrong(on(4))], TZ);
    expect(missed).toMatchObject({ passed: 0, nextFrom: dayBegins(localDay(on(7), TZ), TZ) });
  });

  it("neither counts nor restarts the count on an answer before the recall date", () => {
    // A miss on day 1 is before the first date: day 3 still counts.
    expect(recallState(practised, [wrong(on(1)), right(on(3))], TZ).passed).toBe(1);
    // A miss on day 5, before the second date (day 10), takes nothing away.
    const state = recallState(practised, [right(on(3)), wrong(on(5)), right(on(10))], TZ);
    expect(state.passedAt).toEqual([on(3), on(10)]);
    // Nor does it move the date.
    expect(recallState(practised, [right(on(3)), wrong(on(5))], TZ).nextFrom).toEqual(
      dayBegins(localDay(on(10), TZ), TZ),
    );
  });

  it("knows when the recall date has come", () => {
    const one = recallState(practised, [right(on(3))], TZ);
    expect(windowOpen(one, on(9, 23))).toBe(false);
    expect(windowOpen(one, on(10, 0))).toBe(true);
    expect(windowOpen(recallState(practised, [right(on(3)), right(on(10))], TZ), on(40))).toBe(false);
  });

  it("past Recall, takes it back to 0 of 2 only on a miss while the review is due", () => {
    const passed = [right(on(3)), right(on(10))];
    // A miss while the review is not due only moves memory.
    expect(recallState(practised, [...passed, wrong(on(12))], TZ)).toMatchObject({ passed: 2, lostAt: null });
    const lost = recallState(practised, [...passed, wrong(on(30), true)], TZ);
    expect(lost).toMatchObject({ passed: 0, lostAt: on(30), nextFrom: dayBegins(localDay(on(33), TZ), TZ) });
    // Two more spaced recalls bring it back, and clear the loss.
    expect(recallState(practised, [...passed, wrong(on(30), true), right(on(33)), right(on(40))], TZ)).toMatchObject({
      passed: 2,
      lostAt: null,
    });
    // Right answers once past Recall change nothing.
    expect(recallState(practised, [...passed, right(on(12), true)], TZ).passedAt).toEqual([on(3), on(10)]);
  });

  it("ignores answers before Practice, and has nothing before it", () => {
    expect(recallState(null, [right(on(3))], TZ)).toEqual({ passed: 0, passedAt: [], nextFrom: null, lostAt: null });
    expect(recallState(practised, [wrong(on(-1)), right(on(3))], TZ).passed).toBe(1);
  });

  it("reads the answers in the order they were given, whatever order they arrive in", () => {
    expect(recallState(practised, [right(on(10)), right(on(3))], TZ).passedAt).toEqual([on(3), on(10)]);
  });
});

describe("mastered over time, by Axiom's rule", () => {
  /** An idea past every stage it needs: its lesson complete the day it was practised, two recalls, its mini-capstone. */
  const facts = (over: Partial<IdeaFacts> = {}): IdeaFacts => ({
    theoryAt: practised,
    practisedAt: practised,
    recall: recallState(practised, [right(on(3)), right(on(10))], TZ),
    mini: { passedAt: on(5) },
    capstone: null,
    ...over,
  });

  it("an idea: Theory, Practice, Recall and its module's mini-capstone all passed, dated by the last of them", () => {
    expect(ideaMastered(facts())).toBe(true);
    expect(masteredAt(facts())).toEqual(on(10));
    expect(ideaMastered(facts({ theoryAt: null }))).toBe(false);
    expect(ideaMastered(facts({ practisedAt: null }))).toBe(false);
    expect(ideaMastered(facts({ recall: recallState(practised, [right(on(3))], TZ) }))).toBe(false);
    // Theory, Practice and Recall alone no longer master an idea: its mini-capstone must pass too.
    expect(ideaMastered(facts({ mini: { passedAt: null } }))).toBe(false);
    expect(ideaMastered(facts({ mini: null }))).toBe(false);
    expect(masteredAt(facts({ mini: { passedAt: null } }))).toBeNull();
    // The mini-capstone passed last: that is when the idea was mastered.
    expect(masteredAt(facts({ mini: { passedAt: on(20) } }))).toEqual(on(20));
  });

  it("keeps a mini-capstone passed before Recall: the idea is mastered the day Recall passes", () => {
    // The mini-capstone opens on Practice, so it often passes first. Its pass still counts.
    const before = facts({ recall: recallState(practised, [right(on(3))], TZ), mini: { passedAt: on(4) } });
    expect(ideaMastered(before)).toBe(false);
    const after = facts({ mini: { passedAt: on(4) } });
    expect(ideaMastered(after)).toBe(true);
    expect(masteredAt(after)).toEqual(on(10));
  });

  it("is lost on a miss while its review is due, and won back, while Theory, Practice and the mini-capstone stay", () => {
    const lost = facts({ recall: recallState(practised, [right(on(3)), right(on(10)), wrong(on(30), true)], TZ) });
    expect(ideaMastered(lost)).toBe(false);
    expect(stages(lost).map((x) => x.state)).toEqual(["passed", "passed", "climbing", "passed", "unwritten"]);
    const back = facts({
      recall: recallState(
        practised,
        [right(on(3)), right(on(10)), wrong(on(30), true), right(on(33)), right(on(40))],
        TZ,
      ),
    });
    expect(ideaMastered(back)).toBe(true);
    expect(masteredAt(back)).toEqual(on(40));
  });

  it("the ladder passes each stage in turn, each with its day", () => {
    expect(stages(facts({ mini: { passedAt: on(20) } }))).toEqual([
      { id: "theory", state: "passed", at: practised },
      { id: "practice", state: "passed", at: practised },
      { id: "recall", state: "passed", at: on(10) },
      { id: "mini", state: "passed", at: on(20) },
      { id: "capstone", state: "unwritten" },
    ]);
    const fresh = stages(
      facts({ theoryAt: null, practisedAt: null, recall: recallState(null, [], TZ), mini: { passedAt: null } }),
    );
    expect(fresh.map((x) => x.state)).toEqual(["open", "waiting", "waiting", "waiting", "unwritten"]);
    const taught = stages(facts({ practisedAt: null, recall: recallState(null, [], TZ), mini: { passedAt: null } }));
    expect(taught.map((x) => x.state)).toEqual(["passed", "open", "waiting", "waiting", "unwritten"]);
    const climbing = stages(facts({ recall: recallState(practised, [right(on(3))], TZ), mini: { passedAt: null } }));
    expect(climbing[2]).toMatchObject({ id: "recall", state: "climbing", passed: 1 });
    // A capstone opens on Practice, so the stricter word never holds the learner up.
    expect(climbing[3]).toEqual({ id: "mini", state: "open" });
    expect(stages(facts({ capstone: { passedAt: on(40) } }))[4]).toEqual({
      id: "capstone",
      state: "passed",
      at: on(40),
    });
  });

  it("a lesson: incomplete, complete, or mastered once every idea it teaches is", () => {
    const mastered = new Set(["a", "b"]);
    const is = (id: string) => mastered.has(id);
    expect(lessonMastery(false, ["a", "b"], is)).toBe("incomplete");
    expect(lessonMastery(true, ["a", "b"], is)).toBe("mastered");
    expect(lessonMastery(true, ["a", "c"], is)).toBe("complete");
    // Mastered ideas never make an unfinished lesson anything but incomplete.
    expect(lessonMastery(false, ["a"], is)).toBe("incomplete");
  });

  it("a complete lesson never drops below Complete, whatever happens to its ideas (property)", () => {
    fc.assert(
      fc.property(
        fc.array(fc.array(fc.boolean(), { minLength: 1, maxLength: 4 }), { minLength: 1, maxLength: 20 }),
        (history) => {
          for (const mastered of history) {
            const teaches = mastered.map((_, i) => `c${i}`);
            expect(lessonMastery(true, teaches, (id) => mastered[Number(id.slice(1))])).not.toBe("incomplete");
          }
        },
      ),
      { numRuns: 500 },
    );
  });

  it("a module once every idea in it is mastered; a track only with its capstone passed as well", () => {
    const is = (id: string) => id !== "c";
    expect(groupMastered(["a", "b"], is)).toBe(true);
    expect(groupMastered(["a", "c"], is)).toBe(false);
    expect(groupMastered([], is)).toBe(false);
    expect(groupMastered(["a", "b"], is, true)).toBe(true);
    expect(groupMastered(["a", "b"], is, false)).toBe(false);
  });
});

describe("Practice from a clean lesson", () => {
  it("needs every question right first time, with at least one choice and one typed answer", () => {
    const choice = (right = true) => ({ choice: true, right });
    const typed = (right = true) => ({ choice: false, right });
    expect(cleanPractice([choice(), choice(), typed()])).toBe(true);
    expect(cleanPractice([choice(), choice(), typed(false)])).toBe(false);
    // Choices alone, or typed answers alone, are not enough.
    expect(cleanPractice([choice(), choice()])).toBe(false);
    expect(cleanPractice([typed(), typed()])).toBe(false);
    expect(cleanPractice([])).toBe(false);
  });

  it("counts right first time only at full credit", () => {
    expect(isRightFirstTime(1)).toBe(true);
    expect(isRightFirstTime(0.85)).toBe(false);
    expect(isRightFirstTime(0.5)).toBe(false);
  });
});
