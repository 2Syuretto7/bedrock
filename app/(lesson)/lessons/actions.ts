"use server";

/**
 * Learning, as in Axiom: the Learn button, starting a lesson's questions,
 * and answering, hints, solutions and problem reports on each question.
 * Answers are marked here, against keys the browser never sees, and proofs
 * are graded here against their rubrics; the worked solution goes only once
 * the question is solved or its solution asked for.
 */
import { redirect } from "next/navigation";
import { LESSONS } from "@/content/lessons";
import { parseAnswer, type CheckResult } from "@/engine/assess/answers";
import { blankAnswer } from "@/engine/assess/blank";
import type { RubricFeedback } from "@/engine/assess/rubric";
import { isWritten, type BankQuestion } from "@/engine/learn/items";
import { isOverTime } from "@/engine/learn/mastery";
import { AiRefusal, AiTruncated, AiUnavailable } from "@/lib/ai/call";
import { aiClient, hasAi } from "@/lib/ai/client";
import { databaseMeter } from "@/lib/ai/usage";
import {
  gradeAppeal,
  gradeWritten,
  MAX_GRADINGS,
  NOTE_LIMIT,
  storedGrading,
  toCheckResult,
  type GradedQuestion,
} from "@/lib/assess/grade";
import { requireSession } from "@/lib/auth/session";
import { db } from "@/lib/db";
import { isOpenLesson, learning } from "@/lib/learn/graph";
import {
  NotAllowed,
  NotFound,
  NotStarted,
  openSet,
  peekItem,
  readSet,
  recordAppeal,
  reportProblem,
  revealHint,
  revealSolution,
  saveTimeZone,
  startItem,
  submitAnswer,
  submitCodeRun,
  type AppDb,
} from "@/lib/learn/store";
import { gainedIdeas, pressLearn, startLessonSet } from "@/lib/learn/press";
import { choicesOf, inLessonOrder, publicQuestion, solutionOf, type SolutionView } from "@/lib/learn/view";
import type { ChoiceView, Timing } from "@/lib/learn/view-types";
import { renderMarkdown } from "@/lib/markdown";

const store = () => db() as unknown as AppDb;

/**
 * The Learn button: decides what comes next, records why, and goes there.
 * It goes forward: to the unfinished lesson, a capstone, or the next lesson,
 * never back to a lesson already learnt (engine/learn/engine.ts).
 */
export async function learn(form: FormData) {
  await requireSession();
  await saveTimeZone(store(), form.get("tz"));
  const decision = await pressLearn(store());
  switch (decision.action) {
    case "resume":
      return redirect(`/lessons/${decision.lessonId}`);
    case "lesson":
      return redirect(`/lessons/${decision.lessonId}`);
    case "milestone":
      return redirect(`/capstones/${decision.capstoneId}`);
    case "rest":
      // A capstone being graded or resting says on its own page when it is ready.
      return redirect(decision.capstoneId ? `/capstones/${decision.capstoneId}` : "/");
  }
}

export type StartOutcome = { ok: true; first: string | null; review: boolean } | { ok: false; message: string };

/**
 * "Start the questions" or "Practise again" on a lesson page. The page then
 * refreshes in place, so the reader keeps their place in the lesson.
 */
export async function practiseLesson(lessonId: unknown): Promise<StartOutcome> {
  await requireSession();
  const id = typeof lessonId === "string" && Object.hasOwn(LESSONS, lessonId) ? lessonId : null;
  if (!id || !isOpenLesson(id)) return { ok: false, message: "This lesson has no practice yet." };
  const open = await openSet(store(), id);
  // More practice left open gives way to the ideas the lesson has gained since it was finished.
  const resume = open && (open.context === "lesson" || (await gainedIdeas(store(), id)).length === 0);
  const setId = resume ? String(open.id) : await startLessonSet(store(), id);
  if (!setId) return { ok: false, message: "Nothing to practise here yet." };
  // The first question a reader meets, a spaced review if there is one, for the page to go to.
  const set = await readSet(store(), setId);
  const ordered = set ? inLessonOrder(id, set.items) : null;
  const first = ordered
    ? [...ordered.reviews, ...ordered.own].find((i) => !i.solved && !i.revealed && !i.voided)
    : null;
  return { ok: true, first: first?.instanceId ?? null, review: Boolean(first && ordered?.reviews.includes(first)) };
}

