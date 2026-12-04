/**
 * What a timed question says about its time: the clock gives the first
 * answer's time, the one that counts, and a right answer's note gives the
 * time of that answer, from Start, never an earlier wrong one's.
 */
import { describe, expect, it } from "vitest";
import { TIMING } from "@/engine/learn/mastery";
import { clockLine, timeWords, timingNote } from "@/components/practice/timing-words";

describe("a timed question's clock", () => {
  it("counts down from Start, then says time is up, in Axiom's words", () => {
    expect(clockLine(45, null, null)).toBe("Quick · 45 s");
    expect(clockLine(90, null, null)).toBe("Quick · 1 min 30 s");
    expect(clockLine(45, 12_300, null)).toBe("Quick · 33 s left");
    expect(clockLine(90, 10_000, null)).toBe("Quick · 1 min 20 s left");
    expect(clockLine(45, 50_000, null)).toBe("Time is up: a right answer now counts half");
    expect(clockLine(45, 45_000 + 5 * 60_000, null)).toBe("Time is up: a right answer now counts half");
  });

  it("stops at the first answer, and says when that answer was not right", () => {
    expect(clockLine(45, 9_000, { ms: 9_000, right: true })).toBe("Quick · answered in 9 s");
    expect(clockLine(45, 50_000, { ms: 45_000 + TIMING.graceMs + 3_000, right: true })).toBe("Quick · 50 s, over 45 s");
    expect(clockLine(90, 99_000, { ms: 90_000 + TIMING.graceMs + 7_000, right: true })).toBe(
      "Quick · 1 min 39 s, over 1 min 30 s",
    );
    // Wrong first: the time is the first answer's, and says so, so a right answer after it is never read as taking it.
    expect(clockLine(45, 17_000, { ms: 17_000, right: false })).toBe("Quick · first answer in 17 s");
    expect(clockLine(45, 17_000, { ms: 5 * 60_000, right: false })).toBe("Quick · first answer in 5 min");
  });
});

describe("the note under a right answer", () => {
  const timing = { seconds: 45, over: false, attempt: 1, counts: true };

  it("gives a first answer's time, and what it counts for, in Axiom's words", () => {
    expect(timingNote({ ...timing, ms: 9_000 })).toBe("Right in 9 s.");
    expect(timingNote({ ...timing, ms: 5 * 60_000 + 4_000, over: true })).toBe(
      "Right in 5 min 4 s, over the 45 s, so it counts half.",
    );
    expect(timingNote({ ...timing, seconds: 90, ms: 100_000, over: true })).toBe(
      "Right in 1 min 40 s, over the 1 min 30 s, so it counts half.",
    );
  });

  it("gives a right answer after a wrong one its own time from Start, and says it does not count", () => {
    expect(timingNote({ ...timing, ms: 31_000, attempt: 2, counts: false })).toBe(
      "Right at the second attempt, 31 s after Start. Only a first answer counts towards mastery, so this one does not.",
    );
    expect(timingNote({ ...timing, ms: 6 * 60_000, over: true, attempt: 3, counts: false })).toBe(
      "Right at the third attempt, 6 min after Start. Only a first answer counts towards mastery, so this one does not.",
    );
    expect(timingNote({ ...timing, ms: 90_000, attempt: 12, counts: false })).toMatch(
      /^Right at attempt 12, 1 min 30 s after Start\./,
    );
    for (const attempt of [2, 3, 4, 12]) {
      const note = timingNote({ ...timing, ms: 31_000, attempt, counts: false });
      expect(note).not.toMatch(/^Right in/);
      expect(note).not.toContain("counts half");
    }
  });

  it("says a fresh question after a shown solution does not count, even over its time", () => {
    for (const over of [false, true]) {
      expect(timingNote({ ...timing, ms: 12_000, over, counts: false })).toBe(
        "Right in 12 s. It takes the place of a question whose solution was shown, so it does not count towards mastery.",
      );
    }
  });

  it("puts a time in words", () => {
    expect(timeWords(400)).toBe("0 s");
    expect(timeWords(59_400)).toBe("59 s");
    expect(timeWords(60_000)).toBe("1 min");
    expect(timeWords(125_000)).toBe("2 min 5 s");
    expect(timeWords(3 * 60 * 60_000)).toBe("over an hour");
  });
});
