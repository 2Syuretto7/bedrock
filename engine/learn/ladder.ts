/**
 * Mastery over time, as Arnav set it: an idea is never mastered on the day
 * it is learnt. Pure, so it can be tested without a database. Axiom's
 * lib/learn/ladder.ts was modelled on this file; its recall dates are ported
 * back here.
 *
 * An idea climbs five stages, the first three its own and the last two its
 * module's and its track's:
 *
 *  1. Theory: its lesson is complete, every one of the lesson's own
 *     questions right.
 *  2. Practice: every question on it in its lesson right first time, with at
 *     least one choice and one typed answer among them (`cleanPractice`), or
 *     the mastery model's bar (./mastery `meetsMastery`). Recorded as
 *     `masteredAt` on its progress. Learn builds on this stage, so the
 *     stricter word below never holds the learner up.
 *  3. Recall: two recalls in a row, in the recall questions that open later
 *     lessons (./review), each right first time on or after its recall date:
 *     with no hint, and in its time, as every recall question is System 1
 *     and timed. The first date is a calendar day at least three days after
 *     Practice, the second at least seven days after the first recall that
 *     counted. An answer before the date neither counts nor restarts the
 *     count; a miss on or after it restarts the count, and the next date is
 *     three days after the miss. Once Recall is passed, only a miss while the
 *     idea's spaced review is due takes it back to 0 of 2.
 *  4. Mini-capstone: the one that closes its module has passed.
 *  5. Capstone: the one that closes its track has passed.
 *
 * An idea is mastered once it passes Theory, Practice and Recall. A lesson
 * is incomplete until every one of its own questions is right, complete once
 * they are, and mastered once every idea it teaches is. A module is mastered
 * once every idea in it is and its mini-capstone has passed, and a track
 * once every idea in it is and its capstone has passed.
 *
 * Days are the learner's calendar days, so a recall three days on counts
 * whatever the hour.
 */
import { localDay, dayBegins } from "./time";

export const RECALL = {
  /** Spaced recalls in a row that pass the stage. */
  needed: 2,
  /** Days from Practice, or from a miss, to the next recall date. */
  firstAfterDays: 3,
  /** Days from one recall that counts to the next recall date. */
  nextAfterDays: 7,
} as const;

/**
 * Right first time: the first answer right, with no hint, and a timed one
 * (System 1, a choice or a short answer) inside its time. The credited score
 * is 1 exactly then.
 */
export const isRightFirstTime = (firstScore: number) => firstScore >= 1 - 1e-3;

/** One recall question on an idea, as first answered. */
export type RecallAnswer = {
  at: Date;
  /** Right first time, with no hint and in its time. */
  right: boolean;
  /** The idea's spaced review was due when it was answered: past Practice, its memory down to 90 per cent. */
  due: boolean;
};

export type RecallState = {
  /** Spaced recalls in a row so far, from 0 to RECALL.needed. */
  passed: number;
  /** When each of them was, oldest first. */
  passedAt: Date[];
  /** The next recall date, once Practice is passed and while Recall is not. */
  nextFrom: Date | null;
  /** When a miss while the review was due last took a passed Recall away, until it is won back. */
  lostAt: Date | null;
};

const NONE: RecallState = { passed: 0, passedAt: [], nextFrom: null, lostAt: null };

/**
 * Replays the recall questions answered on an idea since Practice, oldest
 * first. Answers before Practice only ever moved ability, so they are left
 * out.
 */
export function recallState(practisedAt: Date | null, answers: RecallAnswer[], timeZone: string): RecallState {
  if (!practisedAt) return NONE;
  let passedAt: Date[] = [];
  let lostAt: Date | null = null;
  // The day the next recall date is counted from: Practice, the last recall that counted, or a miss.
  let from = localDay(practisedAt, timeZone);
  const sorted = answers.filter((a) => a.at >= practisedAt).sort((a, b) => a.at.getTime() - b.at.getTime());
  for (const answer of sorted) {
    const day = localDay(answer.at, timeZone);
    if (passedAt.length >= RECALL.needed) {
      // Past Recall: a miss while the review is due takes it away; anything else only moves memory.
      if (!answer.right && answer.due) {
        passedAt = [];
        lostAt = answer.at;
        from = day;
      }
      continue;
    }
    const gap = passedAt.length === 0 ? RECALL.firstAfterDays : RECALL.nextAfterDays;
    // Before the recall date, an answer is practice only: it neither counts nor restarts the count.
    if (day < from + gap) continue;
    if (answer.right) {
      passedAt = [...passedAt, answer.at];
      if (passedAt.length >= RECALL.needed) lostAt = null;
    } else {
      passedAt = [];
    }
    from = day;
  }
  const passed = passedAt.length;
  const gap = passed === 0 ? RECALL.firstAfterDays : RECALL.nextAfterDays;
  return {
    passed,
    passedAt,
    nextFrom: passed >= RECALL.needed ? null : dayBegins(from + gap, timeZone),
    lostAt,
  };
}

/** The recall date has come: Practice passed, Recall not, and its next recall date reached. */
export const windowOpen = (recall: RecallState, now: Date) =>
  recall.passed < RECALL.needed && !!recall.nextFrom && recall.nextFrom.getTime() <= now.getTime();

/**
 * The clean-lesson route to Practice: every question on the idea in its
 * lesson right first time, with at least one choice and one typed answer
 * (a short answer, a proof or a program) among them. `answers` are the
 * idea's own questions as first served in the lesson.
 */
export function cleanPractice(answers: Array<{ choice: boolean; right: boolean }>): boolean {
  return answers.some((a) => a.choice) && answers.some((a) => !a.choice) && answers.every((a) => a.right);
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