export type PracticeOutcome =
  | {
      ok: true;
      result: CheckResult & { rubric?: RubricFeedback };
      solved: boolean;
      solution: SolutionView | null;
      setFinished: boolean;
      /** A timed question's answer: how long after Start it came, timed on the server, and which answer it was. */
      timing?: Timing | null;
    }
  /** canReveal: the worked solution is the way on, even unanswered. */
  | { ok: false; message: string; canReveal?: boolean };

const FINISHED = "This question is already finished. Go on to the next one.";
const NOT_STARTED = "Press Start first.";

function refusal(e: unknown): { ok: false; message: string } {
  if (e instanceof NotFound) return { ok: false, message: "This question is not part of your practice." };
  if (e instanceof NotStarted) return { ok: false, message: NOT_STARTED };
  if (e instanceof NotAllowed) return { ok: false, message: FINISHED };
  throw e;
}

export type StartedQuestion =
  | {
      ok: true;
      promptHtml: string;
      question: BankQuestion;
      choices: ChoiceView[] | null;
      clock: { seconds: number; elapsedMs: number; answeredMs: null; answeredRight: null };
    }
  | { ok: false; message: string };

/**
 * Start, on a timed question: its clock starts on the server, and only then
 * does its prompt reach the browser. Pressed again, as after a reload, the
 * clock carries on from the first press.
 */
export async function startPracticeItem(instanceId: unknown): Promise<StartedQuestion> {
  await requireSession();
  const id = asInstance(instanceId);
  if (!id) return { ok: false, message: "This question is not part of your practice." };
  try {
    const now = new Date();
    const { startedAt, item, seconds } = await startItem(store(), id, now);
    return {
      ok: true,
      promptHtml: renderMarkdown(item.prompt),
      question: publicQuestion(item),
      choices: choicesOf(item),
      clock: {
        seconds,
        elapsedMs: Math.max(0, now.getTime() - startedAt.getTime()),
        answeredMs: null,
        answeredRight: null,
      },
    };
  } catch (e) {
    return refusal(e);
  }
}

/** What the learner is told when a proof cannot be graded, as in Axiom. */
function gradingRefusal(e: unknown): { ok: false; message: string; canReveal?: boolean } {
  if (e === "unavailable") {
    return {
      ok: false,
      message: "The grader is not set up here. Show the solution to move on.",
      canReveal: true,
    };
  }
  if (e instanceof AiRefusal) return { ok: false, message: "The grader would not mark this. Reword it and try again." };
  if (e instanceof AiUnavailable || e instanceof AiTruncated) {
    return { ok: false, message: "The grader could not be reached. Try again soon." };
  }
  throw e;
}

const aiDeps = () => ({ client: aiClient(), meter: databaseMeter });

const asInstance = (value: unknown) => (typeof value === "string" && /^\d{1,15}$/.test(value) ? value : null);

