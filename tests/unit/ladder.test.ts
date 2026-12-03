import { describe, expect, it } from "vitest";
import { firstSpacedRecall, isMastered, ladder, RECALL_AFTER_DAYS } from "@/engine/learn/ladder";
import { dueAt, firstMemory, freshProgress, type ConceptProgress } from "@/engine/learn/mastery";

const DAY = 86_400_000;
const practised = new Date("2026-12-01T09:00:00Z");
const later = (days: number) => new Date(practised.getTime() + days * DAY);
const practisedProgress: ConceptProgress = { ...freshProgress(), masteredAt: practised, memory: firstMemory(3, practised) };

describe("the mastery ladder", () => {
  it("counts only a recall right first time, at least three days after Practice", () => {
    expect(RECALL_AFTER_DAYS).toBe(3);
    expect(firstSpacedRecall(null, [{ at: later(5), right: true }])).toBeNull();
    expect(firstSpacedRecall(practised, [{ at: later(1), right: true }])).toBeNull();
    expect(firstSpacedRecall(practised, [{ at: later(4), right: false }])).toBeNull();
    expect(
      firstSpacedRecall(practised, [
        { at: later(6), right: true },
        { at: later(1), right: true },
        { at: later(4), right: true },
      ]),
    ).toEqual(later(4));
  });

  it("calls an idea mastered only once Practice and Recall have both passed", () => {
    expect(isMastered(undefined, null)).toBe(false);
    expect(isMastered(practisedProgress, null)).toBe(false);
    expect(isMastered(freshProgress(), later(4))).toBe(false);
    expect(isMastered(practisedProgress, later(4))).toBe(true);
  });

  it("walks a new idea up the five stages", () => {
    const none = { mini: { passedAt: null }, capstone: null };
    const states = (stages: ReturnType<typeof ladder>) => stages.map((s) => s.state);

    expect(states(ladder({ progress: undefined, taught: false, recalledAt: null, ...none }))).toEqual([
      "open",
      "waiting",
      "waiting",
      "waiting",
      "unwritten",
    ]);
    expect(states(ladder({ progress: freshProgress(), taught: true, recalledAt: null, ...none }))).toEqual([
      "passed",
      "open",
      "waiting",
      "waiting",
      "unwritten",
    ]);

    const awaiting = ladder({ progress: practisedProgress, taught: true, recalledAt: null, ...none });
    expect(states(awaiting)).toEqual(["passed", "passed", "due", "open", "unwritten"]);
    // Recall falls due when FSRS schedules the first review, never sooner than three days.
    expect(awaiting[2]).toEqual({ id: "recall", state: "due", at: dueAt(practisedProgress.memory!) });
    expect(dueAt(practisedProgress.memory!).getTime()).toBeGreaterThanOrEqual(later(3).getTime());

    const full = ladder({
      progress: practisedProgress,
      taught: true,
      recalledAt: later(4),
      mini: { passedAt: later(5) },
      capstone: { passedAt: later(60) },
    });
    expect(full.map((s) => s.state)).toEqual(["passed", "passed", "passed", "passed", "passed"]);
    expect(full.map((s) => (s.state === "passed" ? s.at : undefined))).toEqual([null, practised, later(4), later(5), later(60)]);
  });

  it("counts Theory passed for an idea practised before its lesson was marked complete", () => {
    const [theory] = ladder({ progress: practisedProgress, taught: false, recalledAt: null, mini: null, capstone: null });
    expect(theory.state).toBe("passed");
  });
});
