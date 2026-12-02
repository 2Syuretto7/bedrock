/**
 * Capstone grading, as in Axiom. Each part is a written answer, graded
 * against its own rubric by the rubric grader (lib/assess/grade.ts), with
 * the same honesty rules: the grader sees the reference answer and other
 * known routes, never the anchors, and an unsure grade gets a second
 * opinion. Capstones go on their own route, at the highest effort.
 *
 * The verdict is for the capstone as a whole, worked out here in code:
 * every criterion of every part at least 1 of 2, no part with a failing
 * line, and the total at least the pass mark.
 *
 * Free of Next.js and the database, so tests replay recorded responses.
 */
import type { CapstonePart, CapstoneSpec } from "@/content/capstones/types";
import { CRITERIA, numberLines, PASS_MARK, rubricScore, type RubricFeedback } from "@/engine/assess/rubric";
import type { CallDeps } from "@/lib/ai/call";
import { gradeWritten, toFeedback, type Grade, type GradedQuestion, type GradeRequest } from "@/lib/assess/grade";

/** Submissions a round allows: the first and two revisions. */
export const MAX_SUBMISSIONS = 3;

/** After a round's last submission falls short, the capstone rests this long before a fresh round. */
export const REST_DAYS = 3;

/** The longest answer a part takes, in characters: room for a long proof, a stop for a runaway paste. */
export const PART_LIMIT = 20_000;

/** A part's grade as kept with the submission. */
export type PartGrade = {
  shown: Grade;
  /** Every grading made for this part, first first. */
  gradings: Grade[];
  flagged: boolean;
};

export type CapstoneVerdict = {
  passed: boolean;
  /** Over every criterion of every part, 0 to 1. */
  score: number;
};

const labelsOf = (part: CapstonePart) =>
  part.answer.rubric.map((r) => CRITERIA[part.answer.genre][r.criterion]?.label ?? r.criterion);

/** A part as the grader sees a question: set in its capstone, on the capstone route. */
export function partRequest(capstone: Pick<CapstoneSpec, "title" | "parts">, part: CapstonePart, text: string): GradeRequest {
  const n = capstone.parts.findIndex((p) => p.id === part.id) + 1;
  const item: GradedQuestion = {
    prompt: `Part ${n} of ${capstone.parts.length} of the capstone "${capstone.title}": ${part.title}.\n\n${part.prompt.trim()}`,
    question: { kind: "written", genre: part.answer.genre, criteria: labelsOf(part) },
    rubric: part.answer.rubric,
    solution: part.solution,
    alternatives: part.alternatives ?? [],
  };
  return { item, text, purpose: "capstone_grading" };
}

/** An empty part is not sent to the grader: it scores nothing. */
export function blankGrade(part: CapstonePart): Grade {
  return {
    criteria: part.answer.rubric.map((r) => ({
      id: r.criterion,
      label: CRITERIA[part.answer.genre][r.criterion]?.label ?? r.criterion,
      score: 0,
      reason: "Nothing was written for this part.",
    })),
    failure: null,
    confidence: "high",
    summary: "Nothing was written for this part.",
    score: 0,
    correct: false,
    model: "",
    costUsd: 0,
  };
}

/** Grades one part. Throws as gradeWritten does when the grader cannot be reached. */
export async function gradePart(
  deps: CallDeps,
  capstone: Pick<CapstoneSpec, "title" | "parts">,
  part: CapstonePart,
  text: string,
): Promise<PartGrade> {
  if (numberLines(text).length === 0) return { shown: blankGrade(part), gradings: [], flagged: false };
  const g = await gradeWritten(deps, partRequest(capstone, part, text));
  return { shown: g.shown, gradings: g.gradings, flagged: g.flagged };
}

/** The verdict on a whole capstone from its parts' grades. A part with no grade yet counts as unmet. */
export function capstoneVerdict(
  capstone: Pick<CapstoneSpec, "parts">,
  parts: Record<string, Pick<PartGrade, "shown">>,
): CapstoneVerdict {
  const scores: number[] = [];
  let failing = false;
  for (const part of capstone.parts) {
    const g = parts[part.id]?.shown;
    if (!g) {
      scores.push(...part.answer.rubric.map(() => 0));
      continue;
    }
    if (g.failure) failing = true;
    scores.push(...g.criteria.map((c) => c.score));
  }
  const score = rubricScore(scores);
  const passed = !failing && scores.length > 0 && scores.every((s) => s >= 1) && score >= PASS_MARK;
  return { passed, score };
}

/**
 * The ideas a criterion short of full marks exercises, each with the mean
 * of its criteria's marks (0 to 1). They go back into review, the weaker
 * the sooner, whether or not the capstone passed.
 */
export function weakConcepts(
  capstone: Pick<CapstoneSpec, "parts">,
  parts: Record<string, Pick<PartGrade, "shown">>,
): Array<{ conceptId: string; mean: number }> {
  const marks = new Map<string, number[]>();
  const weak = new Set<string>();
  for (const part of capstone.parts) {
    const g = parts[part.id]?.shown;
    if (!g) continue;
    for (const r of part.answer.rubric) {
      const score = g.criteria.find((c) => c.id === r.criterion)?.score ?? 0;
      for (const c of r.concepts ?? []) {
        marks.set(c, [...(marks.get(c) ?? []), score / 2]);
        if (score < 2) weak.add(c);
      }
    }
  }
  return [...weak].map((conceptId) => {
    const m = marks.get(conceptId)!;
    return { conceptId, mean: m.reduce((a, b) => a + b, 0) / m.length };
  });
}

/** What the learner is shown about one graded part: the practice feedback, without appeals. */
export function partFeedback(grade: PartGrade, text: string): RubricFeedback & { summary: string } {
  return {
    ...toFeedback(grade.shown, text, { flagged: grade.flagged, appeal: null, appealable: false }),
    summary: grade.shown.summary,
  };
}