export async function answerPracticeItem(
  instanceId: unknown,
  raw: unknown,
  durationMs: unknown,
): Promise<PracticeOutcome> {
  await requireSession();
  const id = asInstance(instanceId);
  const answer = parseAnswer(raw);
  if (!id) return { ok: false, message: "This question is not part of your practice." };
  if (!answer) return { ok: false, message: "Write an answer first." };
  // Nothing typed or chosen is not an answer: it is never marked, so it costs nothing.
  const blank = blankAnswer(answer);
  if (blank) return { ok: false, message: blank };
  const duration = typeof durationMs === "number" && Number.isFinite(durationMs) ? durationMs : null;
  const typical = learning().graph.typical;
  try {
    const peek = await peekItem(store(), id);
    if (!isWritten(peek.item)) {
      const r = await submitAnswer(store(), id, answer, duration, { typical });
      // Solved, or a recall question answered wrong: its worked solution shows at once.
      const solution = r.solved || r.revealed ? await solutionFor(id) : null;
      // Every answer to a timed question is timed from Start; only the first, on a question first served, counts.
      const timing: Timing | null =
        r.fromStart && r.durationMs !== null
          ? {
              ms: r.durationMs,
              seconds: peek.seconds,
              over: isOverTime(r.durationMs, peek.seconds),
              attempt: r.attempt,
              counts: r.counts,
            }
          : null;
      return {
        ok: true,
        result: {
          correct: r.result.correct,
          message: r.result.message,
          // Where a truth table or a Fitch proof goes wrong, by row or by line: never what it should be.
          ...(r.result.wrongRows ? { wrongRows: r.result.wrongRows } : {}),
          ...(r.result.lineIssues ? { lineIssues: r.result.lineIssues } : {}),
        },
        solved: r.solved,
        solution,
        setFinished: r.setFinished,
        timing,
      };
    }

    // A proof: graded against its rubric before anything is recorded.
    if (peek.finished || !peek.open) return { ok: false, message: FINISHED };
    if (answer.kind !== "written") return { ok: false, message: "Write your proof in the box." };
    if (answer.text.trim() === "") return { ok: false, message: "Write an answer first." };
    if (peek.attempts.length >= MAX_GRADINGS) {
      return {
        ok: false,
        message: `No gradings left. Show the solution to move on.`,
        canReveal: true,
      };
    }
    if (!hasAi()) return gradingRefusal("unavailable");
    const item: GradedQuestion = peek.item;
    let grading;
    try {
      grading = await gradeWritten(aiDeps(), { item, text: answer.text });
    } catch (e) {
      return gradingRefusal(e);
    }
    const result = toCheckResult(grading.shown, answer.text, {
      flagged: grading.flagged,
      appeal: null,
      appealable: !peek.appealed,
    });
    const r = await submitAnswer(store(), id, answer, duration, {
      typical,
      marked: { correct: result.correct, message: result.message, feedback: storedGrading(item, grading) },
    });
    const solution = r.solved ? await solutionFor(id) : null;
    return { ok: true, result, solved: r.solved, solution, setFinished: r.setFinished };
  } catch (e) {
    return refusal(e);
  }
}

/**
 * "I think this is right": a fresh grading of a proof's latest answer, at
 * higher effort, with the learner's note. Once per question, as in Axiom.
 */
export async function appealPracticeItem(instanceId: unknown, note: unknown): Promise<PracticeOutcome> {
  await requireSession();
  const id = asInstance(instanceId);
  if (!id) return { ok: false, message: "This question is not part of your practice." };
  const why = typeof note === "string" ? note.slice(0, NOTE_LIMIT) : "";
  try {
    const peek = await peekItem(store(), id);
    const last = peek.attempts.at(-1);
    const answer = parseAnswer(last?.answer);
    if (!isWritten(peek.item) || !last?.grading || answer?.kind !== "written") {
      return { ok: false, message: "Only a graded proof can have a fresh grading." };
    }
    if (peek.finished || !peek.open) return { ok: false, message: FINISHED };
    if (peek.appealed) return { ok: false, message: "This question has already had its fresh grading." };
    if (last.grading.correct) return { ok: false, message: "This answer is already right." };
    if (!hasAi()) return gradingRefusal("unavailable");

    const item: GradedQuestion = peek.item;
    let grade;
    try {
      grade = await gradeAppeal(aiDeps(), { item, text: answer.text }, why);
    } catch (e) {
      return gradingRefusal(e);
    }
    const r = await recordAppeal(store(), id, last.id, { note: why, grade }, { typical: learning().graph.typical });
    const result = toCheckResult(r.shown.shown, answer.text, {
      flagged: r.raised ? false : r.shown.flagged,
      appeal: r.raised ? "raised" : "upheld",
      appealable: false,
    });
    const solution = r.solved ? await solutionFor(id) : null;
    return { ok: true, result, solved: r.solved, solution, setFinished: r.setFinished };
  } catch (e) {
    return refusal(e);
  }
}

