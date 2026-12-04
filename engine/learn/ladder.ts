/**
 * Mastery over time, as Arnav set it: an idea is never mastered on the day
 * it is learnt. Pure, so it can be tested without a database. Axiom's
 * lib/learn/ladder.ts was modelled on this file; its recall dates are ported
 * back here, and so is its rule for when an idea is mastered, so that
 * mastered means the same in both apps.
 *
 * An idea climbs five stages:
 *
 *  1. Theory: its lesson is complete, every one of the lesson's own
 *     questions right. Dated by when the lesson was completed.
 *  2. Practice: every question on it in its lesson right first time, with at
 *     least one choice and one typed answer among them (`cleanPractice`), or
 *     the mastery model's bar (./mastery `meetsMastery`). Recorded as
 *     `masteredAt` on its progress. Learn and the capstones build on this
 *     stage, so the stricter word below never holds the learner up.
 *  3. Recall: two recalls in a row, in the recall questions that open later
 *     lessons (./review), each right first time on or after its recall date:
 *     with no hint, and in its time, as every recall question is System 1
 *     and timed. The first date is a calendar day at least three days after
 *     Practice, the second at least seven days after the first recall that
 *     counted. An answer before the date neither counts nor restarts the
 *     count; a miss on or after it restarts the count, and the next date is
 *     three days after the miss. Once Recall is passed, only a miss while the
 *     idea's spaced review is due takes it back to 0 of 2.
 *  4. Mini-capstone: the one that closes its module has passed. A pass marks
 *     every idea it closes, whichever order the stages pass in.
 *  5. Capstone: the one that closes its track has passed. This masters the
 *     track, not single ideas.
 *
 * An idea is mastered once it has passed the first four, as in Axiom. A
 * lesson is Incomplete, Complete, or Mastered once every idea it teaches is;
 * it never drops below Complete. A module is mastered once every idea in it
 * is, and a track once every idea in it is and its capstone has passed.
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

/** What the ladder needs to know about one idea. */
export type IdeaFacts = {
  /** When its lesson was completed, or null. */
  theoryAt: Date | null;
  practisedAt: Date | null;
  recall: RecallState;
  /** The mini-capstone that closes its module, or null if none is written. */
  mini: { passedAt: Date | null } | null;
  /** The capstone that closes its track, or null if none is written. */
  capstone: { passedAt: Date | null } | null;
};

export type StageId = "theory" | "practice" | "recall" | "mini" | "capstone";

export type Stage =
  /** Passed, and when. */
  | { id: StageId; state: "passed"; at: Date | null }
  /** Recall only: some way up, the next recall counting from `from`. */
  | { id: "recall"; state: "climbing"; passed: number; from: Date }
  /** Open to work on now. */
  | { id: StageId; state: "open" }
  /** Waits for an earlier stage. */
  | { id: StageId; state: "waiting" }
  /** No capstone has been written for it yet. */
  | { id: StageId; state: "unwritten" };

/** Mastered: Theory, Practice, Recall and the mini-capstone all passed. */
export function ideaMastered(f: IdeaFacts): boolean {
  return !!f.theoryAt && !!f.practisedAt && f.recall.passed >= RECALL.needed && !!f.mini?.passedAt;
}

/** When the idea became mastered: the last of its first four stages to pass. */
export function masteredAt(f: IdeaFacts): Date | null {
  if (!ideaMastered(f)) return null;
  const times = [f.theoryAt!, f.practisedAt!, f.recall.passedAt.at(-1)!, f.mini!.passedAt!];
  return new Date(Math.max(...times.map((t) => t.getTime())));
}

/** The five stages of one idea, in order. */
export function stages(f: IdeaFacts): Stage[] {
  const theory: Stage = f.theoryAt
    ? { id: "theory", state: "passed", at: f.theoryAt }
    : { id: "theory", state: "open" };
  const practice: Stage = f.practisedAt
    ? { id: "practice", state: "passed", at: f.practisedAt }
    : { id: "practice", state: f.theoryAt ? "open" : "waiting" };
  const recall: Stage =
    f.recall.passed >= RECALL.needed
      ? { id: "recall", state: "passed", at: f.recall.passedAt.at(-1) ?? null }
      : f.practisedAt && f.recall.nextFrom
        ? { id: "recall", state: "climbing", passed: f.recall.passed, from: f.recall.nextFrom }
        : { id: "recall", state: "waiting" };
  // A capstone opens once the ideas it closes have passed Practice, as Learn offers it (./engine).
  const milestone = (id: StageId, m: { passedAt: Date | null } | null): Stage =>
    !m
      ? { id, state: "unwritten" }
      : m.passedAt
        ? { id, state: "passed", at: m.passedAt }
        : { id, state: f.practisedAt ? "open" : "waiting" };
  return [theory, practice, recall, milestone("mini", f.mini), milestone("capstone", f.capstone)];
}

export type LessonMastery = "incomplete" | "complete" | "mastered";

/**
 * A lesson's state from its own questions and the ideas it teaches, never
 * from how its recall questions went: Incomplete until it is Complete, and
 * Mastered while every idea it teaches is. Once Complete it never drops
 * below Complete.
 */
export function lessonMastery(
  completed: boolean,
  teaches: string[],
  mastered: (conceptId: string) => boolean,
): LessonMastery {
  if (!completed) return "incomplete";
  return teaches.length > 0 && teaches.every(mastered) ? "mastered" : "complete";
}

/**
 * A module, or a track with its capstone: every idea in it mastered, and the
 * capstone passed. A module's mini-capstone is already in each idea's
 * mastery.
 */
export function groupMastered(
  ideas: string[],
  mastered: (conceptId: string) => boolean,
  capstonePassed = true,
): boolean {
  return ideas.length > 0 && ideas.every(mastered) && capstonePassed;
}
