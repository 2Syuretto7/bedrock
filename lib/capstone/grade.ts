/**
 * Capstone grading, as in Axiom. Each part is a written answer, graded
 * against its own rubric by the rubric grader (lib/assess/grade.ts), with
 * the same honesty rules: the grader sees the reference answer and other
 * known routes, never the anchors, and an unsure grade gets a second
 * opinion. Capstones go on their own route, at the highest effort.
 *
 * A program is marked by its tests instead, run in the browser as a lesson's
 * code questions are: it meets its one criterion when every test passes.
 *
 * The verdict is for the capstone as a whole, worked out here in code:
 * every criterion of every part at least 1 of 2, no part with a failing
 * line, and the total at least the pass mark.
 *
 * Free of Next.js and the database, so tests replay recorded responses.
 */
import { isCodePart, type CapstonePart, type CapstoneSpec, type WrittenPart } from "@/content/capstones/types";
import { CRITERIA, numberLines, PASS_MARK, rubricScore, type RubricFeedback } from "@/engine/assess/rubric";
import { AiUnavailable, type CallDeps } from "@/lib/ai/call";
import { gradeWritten, toFeedback, type Grade, type GradedQuestion, type GradeRequest } from "@/lib/assess/grade";

/** Submissions a round allows: the first and two revisions. */
export const MAX_SUBMISSIONS = 3;

/** After a round's last submission falls short, the capstone rests this long before a fresh round. */
export const REST_DAYS = 3;

/** The longest answer a part takes, in characters: room for a long proof, a stop for a runaway paste. */
export const PART_LIMIT = 20_000;

/** One test of a program, as its last run reported it. */
export type CodeTestResult = { name: string; passed: boolean; message: string | null };

/** A program's run against its tests, made in the browser when the capstone was submitted. */
export type CodeRun = { tests: CodeTestResult[] };

/** A part's grade as kept with the submission. */
export type PartGrade = {
  shown: Grade;
  /** Every grading made for this part, first first. */
  gradings: Grade[];
  flagged: boolean;
  /** A program's tests, as they ran. */
  tests?: CodeTestResult[];
};

/** The one criterion a program is marked on. */
export const TESTS_CRITERION = {
  id: "tests",
  label: "Passes every test",
  describes: "The program runs to the end and passes every one of the part's tests.",
};

export type CapstoneVerdict = {
  passed: boolean;
  /** Over every criterion of every part, 0 to 1. */
  score: number;
};

const labelsOf = (part: WrittenPart) =>
  part.answer.rubric.map((r) => CRITERIA[part.answer.genre][r.criterion]?.label ?? r.criterion);

/** A part as the grader sees a question: set in its capstone, on the capstone route. */
export function partRequest(
  capstone: Pick<CapstoneSpec, "title" | "parts">,
  part: WrittenPart,
  text: string,
): GradeRequest {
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
export function blankGrade(part: WrittenPart): Grade {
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

/**
 * A program's grade from its tests: full marks when every test passed, and
 * nothing otherwise, since a program that fails a test does not yet do what
 * was asked. With no run, nothing was tested.
 */
export function codeGrade(run: CodeRun | null): PartGrade {
  const tests = run?.tests ?? [];
  const passed = tests.filter((t) => t.passed).length;
  const all = tests.length > 0 && passed === tests.length;
  const reason =
    tests.length === 0
      ? "The tests were not run."
      : all
        ? `All ${tests.length} tests passed.`
        : `${passed} of ${tests.length} tests passed.`;
  const shown: Grade = {
    criteria: [{ id: TESTS_CRITERION.id, label: TESTS_CRITERION.label, score: all ? 2 : 0, reason }],
    failure: null,
    confidence: "high",
    summary: all
      ? "The program passes every test."
      : `The program does not pass every test yet: ${reason[0].toLowerCase()}${reason.slice(1)}`,
    score: all ? 1 : 0,
    correct: all,
    model: "",
    costUsd: 0,
  };
  return { shown, gradings: [], flagged: false, tests };
}

/** What grading needs: the grader, which a capstone of programs alone can do without. */
export type GraderDeps = Omit<CallDeps, "client"> & { client: CallDeps["client"] | null };

/** Whether any part is written, so the capstone needs the AI grader. */
export const needsGrader = (capstone: Pick<CapstoneSpec, "parts">) => capstone.parts.some((p) => !isCodePart(p));

/**
 * Grades one part. Throws as gradeWritten does when the grader cannot be
 * reached. A program's grade is recorded when it is submitted, with its
 * tests' run; one without a run counts as untested.
 */
export async function gradePart(
  deps: GraderDeps,
  capstone: Pick<CapstoneSpec, "title" | "parts">,
  part: CapstonePart,
  text: string,
): Promise<PartGrade> {
  if (isCodePart(part)) return codeGrade(null);
  if (numberLines(text).length === 0) return { shown: blankGrade(part), gradings: [], flagged: false };
  if (!deps.client) throw new AiUnavailable("The grader is not configured.");
  const g = await gradeWritten({ ...deps, client: deps.client }, partRequest(capstone, part, text));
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
      scores.push(...(isCodePart(part) ? [0] : part.answer.rubric.map(() => 0)));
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
    const lines = isCodePart(part)
      ? [{ criterion: TESTS_CRITERION.id, concepts: part.answer.concepts }]
      : part.answer.rubric;
    for (const r of lines) {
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
