/**
 * The database side of capstones, as in Axiom: drafts that save as the
 * learner writes, submissions, their grades, revisions and the Portfolio.
 * Free of Next.js, so it is tested against PGlite.
 *
 * Each draft is a row of capstone_submissions, numbered from 1, holding the
 * answers by part. A round is up to three submissions, the first and two
 * revisions; after a round's last one falls short, the capstone rests for a
 * few days, and then a fresh round may begin (./state.ts).
 */
import { and, asc, desc, eq, sql } from "drizzle-orm";
import { CAPSTONES } from "@/content/capstones";
import { capstoneSubmissions } from "@/db/schema";
import { NotAllowed, NotFound, type AppDb } from "@/lib/learn/store";
import { PART_LIMIT, type PartGrade } from "./grade";
import { stateOf, toSubmission, type Answers, type CapstoneState, type StoredFeedback, type Submission } from "./state";

/** Only the capstone's own parts, each cut to the longest a part takes. */
export function cleanAnswers(partIds: string[], raw: unknown): Answers {
  const given = raw && typeof raw === "object" ? (raw as Record<string, unknown>) : {};
  return Object.fromEntries(
    partIds.map((id) => [id, typeof given[id] === "string" ? given[id].slice(0, PART_LIMIT) : ""]),
  );
}

async function rowsFor(db: AppDb, capstoneId: string): Promise<Submission[]> {
  const rows = await db
    .select()
    .from(capstoneSubmissions)
    .where(eq(capstoneSubmissions.capstoneId, capstoneId))
    .orderBy(asc(capstoneSubmissions.draft));
  return rows.map(toSubmission);
}

export async function capstoneState(db: AppDb, capstoneId: string, now = new Date()): Promise<CapstoneState> {
  return stateOf(
    await rowsFor(db, capstoneId),
    now,
    CAPSTONES.find((c) => c.id === capstoneId),
  );
}

/**
 * Saves the answers as they are written. Starts the first draft when there
 * is none, or the first after a pass when the capstone has gained ideas
 * since; otherwise only an open draft can change.
 */
export async function saveDraft(
  db: AppDb,
  capstoneId: string,
  answers: Answers,
  now = new Date(),
): Promise<Submission> {
  const state = await capstoneState(db, capstoneId, now);
  if (state.status === "new") {
    const [row] = await db
      .insert(capstoneSubmissions)
      .values({ capstoneId, draft: state.lastDraft + 1, answers, status: "draft", createdAt: now, updatedAt: now })
      .onConflictDoNothing()
      .returning();
    if (row) return toSubmission(row);
    return saveDraft(db, capstoneId, answers, now);
  }
  if (state.status !== "writing" || !state.current) throw new NotAllowed("This capstone has no open draft.");
  const [row] = await db
    .update(capstoneSubmissions)
    .set({ answers, updatedAt: now })
    .where(and(eq(capstoneSubmissions.id, Number(state.current.id)), eq(capstoneSubmissions.status, "draft")))
    .returning();
  if (!row) throw new NotAllowed("This draft has already been submitted.");
  return toSubmission(row);
}

/**
 * Opens the next draft after a grade that fell short, starting from the
 * answers last submitted, while the round allows one.
 */
export async function startRevision(db: AppDb, capstoneId: string, now = new Date()): Promise<Submission> {
  const state = await capstoneState(db, capstoneId, now);
  if (state.status === "writing" && state.current) return state.current;
  if (state.status !== "revise" || !state.current) throw new NotAllowed("A revision is not open for this capstone.");
  const [row] = await db
    .insert(capstoneSubmissions)
    .values({
      capstoneId,
      draft: state.current.draft + 1,
      answers: state.current.answers,
      status: "draft",
      createdAt: now,
      updatedAt: now,
    })
    .onConflictDoNothing()
    .returning();
  if (row) return toSubmission(row);
  return startRevision(db, capstoneId, now);
}

/** Submits the open draft with its final answers. Every part must have an answer. */
export async function submitDraft(
  db: AppDb,
  capstoneId: string,
  answers: Answers,
  now = new Date(),
): Promise<Submission> {
  if (Object.values(answers).some((a) => a.trim() === "")) {
    throw new NotAllowed("Write an answer for every part before you submit.");
  }
  const state = await capstoneState(db, capstoneId, now);
  if (state.status !== "writing" || !state.current) throw new NotAllowed("This capstone has no open draft.");
  const [row] = await db
    .update(capstoneSubmissions)
    .set({ answers, status: "submitted", submittedAt: now, updatedAt: now, feedback: {} })
    .where(and(eq(capstoneSubmissions.id, Number(state.current.id)), eq(capstoneSubmissions.status, "draft")))
    .returning();
  if (!row) throw new NotAllowed("This draft has already been submitted.");
  return toSubmission(row);
}

