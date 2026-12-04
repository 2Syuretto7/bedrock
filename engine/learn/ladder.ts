/**
 * Mastery over time, as Arnav set it: an idea is never mastered on the day
 * it is learnt. Pure, so it can be tested without a database.
 *
 * An idea climbs five stages, the first three its own and the last two its
 * module's and its track's:
 *
 *  1. Theory: its lesson is complete, every question in it right.
 *  2. Practice: the mastery model's bar (./mastery `meetsMastery`), or every
 *     question on it in its lesson right first time. Recorded as
 *     `masteredAt` on its progress. Learn builds on this stage, so the
 *     stricter word below never holds the learner up.
 *  3. Recall: two spaced recalls in a row, in the review questions that open
 *     later lessons (./review). The first counts on a day at least three days
 *     after Practice, the second on a day at least a week after the first.
 *     Each must be right first time, with no hint, and in its time, as every
 *     review question is System 1 and timed. A recall missed restarts the
 *     count from the day of the miss.
 *  4. Mini-capstone: the one that closes its module has passed.
 *  5. Capstone: the one that closes its track has passed.
 *
 * An idea is mastered once it passes Theory, Practice and Recall. A lesson
 * is incomplete until every question in it is right, complete once they
 * are, and mastered once every idea it teaches is. A module is mastered
 * once every idea in it is and its mini-capstone has passed, and a track
 * once every idea in it is and its capstone has passed.
 *
 * Days are the learner's calendar days, so a recall three days on counts
 * whatever the hour.
 */
import { localDay, dayBegins } from "./time";

export const RECALL = {
  /** Spaced recalls in a row that master an idea. */
  needed: 2,
  /** Days from Practice, or from a missed recall, to the first recall that counts. */
  firstAfterDays: 3,
  /** Days from one recall that counts to the next. */
  nextAfterDays: 7,
} as const;

/** One review question on an idea: when it was first answered, and whether right first time and in time. */
export type RecallAnswer = { at: Date; right: boolean };

export type RecallState = {
  /** Spaced recalls in a row so far, from 0 to RECALL.needed. */
  passed: number;
  /** When each of them was, oldest first. */
  passedAt: Date[];
  /** The day the next recall can count from, once Practice is passed and Recall is not. */
  nextFrom: Date | null;
};

const NONE: RecallState = { passed: 0, passedAt: [], nextFrom: null };

/**
 * Replays the review questions answered on an idea since Practice: each
 * right one far enough after the last that counted (or after Practice, or a
 * miss) adds one; a wrong one, or one right only after a hint or out of
 * time, starts the count again. Once mastered, a miss takes mastery away
 * until two more spaced recalls bring it back.
 */
export function recallState(practisedAt: Date | null, answers: RecallAnswer[], timeZone: string): RecallState {
  if (!practisedAt) return NONE;
  let passedAt: Date[] = [];
  let from = localDay(practisedAt, timeZone);
  const sorted = answers.filter((a) => a.at >= practisedAt).sort((a, b) => a.at.getTime() - b.at.getTime());
  for (const answer of sorted) {
    const day = localDay(answer.at, timeZone);
    if (!answer.right) {
      passedAt = [];
      from = day;
      continue;
    }
    if (passedAt.length >= RECALL.needed) continue;
    const gap = passedAt.length === 0 ? RECALL.firstAfterDays : RECALL.nextAfterDays;
    if (day >= from + gap) {
      passedAt = [...passedAt, answer.at];
      from = day;
    }
  }
  const passed = passedAt.length;
  const gap = passed === 0 ? RECALL.firstAfterDays : RECALL.nextAfterDays;
  return { passed, passedAt, nextFrom: passed >= RECALL.needed ? null : dayBegins(from + gap, timeZone) };
}

/** Mastered over time: Theory, Practice and two spaced recalls in a row. */
export function ideaMastered(taught: boolean, practisedAt: Date | null, recall: RecallState): boolean {
  return taught && practisedAt !== null && recall.passed >= RECALL.needed;
}

export type LessonMastery = "incomplete" | "complete" | "mastered";

/**
 * A lesson's state: incomplete until every question in it is right
 * (`completed`), then complete, and mastered once every idea it teaches is.
 * Mastered is always complete as well; complete is not always mastered.
 */
export function lessonMastery(
  completed: boolean,
  teaches: string[],
  mastered: (conceptId: string) => boolean,
): LessonMastery {
  if (!completed) return "incomplete";
  return teaches.length > 0 && teaches.every(mastered) ? "mastered" : "complete";
}

/** A module or a track: every idea in it mastered, and the capstone that closes it passed. */
export function groupMastered(
  ideas: string[],
  mastered: (conceptId: string) => boolean,
  capstonePassed: boolean,
): boolean {
  return ideas.length > 0 && ideas.every(mastered) && capstonePassed;
}

export type StageId = "theory" | "practice" | "recall" | "mini" | "capstone";

export type Stage =
  /** Passed, and when, if known. */
  | { id: StageId; state: "passed"; at: Date | null }
  /** Recall only: some way up, the next recall counting from `from`. */
  | { id: "recall"; state: "climbing"; passed: number; from: Date }
  /** Open to work on now. */
  | { id: StageId; state: "open" }
  /** Waits for an earlier stage. */
  | { id: StageId; state: "waiting" }
  /** No capstone has been written for it yet. */
  | { id: StageId; state: "unwritten" };

export type LadderInput = {
  /** The idea's lesson is complete. */
  taught: boolean;
  practisedAt: Date | null;
  recall: RecallState;
  /** The mini-capstone that closes the idea's module, or null if none is written. */
  mini: { passedAt: Date | null } | null;
  /** The capstone that closes the idea's track, or null if none is written. */
  capstone: { passedAt: Date | null } | null;
};

/** The five stages of one idea, in order. */
export function ladder({ taught, practisedAt, recall, mini, capstone }: LadderInput): Stage[] {
  const theory: Stage = taught ? { id: "theory", state: "passed", at: null } : { id: "theory", state: "open" };
  const practice: Stage = practisedAt
    ? { id: "practice", state: "passed", at: practisedAt }
    : { id: "practice", state: taught ? "open" : "waiting" };
  const recallStage: Stage =
    recall.passed >= RECALL.needed
      ? { id: "recall", state: "passed", at: recall.passedAt.at(-1) ?? null }
      : practisedAt && recall.nextFrom
        ? { id: "recall", state: "climbing", passed: recall.passed, from: recall.nextFrom }
        : { id: "recall", state: "waiting" };
  // A capstone opens once its ideas pass Practice, as Learn offers it (./engine).
  const milestone = (id: StageId, m: { passedAt: Date | null } | null): Stage =>
    !m
      ? { id, state: "unwritten" }
      : m.passedAt
        ? { id, state: "passed", at: m.passedAt }
        : { id, state: practisedAt ? "open" : "waiting" };
  return [theory, practice, recallStage, milestone("mini", mini), milestone("capstone", capstone)];
}
