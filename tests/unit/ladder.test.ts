import { describe, expect, it } from "vitest";
import {
  groupMastered,
  ideaMastered,
  ladder,
  lessonMastery,
  recallState,
  RECALL,
  type RecallAnswer,
} from "@/engine/learn/ladder";
import { dayBegins, localDay } from "@/engine/learn/time";

const DAY = 86_400_000;
const TZ = "Asia/Kolkata";
/** Practice passed at 10 pm in India on 1 December. */
const practised = new Date("2026-12-01T16:30:00Z");
/** An instant on the learner's day `n` days after Practice, at a given hour in India. */
const on = (n: number, hour = 10) => new Date(Date.UTC(2026, 11, 1 + n, hour - 6, 30));
const right = (at: Date): RecallAnswer => ({ at, right: true });
const wrong = (at: Date): RecallAnswer => ({ at, right: false });

describe("spaced recall", () => {
  it("needs two recalls, the first three days after Practice and the next a week after that", () => {
    expect(RECALL).toMatchObject({ needed: 2, firstAfterDays: 3, nextAfterDays: 7 });
    expect(recallState(practised, [], TZ)).toEqual({
      passed: 0,
      passedAt: [],
      nextFrom: dayBegins(localDay(practised, TZ) + 3, TZ),
    });
    const one = recallState(practised, [right(on(3))], TZ);
    expect(one.passed).toBe(1);
    expect(one.nextFrom).toEqual(dayBegins(localDay(on(10), TZ), TZ));
    const two = recallState(practised, [right(on(3)), right(on(10))], TZ);
    expect(two).toEqual({ passed: 2, passedAt: [on(3), on(10)], nextFrom: null });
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

  it("starts the count again on a miss, from the day of the miss", () => {
    const state = recallState(practised, [right(on(3)), wrong(on(5)), right(on(7)), right(on(8))], TZ);
    expect(state.passedAt).toEqual([on(8)]);
    // A miss too early to count still restarts it.
    expect(recallState(practised, [wrong(on(1)), right(on(3))], TZ).passed).toBe(0);
    expect(recallState(practised, [wrong(on(1)), right(on(4))], TZ).passed).toBe(1);
  });

  it("takes mastery away on a miss, until two more spaced recalls bring it back", () => {
    const answers = [right(on(3)), right(on(10)), wrong(on(30))];
    expect(recallState(practised, answers, TZ)).toMatchObject({ passed: 0 });
    expect(recallState(practised, [...answers, right(on(33)), right(on(40))], TZ)).toMatchObject({ passed: 2 });
    // Right answers once mastered change nothing.
    expect(recallState(practised, [right(on(3)), right(on(10)), right(on(12))], TZ).passedAt).toEqual([on(3), on(10)]);
  });

  it("ignores answers before Practice, and has nothing before it", () => {
    expect(recallState(null, [right(on(3))], TZ)).toEqual({ passed: 0, passedAt: [], nextFrom: null });
    expect(recallState(practised, [wrong(on(-1)), right(on(3))], TZ).passed).toBe(1);
  });

  it("reads the answers in the order they were given, whatever order they arrive in", () => {
    expect(recallState(practised, [right(on(10)), right(on(3))], TZ).passedAt).toEqual([on(3), on(10)]);
  });
});

describe("mastered over time", () => {
  const two = { passed: 2, passedAt: [on(3), on(10)], nextFrom: null };
  const one = { passed: 1, passedAt: [on(3)], nextFrom: on(10) };

  it("an idea: Theory, Practice and Recall all passed", () => {
    expect(ideaMastered(true, practised, two)).toBe(true);
    expect(ideaMastered(true, practised, one)).toBe(false);
    expect(ideaMastered(false, practised, two)).toBe(false);
    expect(ideaMastered(true, null, two)).toBe(false);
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

  it("a module or track: every idea mastered and its capstone passed", () => {
    const is = (id: string) => id !== "c";
    expect(groupMastered(["a", "b"], is, true)).toBe(true);
    expect(groupMastered(["a", "b"], is, false)).toBe(false);
    expect(groupMastered(["a", "c"], is, true)).toBe(false);
    expect(groupMastered([], is, true)).toBe(false);
  });

  it("the ladder passes each stage in turn", () => {
    const stages = ladder({
      taught: true,
      practisedAt: practised,
      recall: two,
      mini: { passedAt: on(20) },
      capstone: null,
    });
    expect(stages).toEqual([
      { id: "theory", state: "passed", at: null },
      { id: "practice", state: "passed", at: practised },
      { id: "recall", state: "passed", at: on(10) },
      { id: "mini", state: "passed", at: on(20) },
      { id: "capstone", state: "unwritten" },
    ]);
    const fresh = ladder({
      taught: true,
      practisedAt: null,
      recall: recallState(null, [], TZ),
      mini: { passedAt: null },
      capstone: null,
    });
    expect(fresh.map((s) => s.state)).toEqual(["passed", "open", "waiting", "waiting", "unwritten"]);
  });
});
