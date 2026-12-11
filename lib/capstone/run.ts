/**
 * One grading run for a submitted capstone, as in Axiom: the parts not yet
 * graded are graded side by side, each kept as soon as it arrives; once all
 * are in, the verdict is recorded and weak ideas go back into review. Runs
 * in the background after the learner submits, and again if it stalls.
 */
import type { CapstoneSpec } from "@/content/capstones/types";
import { GRADER_VERSION } from "@/lib/assess/grade";
import { reviewConcepts, type AppDb } from "@/lib/learn/store";
import { capstoneVerdict, gradePart, weakConcepts, type GraderDeps, type PartGrade } from "./grade";
import { recordGradingError, recordPartGrade, recordVerdict, submissionById } from "./store";

type Deps = GraderDeps & { db: AppDb; now?: () => Date };

export type RunOutcome = { done: true; passed: boolean; score: number } | { done: false; error: string };

export async function runGrading(
  deps: Deps,
  capstone: CapstoneSpec,
  submissionId: string,
  describe: (e: unknown) => string,
): Promise<RunOutcome> {
  const now = deps.now ?? (() => new Date());
  const sub = await submissionById(deps.db, submissionId);
  if (sub.status === "graded") return { done: true, passed: !!sub.feedback.passed, score: sub.feedback.score ?? 0 };
  if (sub.status !== "submitted") return { done: false, error: "This draft is not submitted." };

  const parts: Record<string, PartGrade> = { ...(sub.feedback.parts ?? {}) };
  const missing = capstone.parts.filter((p) => !parts[p.id]);
  const results = await Promise.allSettled(
    missing.map(async (part) => {
      const grade = await gradePart(deps, capstone, part, sub.answers[part.id] ?? "");
      await recordPartGrade(deps.db, submissionId, part.id, grade);
      parts[part.id] = grade;
    }),
  );
  const failed = results.find((r) => r.status === "rejected");
  if (failed) {
    let error: string;
    try {
      error = describe(failed.reason);
    } catch {
      console.error("Capstone grading failed:", failed.reason instanceof Error ? failed.reason.name : "unknown error");
      error = "Something went wrong while grading. Start the grading again.";
    }
    await recordGradingError(deps.db, submissionId, error);
    return { done: false, error };
  }

  const verdict = capstoneVerdict(capstone, parts);
  // A pass marks the ideas the capstone closes now, and only those (./state.ts `creditOf`).
  const recorded = await recordVerdict(
    deps.db,
    submissionId,
    { ...verdict, graderVersion: GRADER_VERSION, closes: [...capstone.closes] },
    now(),
  );
  if (recorded) await reviewConcepts(deps.db, weakConcepts(capstone, parts), now());
  return { done: true, ...verdict };
}
