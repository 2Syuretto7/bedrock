/**
 * Where the learner stands with a capstone, worked out from its drafts, as
 * in Axiom. Pure, so Learn's snapshot and the capstone page share it, and
 * it is tested without a database.
 */
import type { capstoneSubmissions } from "@/db/schema";
import type { CapstoneStanding } from "@/engine/learn/engine";
import type { PartGrade } from "./grade";
import { MAX_SUBMISSIONS, REST_DAYS } from "./grade";

const DAY = 86_400_000;

/** A submission still marked as grading after this long has stalled, and may be graded again. */
export const STALLED_AFTER_MS = 15 * 60 * 1000;

export type Answers = Record<string, string>;

/** What capstone_submissions.feedback holds: grades by part as they arrive, then the verdict. */
export type StoredFeedback = {
  graderVersion?: string;
  parts?: Record<string, PartGrade>;
  passed?: boolean;
  score?: number;
  /** Why the last grading could not finish, until a fresh one starts. */
  error?: string;
};

export type Submission = {
  id: string;
  draft: number;
  status: "draft" | "submitted" | "graded";
  answers: Answers;
  feedback: StoredFeedback;
  createdAt: Date;
  submittedAt: Date | null;
  gradedAt: Date | null;
};

type Row = typeof capstoneSubmissions.$inferSelect;

/** The answers in a row; anything unreadable counts as nothing written. */
function readAnswers(value: unknown): Answers {
  if (!value || typeof value !== "object") return {};
  return Object.fromEntries(
    Object.entries(value as Record<string, unknown>).filter((e): e is [string, string] => typeof e[1] === "string"),
  );
}

export const toSubmission = (r: Row): Submission => ({
  id: String(r.id),
  draft: r.draft,
  status: r.status,
  answers: readAnswers(r.answers),
  feedback: (r.feedback ?? {}) as StoredFeedback,
  createdAt: r.createdAt,
  submittedAt: r.submittedAt,
  gradedAt: r.gradedAt,
});

/**
 * - new: nothing written yet;
 * - writing: a draft is open;
 * - grading: submitted, and the grade is on its way;
 * - stalled: grading stopped short, and can be started again;
 * - revise: graded, short of a pass, with a revision left (or a fresh round open);
 * - resting: the round is used up, and a fresh one opens on restUntil;
 * - passed: done, and in the Portfolio.
 */
export type CapstoneStatus = "new" | "writing" | "grading" | "stalled" | "revise" | "resting" | "passed";

export type CapstoneState = {
  status: CapstoneStatus;
  /** The latest draft, if any. */
  current: Submission | null;
  /** The latest graded submission, if any. */
  lastGraded: Submission | null;
  /** Submissions made in the current round, from 0 to three. */
  submittedThisRound: number;
  /** Submissions the current round still allows, the one being written included. */
  submissionsLeft: number;
  restUntil: Date | null;
};

/** Position of a draft in its round: 1, 2 or 3. */
const inRound = (draft: number) => ((draft - 1) % MAX_SUBMISSIONS) + 1;

export function stateOf(rows: Submission[], now: Date): CapstoneState {
  const sorted = [...rows].sort((a, b) => a.draft - b.draft);
  const current = sorted.at(-1) ?? null;
  const lastGraded = [...sorted].reverse().find((r) => r.status === "graded") ?? null;
  const base = { current, lastGraded, restUntil: null as Date | null };
  if (!current) return { ...base, status: "new", submittedThisRound: 0, submissionsLeft: MAX_SUBMISSIONS };
  const position = inRound(current.draft);
  if (sorted.some((r) => r.status === "graded" && r.feedback.passed)) {
    return { ...base, status: "passed", submittedThisRound: position, submissionsLeft: 0 };
  }
  if (current.status === "draft") {
    return {
      ...base,
      status: "writing",
      submittedThisRound: position - 1,
      submissionsLeft: MAX_SUBMISSIONS - position + 1,
    };
  }
  if (current.status === "submitted") {
    const stalled =
      !!current.feedback.error ||
      now.getTime() - (current.submittedAt ?? current.createdAt).getTime() > STALLED_AFTER_MS;
    return {
      ...base,
      status: stalled ? "stalled" : "grading",
      submittedThisRound: position,
      submissionsLeft: MAX_SUBMISSIONS - position,
    };
  }
  if (position < MAX_SUBMISSIONS) {
    return { ...base, status: "revise", submittedThisRound: position, submissionsLeft: MAX_SUBMISSIONS - position };
  }
  const restUntil = new Date((current.gradedAt ?? now).getTime() + REST_DAYS * DAY);
  return restUntil.getTime() > now.getTime()
    ? { ...base, status: "resting", restUntil, submittedThisRound: position, submissionsLeft: 0 }
    : { ...base, status: "revise", restUntil: null, submittedThisRound: 0, submissionsLeft: MAX_SUBMISSIONS };
}

/** What Learn needs to know of each capstone the learner has begun (engine/learn/engine.ts). */
export function standingsOf(rows: Row[], now: Date): Map<string, CapstoneStanding> {
  const by = new Map<string, Submission[]>();
  for (const r of rows) by.set(r.capstoneId, [...(by.get(r.capstoneId) ?? []), toSubmission(r)]);
  return new Map(
    [...by].map(([id, subs]) => {
      const state = stateOf(subs, now);
      const passing = subs
        .filter((r) => r.status === "graded" && r.feedback.passed)
        .sort((a, b) => a.draft - b.draft)[0];
      return [
        id,
        {
          started: true,
          passed: state.status === "passed",
          passedAt: passing ? (passing.gradedAt ?? passing.createdAt) : null,
          waiting: state.status === "grading",
          restUntil: state.status === "resting" ? state.restUntil : null,
        },
      ];
    }),
  );
}