async function solutionFor(instanceId: string): Promise<SolutionView> {
  return solutionOf((await peekItem(store(), instanceId)).item);
}

export async function showPracticeHint(
  instanceId: unknown,
): Promise<{ ok: true; hints: string[] } | { ok: false; message: string }> {
  await requireSession();
  const id = asInstance(instanceId);
  if (!id) return { ok: false, message: "This question is not part of your practice." };
  try {
    return { ok: true, hints: await revealHint(store(), id) };
  } catch (e) {
    return refusal(e);
  }
}

export async function showPracticeSolution(
  instanceId: unknown,
): Promise<{ ok: true; solution: SolutionView; setFinished: boolean } | { ok: false; message: string }> {
  await requireSession();
  const id = asInstance(instanceId);
  if (!id) return { ok: false, message: "This question is not part of your practice." };
  try {
    // A proof that cannot be graded, here or any more, may show its solution unanswered.
    const peek = await peekItem(store(), id);
    const allowUnanswered = isWritten(peek.item) && (!hasAi() || peek.attempts.length >= MAX_GRADINGS);
    const { graph, itemsByConcept } = learning();
    // A fresh question takes its place in the lesson, unless it is a proof and proofs cannot be graded here at all.
    const r = await revealSolution(store(), id, {
      typical: graph.typical,
      itemsByConcept: isWritten(peek.item) && !hasAi() ? undefined : itemsByConcept,
      allowUnanswered,
    });
    return { ok: true, solution: solutionOf(r.item), setFinished: r.setFinished };
  } catch (e) {
    if (e instanceof NotAllowed) return { ok: false, message: "Answer once first." };
    return refusal(e);
  }
}

/** "Report a problem": the question is set aside and its answers stop counting. */
export async function reportPracticeProblem(
  instanceId: unknown,
  note: unknown,
): Promise<{ ok: true; setFinished: boolean } | { ok: false; message: string }> {
  await requireSession();
  const id = asInstance(instanceId);
  if (!id) return { ok: false, message: "This question is not part of your practice." };
  try {
    return { ok: true, ...(await reportProblem(store(), id, typeof note === "string" ? note : null)) };
  } catch (e) {
    return refusal(e);
  }
}

const MAX_CODE = 20_000;

export type CodeRunOutcome =
  { ok: true; solved: boolean; solution: SolutionView | null; setFinished: boolean } | { ok: false; message: string };

/** A code question's test run, as the browser ran it: solved once every test passes. */
export async function recordPracticeCodeRun(instanceId: unknown, run: unknown): Promise<CodeRunOutcome> {
  await requireSession();
  const id = asInstance(instanceId);
  if (!id || typeof run !== "object" || run === null)
    return { ok: false, message: "This question is not part of your practice." };
  const { passed, total, code } = run as Record<string, unknown>;
  if (!Number.isInteger(passed) || !Number.isInteger(total) || typeof code !== "string") {
    return { ok: false, message: "The test run could not be read." };
  }
  const counts = { passed: passed as number, total: total as number };
  if (counts.total < 1 || counts.total > 200 || counts.passed < 0 || counts.passed > counts.total) {
    return { ok: false, message: "The test run could not be read." };
  }
  try {
    const r = await submitCodeRun(
      store(),
      id,
      { ...counts, code: code.slice(0, MAX_CODE) },
      { typical: learning().graph.typical },
    );
    return {
      ok: true,
      solved: r.solved,
      solution: r.solved ? await solutionFor(id) : null,
      setFinished: r.setFinished,
    };
  } catch (e) {
    return refusal(e);
  }
}
