"use server";

/**
 * A capstone's actions, as in Axiom: the draft saves as it is written, a
 * submission is graded in the background after the response, a grade that
 * falls short opens a revision, and a grading that stalls starts again.
 */
import { after } from "next/server";
import { isCodePart, type CapstoneSpec } from "@/content/capstones/types";
import { AiRefusal, AiTruncated, AiUnavailable } from "@/lib/ai/call";
import { aiClient, hasAi } from "@/lib/ai/client";
import { databaseMeter } from "@/lib/ai/usage";
import { requireSession } from "@/lib/auth/session";
import { codeGrade, needsGrader } from "@/lib/capstone/grade";
import { runGrading } from "@/lib/capstone/run";
import { mayBegin } from "@/lib/capstone/open";
import { cleanRuns } from "@/lib/capstone/tests";
import {
  capstoneState,
  cleanAnswers,
  recordPartGrade,
  restartGrading,
  saveDraft,
  startRevision,
  submitDraft,
} from "@/lib/capstone/store";
import type { Submission } from "@/lib/capstone/state";
import { db } from "@/lib/db";
import { openCapstone } from "@/lib/learn/graph";
import { loadProgress, NotAllowed, type AppDb } from "@/lib/learn/store";

export type CapstoneOutcome = { ok: true; savedAt: string } | { ok: false; message: string };

const NOT_OPEN = "This capstone is not open yet.";
const LOCKED = "This capstone opens once every idea it brings together has passed Practice.";

const store = () => db() as unknown as AppDb;

/**
 * A capstone can be started once every idea it closes has passed Practice, or
 * when Learn brings the learner to it because no lesson can come next; one
 * already started stays open, whatever has faded since.
 */
async function mayWrite(capstone: CapstoneSpec): Promise<boolean> {
  const state = await capstoneState(store(), capstone.id);
  if (state.status !== "new") return true;
  return mayBegin(store(), capstone, await loadProgress(store()));
}

function refused(e: unknown): { ok: false; message: string } {
  if (e instanceof NotAllowed) return { ok: false, message: e.message };
  throw e;
}

/** What the learner reads when a grading run cannot finish. Anything unexpected is rethrown, and logged by the run. */
function describeFailure(e: unknown): string {
  const kept = "Your answers are kept, and any part already graded keeps its grade.";
  if (e instanceof AiRefusal)
    return `The grader declined to mark one of the parts. ${kept} Start the grading again, or revise that part first.`;
  if (e instanceof AiUnavailable || e instanceof AiTruncated)
    return `The grader could not be reached just now. ${kept} Start the grading again in a moment.`;
  throw e;
}

/** Grades in the background, after the response: long capstone grading never holds the page. */
function gradeLater(capstone: CapstoneSpec, submission: Submission) {
  after(async () => {
    const client = needsGrader(capstone) ? aiClient() : null;
    await runGrading({ client, meter: databaseMeter, db: store() }, capstone, submission.id, describeFailure);
  });
}

const capstoneOf = (capstoneId: unknown) => (typeof capstoneId === "string" ? openCapstone(capstoneId) : undefined);

/** Autosave: keeps the answers as they are written. */
export async function saveCapstoneDraft(capstoneId: unknown, raw: unknown): Promise<CapstoneOutcome> {
  await requireSession();
  const capstone = capstoneOf(capstoneId);
  if (!capstone) return { ok: false, message: NOT_OPEN };
  if (!(await mayWrite(capstone))) return { ok: false, message: LOCKED };
  const answers = cleanAnswers(
    capstone.parts.map((p) => p.id),
    raw,
  );
  try {
    await saveDraft(store(), capstone.id, answers);
    return { ok: true, savedAt: new Date().toISOString() };
  } catch (e) {
    return refused(e);
  }
}

/** Submits the draft: programs are marked by the tests just run, and written parts are graded in the background. */
export async function submitCapstone(
  capstoneId: unknown,
  raw: unknown,
  rawRuns: unknown = null,
): Promise<CapstoneOutcome> {
  await requireSession();
  const capstone = capstoneOf(capstoneId);
  if (!capstone) return { ok: false, message: NOT_OPEN };
  if (!(await mayWrite(capstone))) return { ok: false, message: LOCKED };
  const answers = cleanAnswers(
    capstone.parts.map((p) => p.id),
    raw,
  );
  // Programs are marked by their tests, run on the page; only written parts need the grader.
  if (needsGrader(capstone) && !hasAi()) {
    await saveDraft(store(), capstone.id, answers).catch(() => null);
    return {
      ok: false,
      message:
        "The grader is not available just now, so your capstone cannot be submitted yet. Your answers are saved.",
    };
  }
  try {
    await saveDraft(store(), capstone.id, answers);
    const submission = await submitDraft(store(), capstone.id, answers);
    const runs = cleanRuns(capstone, rawRuns);
    for (const part of capstone.parts) {
      if (isCodePart(part)) await recordPartGrade(store(), submission.id, part.id, codeGrade(runs[part.id] ?? null));
    }
    // Programs alone are marked at once, by their tests; written parts go to the grader in the background.
    if (needsGrader(capstone)) gradeLater(capstone, submission);
    else
      await runGrading({ client: null, meter: databaseMeter, db: store() }, capstone, submission.id, describeFailure);
    return { ok: true, savedAt: new Date().toISOString() };
  } catch (e) {
    return refused(e);
  }
}

/** Opens a revision, starting from the answers last submitted. */
export async function reviseCapstone(capstoneId: unknown): Promise<CapstoneOutcome> {
  await requireSession();
  const capstone = capstoneOf(capstoneId);
  if (!capstone) return { ok: false, message: NOT_OPEN };
  try {
    await startRevision(store(), capstone.id);
    return { ok: true, savedAt: new Date().toISOString() };
  } catch (e) {
    return refused(e);
  }
}

/** Starts a stalled grading again; parts already graded keep their grades. */
export async function regradeCapstone(capstoneId: unknown): Promise<CapstoneOutcome> {
  await requireSession();
  const capstone = capstoneOf(capstoneId);
  if (!capstone) return { ok: false, message: NOT_OPEN };
  if (needsGrader(capstone) && !hasAi())
    return { ok: false, message: "The grader is not available just now. Try again later." };
  try {
    const submission = await restartGrading(store(), capstone.id);
    gradeLater(capstone, submission);
    return { ok: true, savedAt: new Date().toISOString() };
  } catch (e) {
    return refused(e);
  }
}
