"use server";

/**
 * Learning, as in Axiom: the Learn button, starting a lesson's questions,
 * and answering, hints, solutions and problem reports on each question.
 * Answers are marked here, against keys the browser never sees; the worked
 * solution goes only once the question is solved or its solution asked for.
 */
import { redirect } from "next/navigation";
import { LESSONS } from "@/content/lessons";
import { parseAnswer, type CheckResult } from "@/engine/assess/answers";
import { decide } from "@/engine/learn/engine";
import { requireSession } from "@/lib/auth/session";
import { db } from "@/lib/db";
import { isOpenLesson, learning } from "@/lib/learn/graph";
import {
  createPracticeSet,
  lessonStatus,
  loadSnapshot,
  NotAllowed,
  NotFound,
  openSet,
  peekItem,
  readSet,
  recordDecision,
  reportProblem,
  revealHint,
  revealSolution,
  saveTimeZone,
  startLesson,
  submitAnswer,
  submitCodeRun,
  type AppDb,
} from "@/lib/learn/store";
import { inLessonOrder, solutionOf, type SolutionView } from "@/lib/learn/view";

const store = () => db() as unknown as AppDb;

/**
 * A lesson's questions: its practice set, while the lesson is being learnt,
 * or a fresh set to deepen it once it is done. Either way it belongs to the
 * lesson, so its questions appear among the lesson's sections, after three
 * spaced review questions at the top of the page.
 */
async function startLessonSet(lessonId: string, now = new Date()): Promise<string | null> {
  const lesson = LESSONS[lessonId];
  const teaches = lesson.teaches.map((c) => c.id);
  const done = (await lessonStatus(store(), lessonId)) === "completed";
  if (!done) await startLesson(store(), lessonId, now);
  const { graph, itemsByConcept } = learning();
  return createPracticeSet(
    store(),
    {
      ...(done ? { context: "review" as const, purpose: "deepen" as const } : { context: "lesson" as const, purpose: "lesson" as const }),
      lessonId,
      conceptIds: teaches,
      reviewsBesides: teaches,
    },
    { itemsByConcept, typical: graph.typical },
    now,
  );
}

