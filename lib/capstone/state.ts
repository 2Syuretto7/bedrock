/**
 * Where the learner stands with a capstone, worked out from its drafts, as
 * in Axiom. Pure, so Learn's snapshot and the capstone page share it, and
 * it is tested without a database.
 */
import { EARLIER_CLOSES } from "@/content/capstones/earlier-closes";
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
  /** The ideas the capstone closed when this was graded: a pass marks these. */
  closes?: string[];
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
  /**
   * When an earlier pass was graded, if the capstone has gained ideas since:
   * it is open again for them, and these are the ideas it has gained.
   */
  passedBefore: { at: Date; gained: string[] } | null;
  /** The last draft's number, of every round: a fresh draft takes the next. */
  lastDraft: number;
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

/** Position of a draft in its round, counted from a draft before the first: 1, 2 or 3. */
const inRound = (draft: number, from = 0) => ((draft - from - 1) % MAX_SUBMISSIONS) + 1;

const passing = (r: Submission) => r.status === "graded" && !!r.feedback.passed;

/**
 * The ideas a pass marks: those its capstone closed when it was graded, as
 * the verdict records them, or for a pass graded before verdicts recorded
 * them, as the capstone stood then (content/capstones/earlier-closes.ts).
 */
export function creditOf(sub: Submission, capstoneId: string, closes: readonly string[]): readonly string[] {
  return sub.feedback.closes ?? EARLIER_CLOSES[capstoneId] ?? closes;
}

/** Each idea the passes mark, with when it was first passed. */
export function creditsOf(rows: Submission[], capstoneId: string, closes: readonly string[]): Map<string, Date> {
  const credited = new Map<string, Date>();
  for (const r of [...rows].filter(passing).sort((a, b) => a.draft - b.draft)) {
    const at = r.gradedAt ?? r.createdAt;
    for (const id of creditOf(r, capstoneId, closes)) if (!credited.has(id)) credited.set(id, at);
  }
  return credited;
}

/**
 * Where the learner stands with a capstone. Passed once a pass marks every
 * idea it closes now. One passed before it gained ideas, when its module
 * was written again with more in it, is open again for them: a fresh start,
 * with rounds counted from after that pass.
 */
export function stateOf(
  rows: Submission[],
  now: Date,
  capstone?: { id: string; closes: readonly string[] },
): CapstoneState {
  const sorted = [...rows].sort((a, b) => a.draft - b.draft);
  const lastDraft = sorted.at(-1)?.draft ?? 0;
  const passes = sorted.filter(passing);
  const credited = capstone ? creditsOf(sorted, capstone.id, capstone.closes) : null;
  const gained = capstone && credited ? capstone.closes.filter((id) => !credited.has(id)) : [];
  const lastPass = passes.at(-1);
  if (lastPass && gained.length === 0) {
    const position = inRound(sorted.at(-1)!.draft);
    return {
      status: "passed",
      current: sorted.at(-1)!,
      lastGraded: [...sorted].reverse().find((r) => r.status === "graded") ?? null,
      restUntil: null,
      passedBefore: null,
      lastDraft,
      submittedThisRound: position,
      submissionsLeft: 0,
    };
  }
  // Open again after a pass: only what came after it counts.
  const from = lastPass ? lastPass.draft : 0;
  const since = sorted.filter((r) => r.draft > from);
  const current = since.at(-1) ?? null;
  const lastGraded = [...since].reverse().find((r) => r.status === "graded") ?? null;
  const base = {
    current,
    lastGraded,
    restUntil: null as Date | null,
    passedBefore: lastPass ? { at: lastPass.gradedAt ?? lastPass.createdAt, gained } : null,
    lastDraft,
  };
  if (!current) return { ...base, status: "new", submittedThisRound: 0, submissionsLeft: MAX_SUBMISSIONS };
  const position = inRound(current.draft, from);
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
export function standingsOf(
  rows: Row[],
  now: Date,
  capstones: readonly { id: string; closes: readonly string[] }[] = [],
): Map<string, CapstoneStanding> {
  const by = new Map<string, Submission[]>();
  for (const r of rows) by.set(r.capstoneId, [...(by.get(r.capstoneId) ?? []), toSubmission(r)]);
  return new Map(
    [...by].map(([id, subs]) => {
      const capstone = capstones.find((c) => c.id === id);
      const state = stateOf(subs, now, capstone);
      const credited = creditsOf(subs, id, capstone?.closes ?? []);
      const passedAt =
        state.status === "passed"
          ? ((capstone?.closes ?? []).reduce<Date | null>((last, c) => {
              const at = credited.get(c);
              return at && (!last || at > last) ? at : last;
            }, null) ?? firstPassAt(subs))
          : null;
      return [
        id,
        {
          started: state.status !== "new",
          passed: state.status === "passed",
          passedAt,
          credited,
          waiting: state.status === "grading",
          restUntil: state.status === "resting" ? state.restUntil : null,
        },
      ];
    }),
  );
}

/** When the capstone was first passed. */
function firstPassAt(subs: Submission[]): Date | null {
  const first = subs.filter(passing).sort((a, b) => a.draft - b.draft)[0];
  return first ? (first.gradedAt ?? first.createdAt) : null;
}