/**
 * Starts grading a stalled submission again: the error is cleared and the
 * clock restarts. Parts already graded keep their grades.
 */
export async function restartGrading(db: AppDb, capstoneId: string, now = new Date()): Promise<Submission> {
  const state = await capstoneState(db, capstoneId, now);
  if (state.status !== "stalled" || !state.current) throw new NotAllowed("This capstone is not waiting for a grade.");
  const [row] = await db
    .update(capstoneSubmissions)
    .set({ submittedAt: now, updatedAt: now, feedback: sql`${capstoneSubmissions.feedback} - 'error'` })
    .where(and(eq(capstoneSubmissions.id, Number(state.current.id)), eq(capstoneSubmissions.status, "submitted")))
    .returning();
  if (!row) throw new NotAllowed("This capstone is not waiting for a grade.");
  return toSubmission(row);
}

/** The submission being graded, for the grading run. */
export async function submissionById(db: AppDb, id: string): Promise<Submission & { capstoneId: string }> {
  const [row] = await db
    .select()
    .from(capstoneSubmissions)
    .where(eq(capstoneSubmissions.id, Number(id)));
  if (!row) throw new NotFound("No such submission.");
  return { ...toSubmission(row), capstoneId: row.capstoneId };
}

/** Keeps one part's grade as soon as it arrives, so a stalled run loses nothing. */
export async function recordPartGrade(db: AppDb, id: string, partId: string, grade: PartGrade) {
  await db
    .update(capstoneSubmissions)
    .set({
      feedback: sql`jsonb_set(
        ${capstoneSubmissions.feedback} || jsonb_build_object('parts', coalesce(${capstoneSubmissions.feedback}->'parts', '{}'::jsonb)),
        array['parts', ${partId}::text],
        ${JSON.stringify(grade)}::jsonb
      )`,
    })
    .where(and(eq(capstoneSubmissions.id, Number(id)), eq(capstoneSubmissions.status, "submitted")));
}

/** Notes why grading could not finish; the learner may start it again. */
export async function recordGradingError(db: AppDb, id: string, message: string) {
  await db
    .update(capstoneSubmissions)
    .set({ feedback: sql`${capstoneSubmissions.feedback} || jsonb_build_object('error', ${message}::text)` })
    .where(and(eq(capstoneSubmissions.id, Number(id)), eq(capstoneSubmissions.status, "submitted")));
}

/** Records the verdict once every part is graded. Returns false if it was already recorded. */
export async function recordVerdict(
  db: AppDb,
  id: string,
  verdict: { passed: boolean; score: number; graderVersion: string; closes?: string[] },
  now = new Date(),
): Promise<boolean> {
  const rows = await db
    .update(capstoneSubmissions)
    .set({
      status: "graded",
      gradedAt: now,
      updatedAt: now,
      feedback: sql`(${capstoneSubmissions.feedback} - 'error') || ${JSON.stringify(verdict)}::jsonb`,
    })
    .where(and(eq(capstoneSubmissions.id, Number(id)), eq(capstoneSubmissions.status, "submitted")))
    .returning({ id: capstoneSubmissions.id });
  return rows.length > 0;
}

export type PortfolioEntry = {
  capstoneId: string;
  draft: number;
  answers: Answers;
  feedback: StoredFeedback;
  score: number;
  gradedAt: Date;
};

/** Each passed capstone once, with the submission that passed it, newest first. */
export async function portfolio(db: AppDb): Promise<PortfolioEntry[]> {
  const rows = await db
    .select()
    .from(capstoneSubmissions)
    .where(
      and(eq(capstoneSubmissions.status, "graded"), sql`(${capstoneSubmissions.feedback}->>'passed')::boolean is true`),
    )
    .orderBy(desc(capstoneSubmissions.gradedAt));
  const seen = new Set<string>();
  const out: PortfolioEntry[] = [];
  for (const r of rows) {
    if (seen.has(r.capstoneId)) continue;
    seen.add(r.capstoneId);
    const s = toSubmission(r);
    out.push({
      capstoneId: r.capstoneId,
      draft: r.draft,
      answers: s.answers,
      feedback: s.feedback,
      score: s.feedback.score ?? 0,
      gradedAt: r.gradedAt ?? r.createdAt,
    });
  }
  return out;
}