/** The Learn button: decides what comes next, records why, and goes there. */
export async function learn(form: FormData) {
  await requireSession();
  await saveTimeZone(store(), form.get("tz"));
  const { graph, itemsByConcept } = learning();
  const now = new Date();
  const snapshot = await loadSnapshot(store(), now);
  const decision = decide(graph, snapshot);
  await recordDecision(store(), decision, now);

  switch (decision.action) {
    case "resume": {
      if (decision.kind === "practice") {
        return redirect(snapshot.openSet ? `/lab/${snapshot.openSet.lessonId}` : "/");
      }
      if (isOpenLesson(decision.lessonId) && !(await openSet(store(), decision.lessonId))) {
        await startLessonSet(decision.lessonId, now);
      }
      return redirect(`/lab/${decision.lessonId}`);
    }
    case "review": {
      // More practice sits on the page of the lesson that teaches it, among its
      // sections and after three spaced review questions, never on a page of its own.
      const lesson = LESSONS[decision.lessonId];
      if (!lesson) return redirect("/");
      await createPracticeSet(
        store(),
        {
          context: "review",
          purpose: decision.purpose,
          lessonId: lesson.id,
          conceptIds: decision.conceptIds,
          reviewsBesides: lesson.teaches.map((c) => c.id),
        },
        { itemsByConcept, typical: graph.typical },
        now,
      );
      return redirect(`/lab/${lesson.id}`);
    }
    case "lesson": {
      await startLessonSet(decision.lessonId, now);
      const from = decision.previousLessonId;
      return redirect(from ? `/lab/${decision.lessonId}?from=${encodeURIComponent(from)}` : `/lab/${decision.lessonId}`);
    }
    case "milestone":
    case "rest":
      return redirect("/");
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
  const setId = open ? String(open.id) : await startLessonSet(id);
  if (!setId) return { ok: false, message: "There is nothing to practise here just now. Try again later." };
  // The first question a reader meets, a spaced review if there is one, for the page to go to.
  const set = await readSet(store(), setId);
  const ordered = set ? inLessonOrder(id, set.items) : null;
  const first = ordered ? [...ordered.reviews, ...ordered.own].find((i) => !i.solved && !i.revealed && !i.voided) : null;
  return { ok: true, first: first?.instanceId ?? null, review: Boolean(first && ordered?.reviews.includes(first)) };
}

export type PracticeOutcome =
  | { ok: true; result: CheckResult; solved: boolean; solution: SolutionView | null; setFinished: boolean }
  | { ok: false; message: string };

const FINISHED = "This question is already finished. Go on to the next one.";

function refusal(e: unknown): { ok: false; message: string } {
  if (e instanceof NotFound) return { ok: false, message: "This question is not part of your practice." };
  if (e instanceof NotAllowed) return { ok: false, message: FINISHED };
  throw e;
}

const asInstance = (value: unknown) => (typeof value === "string" && /^\d{1,15}$/.test(value) ? value : null);

export async function answerPracticeItem(instanceId: unknown, raw: unknown, durationMs: unknown): Promise<PracticeOutcome> {
  await requireSession();
  const id = asInstance(instanceId);
  const answer = parseAnswer(raw);
  if (!id) return { ok: false, message: "This question is not part of your practice." };
  if (!answer) return { ok: false, message: "Write an answer first." };
  const duration = typeof durationMs === "number" && Number.isFinite(durationMs) ? durationMs : null;
  try {
    const r = await submitAnswer(store(), id, answer, duration, { typical: learning().graph.typical });
    const solution = r.solved ? await solutionFor(id) : null;
    return { ok: true, result: { correct: r.result.correct, message: r.result.message }, solved: r.solved, solution, setFinished: r.setFinished };
  } catch (e) {
    return refusal(e);
  }
}

async function solutionFor(instanceId: string): Promise<SolutionView> {
  return solutionOf((await peekItem(store(), instanceId)).item);
}

export async function showPracticeHint(instanceId: unknown): Promise<{ ok: true; hints: string[] } | { ok: false; message: string }> {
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
    const r = await revealSolution(store(), id, { typical: learning().graph.typical });
    return { ok: true, solution: solutionOf(r.item), setFinished: r.setFinished };
  } catch (e) {
    if (e instanceof NotAllowed) return { ok: false, message: "Answer once first; then the solution is yours." };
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

export type CodeRunOutcome = { ok: true; solved: boolean; solution: SolutionView | null; setFinished: boolean } | { ok: false; message: string };

/** A code question's test run, as the browser ran it: solved once every test passes. */
export async function recordPracticeCodeRun(instanceId: unknown, run: unknown): Promise<CodeRunOutcome> {
  await requireSession();
  const id = asInstance(instanceId);
  if (!id || typeof run !== "object" || run === null) return { ok: false, message: "This question is not part of your practice." };
  const { passed, total, code } = run as Record<string, unknown>;
  if (!Number.isInteger(passed) || !Number.isInteger(total) || typeof code !== "string") {
    return { ok: false, message: "The test run could not be read." };
  }
  const counts = { passed: passed as number, total: total as number };
  if (counts.total < 1 || counts.total > 200 || counts.passed < 0 || counts.passed > counts.total) {
    return { ok: false, message: "The test run could not be read." };
  }
  try {
    const r = await submitCodeRun(store(), id, { ...counts, code: code.slice(0, MAX_CODE) }, { typical: learning().graph.typical });
    return { ok: true, solved: r.solved, solution: r.solved ? await solutionFor(id) : null, setFinished: r.setFinished };
  } catch (e) {
    return refusal(e);
  }
}
