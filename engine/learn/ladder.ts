/**
 * The mastery ladder: five stages, the first three on each idea and the last
 * two on its module and its track. Pure, so it can be tested without a
 * database.
 *
 *  1. Theory: the idea's lesson is complete, every question on it answered.
 *  2. Practice: the mastery model's bar (./mastery `meetsMastery`), or every
 *     question on the idea in its lesson right first time. Recorded as
 *     `masteredAt` on the idea's progress, and what Learn builds on.
 *  3. Recall: a review question on the idea answered right first time at
 *     least `RECALL_AFTER_DAYS` after Practice passed, in the three review
 *     questions that open later lessons (./review).
 *  4. Mini-capstone: the one that closes the idea's module has passed.
 *  5. Capstone: the one that closes the idea's track has passed.
 *
 * An idea is mastered once it passes Theory, Practice and Recall. Learn's
 * choices stay on Practice, so the stricter word never slows the learner.
 */
import { dueAt, type ConceptProgress } from "./mastery";

/** The shortest gap between Practice and a recall that counts: FSRS's first review falls due about then. */
export const RECALL_AFTER_DAYS = 3;
const DAY = 86_400_000;

export type StageId = "theory" | "practice" | "recall" | "mini" | "capstone";

export type Stage =
  /** Passed, when known. */
  | { id: StageId; state: "passed"; at: Date | null }
  /** Recall only: the first recall that can count falls due then. */
  | { id: StageId; state: "due"; at: Date }
  /** Open to work on now. */
  | { id: StageId; state: "open" }
  /** Waits for an earlier stage. */
  | { id: StageId; state: "waiting" }
  /** No capstone has been written for it yet. */
  | { id: StageId; state: "unwritten" };

/** One answer to a review question on an idea: when it was first answered, and whether right first time. */
export type RecallAnswer = { at: Date; right: boolean };

/** The first recall that passes the stage: right first time, far enough after Practice. */
export function firstSpacedRecall(practisedAt: Date | null, answers: RecallAnswer[]): Date | null {
  if (!practisedAt) return null;
  const from = practisedAt.getTime() + RECALL_AFTER_DAYS * DAY;
  const passing = answers.filter((a) => a.right && a.at.getTime() >= from).map((a) => a.at.getTime());
  return passing.length > 0 ? new Date(Math.min(...passing)) : null;
}

/** Mastered: Theory, Practice and Recall all passed. */
export const isMastered = (p: ConceptProgress | undefined, recalledAt: Date | null): boolean =>
  !!p?.masteredAt && recalledAt !== null;

export type LadderInput = {
  progress: ConceptProgress | undefined;
  /** The idea's lesson is complete. */
  taught: boolean;
  recalledAt: Date | null;
  /** The mini-capstone closing the idea's module, or null if none is written. */
  mini: { passedAt: Date | null } | null;
  /** The capstone closing the idea's track, or null if none is written. */
  capstone: { passedAt: Date | null } | null;
};

export function ladder({ progress: p, taught, recalledAt, mini, capstone }: LadderInput): Stage[] {
  const practisedAt = p?.masteredAt ?? null;
  const theory: Stage = taught || practisedAt ? { id: "theory", state: "passed", at: null } : { id: "theory", state: "open" };
  const practice: Stage = practisedAt
    ? { id: "practice", state: "passed", at: practisedAt }
    : { id: "practice", state: theory.state === "passed" ? "open" : "waiting" };
  let recall: Stage;
  if (recalledAt) recall = { id: "recall", state: "passed", at: recalledAt };
  else if (practisedAt) {
    const earliest = practisedAt.getTime() + RECALL_AFTER_DAYS * DAY;
    const scheduled = p?.memory ? dueAt(p.memory).getTime() : earliest;
    recall = { id: "recall", state: "due", at: new Date(Math.max(earliest, scheduled)) };
  } else recall = { id: "recall", state: "waiting" };

  const milestone = (id: StageId, m: { passedAt: Date | null } | null): Stage =>
    !m
      ? { id, state: "unwritten" }
      : m.passedAt
        ? { id, state: "passed", at: m.passedAt }
        : { id, state: practisedAt ? "open" : "waiting" };
  return [theory, practice, recall, milestone("mini", mini), milestone("capstone", capstone)];
}
